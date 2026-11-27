import { useEffect, useMemo, useRef, type MutableRefObject, type RefObject } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { AdditiveBlending, Color, Euler, Group, LinearFilter, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, MirroredRepeatWrapping, PlaneGeometry, PMREMGenerator, Quaternion, Scene, ShaderMaterial, TextureLoader, Vector3, WebGLRenderTarget } from 'three';
import { HDRLoader } from 'three/examples/jsm/loaders/HDRLoader.js';
import { EquirectangularReflectionMapping, type DataTexture as EnvironmentTexture } from 'three';
import { createSegments, RADIUS, SEEDS } from './segmentGeometry';
import { VIEWPORT, SERVICES, type MotionState } from '../config/experience';
import { ANCHORS, openingFrame, segmentPose, tileGrid } from './mechanics';
import { createTileTexture } from './serviceTiles';
import { InnerMechanism } from './InnerMechanism';
import { SeamSweep } from './SeamSweep';
import { ROOT_ROTATION } from './systemLayout';
import { smooth } from '../worlds/serviceWorlds';

interface Props {
  motion: MutableRefObject<MotionState>; subscribe: (render: (() => void) | null) => void; onReady: () => void; onLost: () => void; lowPower: boolean;
  inspector: RefObject<HTMLDivElement | null>; labels: RefObject<HTMLOListElement | null>; links: RefObject<HTMLOListElement | null>;
}

const TILE = 1.7;
const rootInverse = new Quaternion().setFromEuler(ROOT_ROTATION).invert();
const forward = new Vector3(0, 0, 1);
// Rotation that turns each shell's outer face to the camera, expressed in the sphere's own space.
const FACE = SEEDS.map(normal => rootInverse.clone().multiply(new Quaternion().setFromUnitVectors(normal, forward)));
const MOUNT = SEEDS.map(normal => new Quaternion().setFromUnitVectors(forward, normal));
const easeInOut = (value: number) => { const t = Math.max(0, Math.min(1, value)); return t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2; };

// Drag and arrow-key inspection sits on top of the scroll pose and eases back once released.
function useInspection(inspector: Props['inspector'], invalidate: () => void) {
  const state = useRef({ yaw: 0, pitch: 0, targetYaw: 0, targetPitch: 0, held: false, idleAt: 0 });
  useEffect(() => {
    const element = inspector.current;
    if (!element) return;
    const s = state.current;
    let pointer = -1, lastX = 0, lastY = 0;
    const down = (event: PointerEvent) => {
      pointer = event.pointerId; lastX = event.clientX; lastY = event.clientY; s.held = true;
      element.setPointerCapture(event.pointerId); element.dataset.dragging = '';
    };
    const move = (event: PointerEvent) => {
      if (event.pointerId !== pointer) return;
      s.targetYaw += (event.clientX - lastX) * .011;
      // Touch keeps vertical movement for the page scroll; a mouse may also tilt.
      if (event.pointerType === 'mouse') s.targetPitch = Math.max(-.7, Math.min(.7, s.targetPitch + (event.clientY - lastY) * .008));
      lastX = event.clientX; lastY = event.clientY; invalidate();
    };
    const up = (event: PointerEvent) => {
      if (event.pointerId !== pointer) return;
      pointer = -1; s.held = false; s.idleAt = performance.now(); delete element.dataset.dragging; invalidate();
    };
    const key = (event: KeyboardEvent) => {
      const step = { ArrowLeft: [-.35, 0], ArrowRight: [.35, 0], ArrowUp: [0, -.25], ArrowDown: [0, .25] }[event.key];
      if (!step) return;
      event.preventDefault();
      s.targetYaw += step[0]; s.targetPitch = Math.max(-.7, Math.min(.7, s.targetPitch + step[1]));
      s.idleAt = performance.now(); invalidate();
    };
    element.addEventListener('pointerdown', down);
    element.addEventListener('pointermove', move);
    element.addEventListener('pointerup', up);
    element.addEventListener('pointercancel', up);
    element.addEventListener('keydown', key);
    return () => {
      element.removeEventListener('pointerdown', down); element.removeEventListener('pointermove', move);
      element.removeEventListener('pointerup', up); element.removeEventListener('pointercancel', up);
      element.removeEventListener('keydown', key);
    };
  }, [inspector, invalidate]);
  return state;
}

function Assembly({ motion, subscribe, onReady, onLost, inspector, labels, links }: Omit<Props, 'lowPower'>) {
  const root = useRef<Group>(null);
  const core = useRef<Mesh>(null);
  const parts = useRef<(Group | null)[]>([]);
  const shells = useRef<(Mesh | null)[]>([]);
  const tiles = useRef<(Mesh | null)[]>([]);
  const { gl, scene, camera, size, invalidate } = useThree();
  const segments = useMemo(createSegments, []);
  const inspection = useInspection(inspector, invalidate);
  const scratch = useMemo(() => ({ point: new Vector3(), euler: new Euler(), quaternion: new Quaternion(), spin: new Quaternion(), tilt: new Quaternion(), y: new Vector3(0, 1, 0), x: new Vector3(1, 0, 0), from: new Vector3(), to: new Vector3(), edge: new Vector3() }), []);
  const materials = useMemo(() => {
    // Higgsfield-generated bead-blasted, fine-brushed graphite: drives relief and roughness of the shell.
    const surface = new TextureLoader().load('/brand/graphite-surface.webp', () => invalidate());
    surface.wrapS = surface.wrapT = MirroredRepeatWrapping; surface.repeat.set(16, 8); surface.anisotropy = 8;
    surface.magFilter = LinearFilter;
    const shell = new MeshPhysicalMaterial({
      color: '#2a2f31', metalness: .55, roughness: .64, roughnessMap: surface, bumpMap: surface, bumpScale: .045,
      clearcoat: .1, clearcoatRoughness: .5, envMapIntensity: .8,
    });
    const cut = new MeshStandardMaterial({ color: '#1d2526', metalness: .5, roughness: .55, emissive: '#1FA5A0', emissiveIntensity: 0 });
    const inner = new MeshStandardMaterial({ color: '#1b2d2c', metalness: .3, roughness: .7, emissive: '#1FA5A0', emissiveIntensity: 0 });
    const glow = new ShaderMaterial({
      uniforms: { intensity: { value: 0 }, tint: { value: new Color('#38c9c2') } },
      transparent: true, premultipliedAlpha: true, depthWrite: false, blending: AdditiveBlending, toneMapped: false,
      vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
      fragmentShader: `uniform float intensity; uniform vec3 tint; varying vec2 vUv;
        void main(){ float d=length(vUv-.5)*2.0; float g=pow(max(0.0,1.0-d),2.6)+pow(max(0.0,1.0-d),12.0)*1.4;
          // Alpha stays 0: on the transparent canvas the light adds over the page instead of covering it.
          // Soft exposure curve keeps the hue at full intensity instead of clipping towards grey.
          gl_FragColor=vec4(tint*(1.0-exp(-g*intensity*1.3)),0.0); }`,
    });
    return { all: [shell, cut, inner], shell, cut, inner, glow, surface };
  }, [invalidate]);
  const glowGeometry = useMemo(() => new PlaneGeometry(1, 1), []);
  const tileGeometry = useMemo(() => new PlaneGeometry(TILE, TILE), []);
  const tileMaterials = useMemo(() => SEEDS.map((_, index) =>
    new MeshBasicMaterial({ map: createTileTexture(index, invalidate), transparent: true, opacity: 0, toneMapped: false })), [invalidate]);

  useEffect(() => {
    const pmrem = new PMREMGenerator(gl);
    // Soft overhead studio boxes as the fallback environment; the studio HDR replaces them when loaded.
    const room = new Scene();
    room.background = new Color('#14181a');
    const panels = [[-2.5, 6, 3, 8, 4, 3.2], [5, 1, -3, 3, 7, 1.1], [-5, -1, -2, 2, 6, .5]];
    const lamps = panels.map(([x, y, z, w, h, intensity]) => {
      const lamp = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(intensity, intensity, intensity) }));
      lamp.position.set(x, y, z); lamp.lookAt(0, 0, 0); room.add(lamp); return lamp;
    });
    const environment = pmrem.fromScene(room, .08);
    scene.environment = environment.texture;
    lamps.forEach(lamp => { lamp.geometry.dispose(); lamp.material.dispose(); }); pmrem.dispose();
    let cancelled = false;
    let capture: EnvironmentTexture | undefined;
    new HDRLoader().load('/brand/studio-light.hdr', texture => {
      if (cancelled) { texture.dispose(); return; }
      texture.mapping = EquirectangularReflectionMapping;
      capture = texture;
      scene.environment = texture;
      scene.environmentIntensity = .6;
      invalidate();
    }, undefined, () => { /* Retain the softboxes while the studio capture is unavailable. */ });

    const wasVisible = root.current?.visible ?? true;
    if (root.current) root.current.visible = true;
    const prepared = gl.compileAsync(scene, camera);
    if (root.current) root.current.visible = wasVisible;
    // Compile and upload once offscreen, avoiding a first-scroll shader hitch.
    void prepared.then(() => {
      if (cancelled) return;
      const target = new WebGLRenderTarget(8, 8);
      const previousTarget = gl.getRenderTarget();
      const previousVisibility = root.current?.visible ?? false;
      if (root.current) root.current.visible = true;
      gl.setRenderTarget(target); gl.render(scene, camera); gl.setRenderTarget(previousTarget);
      if (root.current) root.current.visible = previousVisibility;
      target.dispose(); subscribe(invalidate); invalidate(); onReady();
    }).catch(() => { if (!cancelled) onLost(); });
    const lost = (event: Event) => { event.preventDefault(); onLost(); };
    gl.domElement.addEventListener('webglcontextlost', lost);
    return () => {
      cancelled = true; subscribe(null); scene.environment = null; capture?.dispose(); environment.dispose();
      gl.domElement.removeEventListener('webglcontextlost', lost);
    };
  }, [gl, scene, camera, invalidate, subscribe, onReady, onLost]);

  useEffect(() => () => {
    segments.forEach(s => { s.geometry.dispose(); s.edge.dispose(); });
    materials.all.forEach(m => m.dispose()); materials.glow.dispose(); materials.surface.dispose(); glowGeometry.dispose();
    tileGeometry.dispose(); tileMaterials.forEach(m => { m.map?.dispose(); m.dispose(); });
  }, [segments, materials, glowGeometry, tileGeometry, tileMaterials]);

  useFrame((_, delta) => {
    if (!root.current) return;
    const m = motion.current;
    const mobile = size.width < VIEWPORT.breakpoint;
    const frame = openingFrame(size.width, size.height, m.opening);

    // Inspection: follow the pointer closely, then settle back onto the scroll pose.
    const look = inspection.current;
    if (!look.held && performance.now() - look.idleAt > 900) { look.targetYaw *= Math.exp(-delta * 2.4); look.targetPitch *= Math.exp(-delta * 2.4); }
    const follow = 1 - Math.exp(-delta * 10);
    look.yaw += (look.targetYaw - look.yaw) * follow; look.pitch += (look.targetPitch - look.pitch) * follow;
    const settling = look.held || Math.abs(look.yaw) + Math.abs(look.pitch) + Math.abs(look.targetYaw) + Math.abs(look.targetPitch) > .0005;
    // Land exactly on the scroll pose, so the resting frame is identical to an untouched one.
    if (!settling) look.yaw = look.pitch = look.targetYaw = look.targetPitch = 0;

    // Finale: the camera moves towards the grid while the tiles clear the frame.
    const push = smooth(m.finale / .72), flight = push * push;
    camera.position.set(0, frame.centerY * push, frame.distance * (1 - .36 * push));
    camera.lookAt(0, frame.centerY * push, 0);

    // Descent from above the frame with a residual spin that the turn then takes over.
    const fall = 1 - m.arrival;
    root.current.visible = m.arrival > .001;
    root.current.position.set(0, frame.centerY + fall * frame.halfHeight * 2.3, 0);
    scratch.quaternion.setFromEuler(ROOT_ROTATION);
    scratch.spin.setFromAxisAngle(scratch.y, 2 * Math.PI * m.turn - fall * 1.1 + look.yaw);
    scratch.tilt.setFromAxisAngle(scratch.x, look.pitch + fall * .25);
    root.current.quaternion.copy(scratch.tilt).multiply(scratch.spin).multiply(scratch.quaternion);

    // First half-turn: the studio highlight travels across the graphite. Second half: the joints light up.
    const material = smooth(m.turn / .5), seam = smooth((m.turn - .5) / .5);
    scene.environmentRotation.y = -.9 + material * 1.5;
    materials.shell.envMapIntensity = .7 + .4 * Math.sin(Math.PI * Math.min(1, m.turn / .5));
    materials.cut.emissiveIntensity = seam * .4 + smooth(m.opening / .3) * .35;
    materials.inner.emissiveIntensity = smooth(m.opening / .4) * .05;
    gl.toneMappingExposure = 1.08 + push * .3;

    // Nine service tiles: each shell turns its outer face to the camera and carries its tile into the 3×3 grid.
    const grid = tileGrid(size.width, size.height, frame.distance);
    const deployed: number[] = [];
    parts.current.forEach((group, index) => {
      if (!group) return;
      const pose = segmentPose(index, m.opening, mobile);
      const deploy = easeInOut((m.presentation - index * .04) / .68);
      deployed[index] = deploy;
      const slot = grid.slot(index);
      scratch.from.copy(ANCHORS[index]).add(pose.offset);
      // In the finale the outer tiles spread across the grid plane and the centre one recedes, so none crosses the lens.
      scratch.to.set(slot.x * (1 + flight * 1.8), slot.y * (1 + flight * 1.8), .35 - (index === 4 ? flight * 5 : 0)).applyQuaternion(rootInverse);
      group.position.lerpVectors(scratch.from, scratch.to, deploy);
      group.quaternion.setFromEuler(scratch.euler.set(...pose.rotation)).slerp(FACE[index], deploy);
      group.scale.setScalar(1 + (grid.size / TILE - 1) * deploy);
      // The shell tucks in behind its tile as a graphite back plate.
      const shell = shells.current[index];
      if (shell) { shell.scale.setScalar(1 - .32 * deploy); shell.position.copy(ANCHORS[index]).multiplyScalar(-(1 - .32 * deploy)); }
      const tile = tiles.current[index];
      if (tile) {
        const shown = smooth((deploy - .3) / .55);
        tileMaterials[index].opacity = shown;
        tile.visible = shown > .001;
        tile.scale.setScalar(.7 + .3 * shown);
      }
    });

    const open = smooth(m.opening / .5), assembled = smooth(m.presentation);
    if (core.current) {
      // Behind the grid the core remains as a soft backlight.
      const light = open * .75 * (1 - .45 * assembled) + push * 1.5;
      materials.glow.uniforms.intensity.value = light;
      core.current.visible = light > .001;
      core.current.position.copy(root.current.position);
      core.current.quaternion.copy(camera.quaternion);
      core.current.scale.setScalar(2.2 + open * 1.2 + assembled * 2 + push * 3.5);
    }
    root.current.updateMatrixWorld();

    // Service names follow their own shell once it has cleared the sphere, until the tiles take over.
    const list = labels.current;
    if (list) {
      const reveal = smooth((m.opening - .55) / .3) * (1 - smooth(m.presentation / .2));
      list.style.opacity = String(reveal);
      if (reveal > .001) {
        Array.from(list.children).forEach((item, index) => {
          const group = parts.current[index];
          if (!group) return;
          // Group space is centred on the anchor; this is the middle of the shell's outer face.
          scratch.point.copy(SEEDS[index]).multiplyScalar(RADIUS - ANCHORS[index].length() + .02);
          group.localToWorld(scratch.point);
          const facing = scratch.point.clone().sub(root.current!.position).normalize().z;
          scratch.point.project(camera);
          const x = (scratch.point.x * .5 + .5) * size.width, y = (-scratch.point.y * .5 + .5) * size.height;
          const element = item as HTMLElement;
          element.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) translate(-50%,-50%)`;
          element.style.opacity = String(smooth((facing + .35) / .5));
        });
      }
    }

    // Each assembled tile carries a real link of the same size, so it can be tapped, clicked or tabbed to.
    const anchors = links.current;
    if (anchors) {
      const active = deployed.every(d => d > .96) && m.finale < .06;
      if (active !== (anchors.dataset.active === 'true')) anchors.dataset.active = String(active);
      if (active) Array.from(anchors.children).forEach((item, index) => {
        const tile = tiles.current[index];
        if (!tile) return;
        tile.getWorldPosition(scratch.point);
        scratch.edge.set(grid.size / 2, 0, 0).add(scratch.point).project(camera);
        scratch.point.project(camera);
        const x = (scratch.point.x * .5 + .5) * size.width, y = (-scratch.point.y * .5 + .5) * size.height;
        const half = Math.abs(scratch.edge.x - scratch.point.x) * .5 * size.width;
        const element = item as HTMLElement;
        element.style.width = element.style.height = `${(2 * half).toFixed(1)}px`;
        element.style.transform = `translate3d(${(x - half).toFixed(1)}px,${(y - half).toFixed(1)}px,0)`;
      });
    }
    if (settling) invalidate();
  });

  return <>
    <hemisphereLight args={['#c9d6d8', '#050707', .35]} />
    {/* One dominant soft key from above-left, a cool rim from behind for the silhouette. */}
    <directionalLight position={[-3, 6, 4]} intensity={3.1} color="#e6ecee" />
    <directionalLight position={[3.5, 1.5, -4]} intensity={1.6} color="#9fc4c6" />
    <mesh ref={core} geometry={glowGeometry} material={materials.glow} visible={false} renderOrder={2} />
    <group ref={root}>
      <SeamSweep segments={segments} motion={motion} />
      <InnerMechanism motion={motion} />
      {segments.map(segment => <group key={segment.id} ref={node => { parts.current[segment.id] = node; }} name={`service-segment-${SERVICES[segment.id].id}`} position={ANCHORS[segment.id]}>
        <mesh ref={node => { shells.current[segment.id] = node; }} geometry={segment.geometry} material={materials.all} position={ANCHORS[segment.id].clone().negate()} />
        <mesh ref={node => { tiles.current[segment.id] = node; }} geometry={tileGeometry} material={tileMaterials[segment.id]} visible={false} renderOrder={3}
          position={SEEDS[segment.id].clone().multiplyScalar(RADIUS - ANCHORS[segment.id].length() + .12)} quaternion={MOUNT[segment.id]} />
      </group>)}
    </group>
  </>;
}

export default function SphereCanvas(props: Props) {
  const mobile = window.innerWidth < VIEWPORT.breakpoint;
  return <Canvas frameloop="demand" dpr={[1, props.lowPower ? VIEWPORT.lowPowerDpr : mobile ? VIEWPORT.mobileDpr : VIEWPORT.desktopDpr]}
    camera={{ position: new Vector3(0, 0, 11), fov: 40, near: .1, far: 60 }}
    gl={{ antialias: !props.lowPower, alpha: true, powerPreference: 'high-performance' }}
    onCreated={({ gl }) => { gl.setClearColor(new Color('#0b0b0b'), 0); gl.toneMappingExposure = 1.08; }}>
    <Assembly {...props} />
  </Canvas>;
}
