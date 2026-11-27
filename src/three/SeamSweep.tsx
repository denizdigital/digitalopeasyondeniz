import { useMemo, useRef, useEffect, type MutableRefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import { AdditiveBlending, BufferGeometry, Color, DoubleSide, Float32BufferAttribute, Mesh, Vector3 } from 'three';
import type { MotionState } from '../config/experience';
import { RADIUS, type Segment } from './segmentGeometry';
import { smooth } from '../worlds/serviceWorlds';

// A ribbon at the lip of each actual joint: a thin core with a soft halo either side.
// The shell still occludes the far side.
function channelGeometry(segments: Segment[]) {
  const positions: number[] = [], path: number[] = [], indices: number[] = [];
  const seen = new Set<string>();
  const key = (v: Vector3) => v.toArray().map(n => Math.round(n * 1e5)).join(',');
  for (const { corners } of segments) {
    corners.forEach((first, i) => {
      const second = corners[(i + 1) % corners.length];
      const joint = [key(first), key(second)].sort().join('|');
      if (seen.has(joint)) return;
      seen.add(joint);
      const [a, b] = first.y > second.y ? [first, second] : [second, first];
      const side = new Vector3().crossVectors(a, b).normalize();
      const base = positions.length / 3;
      const delay = (1 - a.y) * .16;
      for (let step = 0; step <= 40; step++) {
        const t = step / 40;
        const middle = a.clone().lerp(b, t).normalize();
        for (const sign of [-1, 1]) {
          const point = middle.clone().addScaledVector(side, sign * .036).normalize().multiplyScalar(RADIUS + .002);
          positions.push(point.x, point.y, point.z);
          path.push(t, delay, sign);
        }
        if (step > 0) {
          const end = base + step * 2;
          indices.push(end - 2, end - 1, end, end - 1, end + 1, end);
        }
      }
    });
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
  geometry.setAttribute('channel', new Float32BufferAttribute(path, 3));
  geometry.setIndex(indices);
  return geometry;
}

export function SeamSweep({ segments, motion }: { segments: Segment[]; motion: MutableRefObject<MotionState> }) {
  const mesh = useRef<Mesh>(null);
  const geometry = useMemo(() => channelGeometry(segments), [segments]);
  const uniforms = useMemo(() => ({
    phase: { value: 0 }, opacity: { value: 0 }, tint: { value: new Color('#1FA5A0') },
  }), []);
  useEffect(() => () => geometry.dispose(), [geometry]);
  useFrame(() => {
    // The light enters on the second half of the turn and hands over to the core as the shells part.
    const m = motion.current;
    const phase = Math.max(0, Math.min(1, (m.turn - .5) / .5));
    uniforms.phase.value = phase;
    uniforms.opacity.value = smooth(phase / .08) * (1 - smooth((m.opening - .1) / .3));
    if (mesh.current) mesh.current.visible = uniforms.opacity.value > .001;
  });
  return <mesh ref={mesh} geometry={geometry} visible={false} renderOrder={1}>
    <shaderMaterial uniforms={uniforms} transparent depthWrite={false} side={DoubleSide} blending={AdditiveBlending}
      vertexShader={`attribute vec3 channel; varying vec3 route;
        void main(){ route=channel; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`}
      fragmentShader={`uniform float phase; uniform float opacity; uniform vec3 tint; varying vec3 route;
        void main(){
          float behind = (phase-route.y)*2.05-route.x;
          float reached = smoothstep(-0.065,0.035,behind);
          float head = reached * (1.0-smoothstep(0.06,0.32,behind));
          float across = abs(route.z);
          float core = 1.0 - smoothstep(0.0, 0.26, across);
          float halo = pow(1.0 - across, 3.0) * 0.42;
          // The advancing highlight leaves a lit trace behind it.
          float brightness = reached * (0.55 + 0.75 * head);
          gl_FragColor=vec4(tint*(core*1.35+halo),opacity*brightness*(core+halo));
          #include <colorspace_fragment>
        }`}/>
  </mesh>;
}
