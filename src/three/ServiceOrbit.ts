import * as T from 'three';
import { studioSurface, graphic } from './studioSurface';

// Footer world: a dark-graphite globe larger than the footer, cropped top and bottom, at the footer's left edge.
// Dozens of round teal service badges (the nine icons, repeated) are scattered over it and turn with it in one calm loop.
// There is no interaction. Drawing stops while the footer is off screen or the tab is hidden (studioSurface).
const TURN = Math.PI * 2 / 140;

// Each badge face: the service's line icon (the same SVG the footer links use) on a dark enamel disc with a teal ring.
function badgeFace(icon: string, paint: () => void) {
  const size = 256;
  const texture = graphic(size, size, c => disc(c));
  function disc(c: CanvasRenderingContext2D, glyph?: HTMLImageElement) {
    c.clearRect(0, 0, size, size);
    const g = c.createRadialGradient(size * .38, size * .32, 10, size / 2, size / 2, size / 2);
    g.addColorStop(0, '#24302f'); g.addColorStop(1, '#0c1213');
    c.fillStyle = g; c.beginPath(); c.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2); c.fill();
    c.strokeStyle = 'rgba(82,197,190,.75)'; c.lineWidth = 6; c.beginPath(); c.arc(size / 2, size / 2, size / 2 - 14, 0, Math.PI * 2); c.stroke();
    if (glyph) c.drawImage(glyph, size * .26, size * .26, size * .48, size * .48);
  }
  const svg = icon.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96"').replace(/currentColor/g, '#7fd6cf');
  const img = new Image();
  img.onload = () => { disc((texture.image as HTMLCanvasElement).getContext('2d')!, img); texture.needsUpdate = true; paint(); };
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  return texture;
}

export function mountOrbit(host: HTMLElement, lost: () => void, options: { still?: boolean; icons: string[] }) {
  let angle = .4;
  const still = !!options.still;
  const surface = studioSurface(host, dt => {
    if (!still) angle += dt * TURN;
    globe.rotation.y = angle;
    host.dataset.turn = angle.toFixed(3);
    frame();
    return !still;
  }, lost, { environment: .42, maxDpr: 1.5 });
  const { scene, camera, renderer, invalidate } = surface;
  renderer.toneMappingExposure = 1;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  camera.fov = 24; camera.near = .5; camera.far = 80; camera.updateProjectionMatrix();

  // One soft key from the upper right casts the badges' small shadows; the studio HDR gives the soft highlights;
  // a faint teal rim separates the dark sphere from the space behind it.
  const key = new T.DirectionalLight(0xf2f6f5, 1.7); key.position.set(5, 6, 7);
  key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.radius = 4; key.shadow.bias = -.0004; key.shadow.normalBias = .01;
  Object.assign(key.shadow.camera, { left: -1.4, right: 1.4, top: 1.4, bottom: -1.4, near: 1, far: 20 });
  const rim = new T.DirectionalLight(0x52c5be, 1.1); rim.position.set(-3, 2, -6);
  scene.add(key, rim, new T.HemisphereLight(0x9fb3b5, 0x0b0d0e, .18));

  const R = 1;
  const globe = new T.Group();
  const tilt = new T.Group(); tilt.rotation.set(.1, 0, .14); tilt.add(globe); scene.add(tilt);
  key.target = tilt;

  // A fine, low-contrast brushed roughness so highlights stretch softly instead of reading as plastic.
  const brushed = graphic(1024, 512, c => {
    c.fillStyle = '#6a6a6a'; c.fillRect(0, 0, 1024, 512);
    for (let y = 0; y < 512; y++) { c.fillStyle = `rgba(${Math.random() < .5 ? 255 : 0},${Math.random() < .5 ? 255 : 0},${Math.random() < .5 ? 255 : 0},.035)`; c.fillRect(0, y, 1024, 1); }
  });
  brushed.colorSpace = T.NoColorSpace; brushed.wrapS = brushed.wrapT = T.RepeatWrapping; brushed.repeat.set(2, 1);
  const metal = new T.MeshPhysicalMaterial({ color: 0x151b1d, metalness: .9, roughness: .42, roughnessMap: brushed, clearcoat: .3, clearcoatRoughness: .3, envMapIntensity: .85 });
  const sphere = new T.Mesh(new T.SphereGeometry(R, 128, 96), metal);
  sphere.receiveShadow = true;
  globe.add(sphere);
  // Two engraved latitude lines give the turn something to read against without breaking the form.
  const groove = new T.MeshPhysicalMaterial({ color: 0x0e1416, metalness: .6, roughness: .5 });
  for (const lat of [.33, -.33]) {
    const ring = new T.Mesh(new T.TorusGeometry(R * Math.cos(lat), .0028, 6, 256), groove);
    ring.rotation.x = Math.PI / 2; ring.position.y = R * Math.sin(lat); globe.add(ring);
  }

  // Badges: a coin with a rounded edge (lathe profile) seated just above the surface, facing along the normal, its icon
  // kept upright towards the pole. Many badges, scattered evenly (a jittered Fibonacci lattice with a fixed seed):
  // one instanced draw for all coin bodies and one instanced draw per service icon for the faces.
  const coin = new T.LatheGeometry([[0, 0], [.15, 0], [.165, .008], [.17, .022], [.163, .036], [0, .036]].map(([x, y]) => new T.Vector2(x, y)), 48);
  coin.rotateX(Math.PI / 2);
  const rimMetal = new T.MeshPhysicalMaterial({ color: 0x1b6f6b, metalness: .85, roughness: .3, clearcoat: .5 });
  const icons = options.icons.slice(0, 9);
  let seed = 11; const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const COUNT = 64, SIZE = .62;
  const spots: { n: T.Vector3; icon: number }[] = [];
  for (let i = 0; i < COUNT; i++) {
    const y = 1 - (i + .5) * 2 / COUNT, ring = Math.sqrt(1 - y * y), theta = i * Math.PI * (3 - Math.sqrt(5)) + (rand() - .5) * .35;
    const n = new T.Vector3(Math.cos(theta) * ring, y + (rand() - .5) * .04, Math.sin(theta) * ring).normalize();
    if (Math.abs(n.y) > .86) continue;
    spots.push({ n, icon: spots.length % Math.max(1, icons.length) });
  }
  const up = new T.Vector3(0, 1, 0), basis = new T.Matrix4(), scale = new T.Vector3(SIZE, SIZE, SIZE), q = new T.Quaternion();
  const place = (n: T.Vector3, lift: number) => {
    const x = new T.Vector3().crossVectors(up, n).normalize(), y = new T.Vector3().crossVectors(n, x);
    basis.makeBasis(x, y, n); q.setFromRotationMatrix(basis);
    return new T.Matrix4().compose(n.clone().multiplyScalar(R + lift), q, scale);
  };
  const bodies = new T.InstancedMesh(coin, rimMetal, spots.length);
  spots.forEach((s, i) => bodies.setMatrixAt(i, place(s.n, .002)));
  bodies.castShadow = true; globe.add(bodies);
  const disc = new T.CircleGeometry(.15, 48);
  icons.forEach((icon, k) => {
    const mine = spots.filter(s => s.icon === k);
    const faces = new T.InstancedMesh(disc, new T.MeshPhysicalMaterial({ map: badgeFace(icon, invalidate), metalness: .2, roughness: .38, clearcoat: .9, clearcoatRoughness: .12, transparent: true }), mine.length);
    mine.forEach((s, i) => faces.setMatrixAt(i, place(s.n, .002 + .0365 * SIZE)));
    globe.add(faces);
  });

  // The centre stays on the left edge; the radius follows the footer's height (and its width on phones).
  function frame() {
    const d = 10, halfH = d * Math.tan(T.MathUtils.degToRad(camera.fov / 2)), halfW = halfH * camera.aspect;
    // Larger than the frame: the top and bottom never show, so it reads as part of a far bigger world. Wide footers keep it in
    // the left third (the right holds the service list); phones keep it behind the top, cut by the left and top edges.
    const phone = camera.aspect < 1;
    const radius = phone ? halfW * 1.7 : halfH * 1.32;
    tilt.scale.setScalar(radius / R);
    tilt.position.set(phone ? -halfW * .55 : -halfW - radius * .02, phone ? halfH - radius * .52 : 0, 0);
    key.position.set(tilt.position.x + 5 * radius, 6 * radius, 7 * radius);
    key.shadow.camera.left = key.shadow.camera.bottom = -1.3 * radius; key.shadow.camera.right = key.shadow.camera.top = 1.3 * radius;
    key.shadow.camera.far = 20 * radius; key.shadow.camera.updateProjectionMatrix();
    camera.position.set(0, 0, d); camera.lookAt(0, 0, 0);
  }
  frame();
  invalidate();
  return { dispose() { brushed.dispose(); coin.dispose(); surface.dispose(); } };
}
