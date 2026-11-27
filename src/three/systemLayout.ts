import { Euler, Quaternion, Vector3 } from 'three';
import type { MotionState } from '../config/experience';
import { ANCHORS, cameraDistance, segmentPose } from './mechanics';
import { SEEDS } from './segmentGeometry';
import { smooth } from '../worlds/serviceWorlds';
import { growthPhases, PAGE_GRID } from '../config/growth';

export const ROOT_ROTATION = new Euler(.1, -.2, -.12);
const rootInverse = new Quaternion().setFromEuler(ROOT_ROTATION).invert();
const forward = new Vector3(0, 0, 1);
const hingeAxes = SEEDS.map(normal => normal.clone().cross(forward).normalize());
export const PANEL_WIDTH = 1.7;
export const PANEL_HEIGHT = 2.03;
export function systemFrame(width: number, height: number) {
  const distance = cameraDistance(width, height);
  const depth = 1.6;
  const worldHeight = 2 * (distance - depth) * Math.tan(20 * Math.PI / 180);
  const unit = worldHeight / height;
  const tile = Math.min((width - (width < 768 ? 56 : 140)) / 3.5, height * (height < 680 ? .116 : .132), 157);
  const pageInset = width < 768 ? PAGE_GRID.mobileInset : PAGE_GRID.desktopInset;
  const pageWidth = Math.min(width, PAGE_GRID.maxWidth) - 2 * pageInset;
  return { unit, depth, tile, height, pageWidth, pitchX: tile * 1.16 * unit, pitchY: tile * 1.34 * unit, scale: tile * unit / PANEL_WIDTH };
}
// Pixel-space dimensions shared by the original shells, their metal backs and the interconnects.
export function growthLayout(frame: ReturnType<typeof systemFrame>, progress: number) {
  const { design, develop } = growthPhases(progress);
  const compact = 1 - .055 * design;
  const startPitch = frame.tile * 1.16 * compact;
  const gutter = Math.min(22, frame.pageWidth * .03);
  const columnWidth = (frame.pageWidth - 2 * gutter) / 3;
  const pitchX = startPitch + (columnWidth + gutter - startPitch) * develop;
  const pitchY = frame.tile * (1.34 * compact + .20 * develop);
  const backingWidth = frame.tile * (1 + .055 / PANEL_WIDTH);
  return {
    pitchX, pitchY, centerY: frame.height * (.045 - .105 * design - .025 * develop),
    backingWidth: backingWidth + (columnWidth - backingWidth) * develop,
  };
}
export function systemPose(index: number, m: MotionState, width: number, height: number) {
  const pose = segmentPose(index, m.opening, width < 768);
  const position = ANCHORS[index].clone().add(pose.offset);
  const quaternion = new Quaternion().setFromEuler(new Euler(...pose.rotation));
  // Every segment has the same deployment clock. IDs and physical shell meshes never swap.
  const hinge = smooth(m.bridge);
  position.addScaledVector(SEEDS[index], .19 * hinge);
  quaternion.premultiply(new Quaternion().setFromAxisAngle(hingeAxes[index], .37 * hinge));
  const deploy = smooth(m.presentation);
  const integrate = smooth(m.integration);
  const frame = systemFrame(width, height);
  const layout = growthLayout(frame, m.growth);
  const row = Math.floor(index / 3) - 1, col = index % 3 - 1;
  const x = col * layout.pitchX * frame.unit * (1 + (1 - integrate) * .025);
  const y = -row * layout.pitchY * frame.unit + (1 - integrate) * (col === 0 ? -row * .13 : 0);
  const target = new Vector3(x, y + layout.centerY * frame.unit, frame.depth - Math.abs(col) * .25 * (1 - integrate));
  target.y -= .42;
  target.applyQuaternion(rootInverse);
  position.lerp(target, deploy);
  const face = new Quaternion().setFromUnitVectors(SEEDS[index], forward);
  const fan = new Quaternion().setFromEuler(new Euler(-row * .08 * (1 - integrate), -col * .24 * (1 - integrate), col * .035 * (1 - integrate)));
  const targetRotation = rootInverse.clone().multiply(fan).multiply(face);
  quaternion.slerp(targetRotation, deploy);
  return { position, quaternion, scale: 1 + (frame.scale - 1) * deploy, deploy };
}

