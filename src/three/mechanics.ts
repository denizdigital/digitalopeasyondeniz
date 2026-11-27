import { SEEDS } from './segmentGeometry';

const clamp01 = (value: number) => Math.max(0, Math.min(1, value));
const smooth = (value: number) => { const t = clamp01(value); return t * t * (3 - 2 * t); };
const easeInOut = (value: number) => { const t = clamp01(value); return t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2; };

// Release order runs from the crown downwards, so the separation reads as one controlled cascade.
const RANK = SEEDS.map((_, index) => index).sort((a, b) => SEEDS[b].y - SEEDS[a].y)
  .reduce((rank, index, order) => { rank[index] = order; return rank; }, [] as number[]);
export const ANCHORS = SEEDS.map(normal => normal.clone().multiplyScalar(1.37));

// Every shell unlocks together, then slides out along its own normal in crown-first order.
export function segmentPose(index: number, progress: number, mobile: boolean) {
  const opening = clamp01(progress);
  const unlock = smooth(opening / .16) * .07;
  const start = .12 + RANK[index] * .045;
  const travel = easeInOut((opening - start) / .52);
  const distance = mobile ? .82 : 1;
  const normal = SEEDS[index];
  const offset = normal.clone().multiplyScalar(unlock + travel * distance);
  const rotation: [number, number, number] = [normal.y * .22 * travel, -normal.x * .22 * travel, normal.z * .06 * travel];
  return { offset, rotation };
}

export function cameraDistance(width: number, height: number) {
  return width < 768 ? Math.max(9.1, 6.45 / (width / height)) : 9.9;
}

const HALF_FOV = Math.tan(20 * Math.PI / 180);
// Camera framing for the opening: the closed sphere fills the phone width, the open system its full spread.
export function openingFrame(width: number, height: number, opening: number) {
  const mobile = width < 768, narrow = Math.min(1, width / height);
  const fit = (radius: number, fill: number) => radius / (fill * HALF_FOV * narrow);
  const closed = fit(1.45, mobile ? .74 : .46), open = fit(2.6, mobile ? .9 : .6);
  const distance = closed + (open - closed) * smooth(opening / .72);
  // Optical centre, slightly above the middle to balance the header against the scene navigation.
  const center = mobile ? .47 : .48;
  return { distance, centerY: (.5 - center) * 2 * distance * HALF_FOV, halfHeight: distance * HALF_FOV };
}

// The 3×3 service grid in camera space, centred on the sphere: width-bound on phones, height-bound elsewhere.
export function tileGrid(width: number, height: number, distance: number) {
  const halfHeight = distance * HALF_FOV, halfWidth = halfHeight * width / height;
  const size = Math.min(.84 * 2 * halfWidth, (width < 768 ? .5 : .56) * 2 * halfHeight) / 3.2;
  const pitch = size * 1.1;
  return { size, pixels: size / (2 * halfHeight) * height, slot: (index: number) => ({ col: index % 3 - 1, row: Math.floor(index / 3) - 1, x: (index % 3 - 1) * pitch, y: -(Math.floor(index / 3) - 1) * pitch }) };
}
