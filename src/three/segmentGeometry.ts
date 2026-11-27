import { BufferGeometry, Float32BufferAttribute, Vector3 } from 'three';

// A spherical Voronoi tessellation: all nine cells partition the SAME sphere.
// Deliberately staggered seeds yield asymmetric, coherent engineering panels.
export const SEEDS = [
  [0.14, 0.12, 1], [-0.86, 0.65, 0.45], [0.73, 0.83, 0.34],
  [0.92, -0.38, 0.29], [-0.64, -0.84, 0.43], [0.05, 0.94, -0.68],
  [-0.92, -0.02, -0.69], [0.76, 0.06, -0.95], [0.15, -1, -0.62],
].map(p => new Vector3(...p as [number, number, number]).normalize());
export const RADIUS = 1.45;
const INNER = 1.29;
const INSET = 0.005;
const STEPS = 20;
export interface Segment { id: number; normal: Vector3; corners: Vector3[]; geometry: BufferGeometry; edge: BufferGeometry }

export function cellCorners(index: number): Vector3[] {
  const seed = SEEDS[index];
  const corners: Vector3[] = [];
  for (let j = 0; j < SEEDS.length; j++) for (let k = j + 1; k < SEEDS.length; k++) {
    if (j === index || k === index) continue;
    const axis = seed.clone().sub(SEEDS[j]).cross(seed.clone().sub(SEEDS[k])).normalize();
    for (const sign of [1, -1]) {
      const v = axis.clone().multiplyScalar(sign);
      if (SEEDS.every(other => v.dot(seed) >= v.dot(other) - 1e-7) && !corners.some(c => c.distanceTo(v) < 1e-5)) corners.push(v);
    }
  }
  const x = new Vector3(0, 1, 0).cross(seed).normalize();
  const y = seed.clone().cross(x);
  return corners.sort((a, b) => Math.atan2(a.dot(y), a.dot(x)) - Math.atan2(b.dot(y), b.dot(x)));
}

export function createSegments(): Segment[] {
  return SEEDS.map((seed, id) => {
    const corners = cellCorners(id);
    const border: Vector3[] = [];
    for (let i = 0; i < corners.length; i++) for (let s = 0; s < STEPS; s++) {
      border.push(corners[i].clone().lerp(corners[(i + 1) % corners.length], s / STEPS).normalize().lerp(seed, INSET).normalize());
    }
    const outerBorder = border.map(v => v.clone().lerp(seed, 0.007).normalize());
    const positions: number[] = [], normals: number[] = [], uvs: number[] = [];
    const geometry = new BufferGeometry();
    const triangle = (a: Vector3, b: Vector3, c: Vector3, radial = 0) => {
      const flat = b.clone().sub(a).cross(c.clone().sub(a)).normalize();
      for (const v of [a, b, c]) {
        positions.push(v.x, v.y, v.z);
        const n = radial ? v.clone().normalize().multiplyScalar(radial) : flat;
        normals.push(n.x, n.y, n.z);
        uvs.push(Math.atan2(v.z, v.x) / (Math.PI * 2) + 0.5, Math.acos(v.y / v.length()) / Math.PI);
      }
    };
    const surface = (radius: number, inside: boolean) => {
      for (let e = 0; e < border.length; e++) {
        const loop = inside ? border : outerBorder;
        const a = loop[e], b = loop[(e + 1) % loop.length];
        for (let r = 0; r < STEPS; r++) {
          const p = seed.clone().lerp(a, r / STEPS).normalize().multiplyScalar(radius);
          const q = seed.clone().lerp(a, (r + 1) / STEPS).normalize().multiplyScalar(radius);
          const s = seed.clone().lerp(b, (r + 1) / STEPS).normalize().multiplyScalar(radius);
          const t = seed.clone().lerp(b, r / STEPS).normalize().multiplyScalar(radius);
          if (inside) { triangle(p, s, q, -1); if (r) triangle(p, t, s, -1); }
          else { triangle(p, q, s, 1); if (r) triangle(p, s, t, 1); }
        }
      }
    };
    surface(RADIUS, false);
    geometry.addGroup(0, positions.length / 3, 0);
    const sideStart = positions.length / 3;
    for (let e = 0; e < border.length; e++) {
      const a = border[e], b = border[(e + 1) % border.length];
      const p = a.clone().multiplyScalar(RADIUS - 0.009), q = a.clone().multiplyScalar(INNER);
      const r = b.clone().multiplyScalar(INNER), s = b.clone().multiplyScalar(RADIUS - 0.009);
      triangle(p, q, r); triangle(p, r, s);
      const outerA = outerBorder[e].clone().multiplyScalar(RADIUS);
      const outerB = outerBorder[(e + 1) % border.length].clone().multiplyScalar(RADIUS);
      triangle(outerA, p, s); triangle(outerA, s, outerB);
    }
    geometry.addGroup(sideStart, positions.length / 3 - sideStart, 1);
    const innerStart = positions.length / 3;
    surface(INNER, true);
    geometry.addGroup(innerStart, positions.length / 3 - innerStart, 2);
    geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
    geometry.setAttribute('normal', new Float32BufferAttribute(normals, 3));
    geometry.setAttribute('uv', new Float32BufferAttribute(uvs, 2));
    geometry.computeBoundingSphere();
    const edgePositions: number[] = [];
    for (let e = 0; e < border.length; e++) for (const v of [border[e], border[(e + 1) % border.length]]) edgePositions.push(...v.clone().multiplyScalar(INNER + 0.015).toArray());
    const edge = new BufferGeometry();
    edge.setAttribute('position', new Float32BufferAttribute(edgePositions, 3));
    return { id, normal: seed.clone(), corners, geometry, edge };
  });
}
