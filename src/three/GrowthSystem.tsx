import { useEffect, useMemo, useRef, type MutableRefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import { BufferAttribute, BufferGeometry, DynamicDrawUsage, Group, LineBasicMaterial, LineSegments } from 'three';
import type { MotionState } from '../config/experience';
import { growthPhases } from '../config/growth';
import { growthLayout, PANEL_HEIGHT, PANEL_WIDTH, systemFrame } from './systemLayout';
import { smooth } from '../worlds/serviceWorlds';

type Point = readonly [number, number];
type Link = { from: Point; to: Point; delay: number };

// Twelve physical gaps. Signals travel from the center to the four neighbors,
// then from the neighbors to all four corners.
function serviceLinks(): Link[] {
  const links: Link[] = [];
  function connect(a: Point, b: Point) {
    const distance = (p: Point) => Math.abs(p[0]) + Math.abs(p[1]);
    const [from, to] = distance(a) < distance(b) ? [a, b] : [b, a];
    links.push({ from, to, delay: distance(from) * .40 });
  }
  for (let row = -1; row <= 1; row++) {
    for (let col = -1; col <= 1; col++) {
      if (row < 1) connect([col, row], [col, row + 1]);
      if (col < 1) connect([col, row], [col + 1, row]);
    }
  }
  return links;
}
const links = serviceLinks();

function lineLayer(capacity: number, color: string) {
  const geometry = new BufferGeometry();
  const points = new BufferAttribute(new Float32Array(capacity * 6), 3).setUsage(DynamicDrawUsage);
  geometry.setAttribute('position', points);
  const material = new LineBasicMaterial({ color, transparent: true, depthWrite: false });
  const mesh = new LineSegments(geometry, material);
  mesh.frustumCulled = false;
  let cursor = 0;
  return {
    mesh, reset() { cursor = 0; },
    add(x1: number, y1: number, x2: number, y2: number) {
      points.setXYZ(cursor++, x1, y1, 0);
      points.setXYZ(cursor++, x2, y2, 0);
    },
    finish(opacity: number) {
      geometry.setDrawRange(0, cursor);
      points.needsUpdate = true;
      material.opacity = opacity;
    },
    dispose() { geometry.dispose(); material.dispose(); },
  };
}

export function GrowthSystem({ motion }: { motion: MutableRefObject<MotionState> }) {
  const root = useRef<Group>(null);
  const layers = useMemo(() => ({
    plan: lineLayer(8, '#72817e'),
    routes: lineLayer(12, '#477771'),
    current: lineLayer(12, '#1FA5A0'),
    hub: lineLayer(8, '#569a91'),
  }), []);
  useEffect(() => () => Object.values(layers).forEach(layer => layer.dispose()), [layers]);

  useFrame(({ size }) => {
    if (!root.current) return;
    const progress = motion.current.growth;
    root.current.visible = progress > .0001;
    if (!root.current.visible) return;
    const frame = systemFrame(size.width, size.height);
    const layout = growthLayout(frame, progress);
    const { design, signal, develop } = growthPhases(progress);
    const { pitchX, pitchY, centerY } = layout;
    const { plan, routes, current, hub } = layers;
    Object.values(layers).forEach(layer => layer.reset());
    root.current.position.set(0, centerY * frame.unit, frame.depth);
    root.current.scale.set(frame.unit, frame.unit, 1);

    const halfTileX = layout.backingWidth / 2;
    const halfTileY = frame.tile * (PANEL_HEIGHT + .055) / PANEL_WIDTH / 2;
    const outerX = (pitchX + halfTileX + 3) * (1 - develop) + frame.pageWidth / 2 * develop;
    const top = pitchY + halfTileY + 4;
    const bottom = -top + (-size.height / 2 - centerY + top) * develop;
    for (const side of [-1, 1]) {
      // Inner grid lives in the gutters. The two outer rails meet the CSS page rails.
      plan.add(side * pitchX / 2, -top * design, side * pitchX / 2, top * design);
      plan.add(-outerX * design, side * pitchY / 2, outerX * design, side * pitchY / 2);
      plan.add(side * outerX, top, side * outerX, top + (bottom - top) * design);
    }
    plan.finish(.32 * design);

    for (const { from, to, delay } of links) {
      const dx = to[0] - from[0], dy = to[1] - from[1];
      const ax = from[0] * pitchX + dx * halfTileX;
      const ay = from[1] * pitchY + dy * halfTileY;
      const bx = to[0] * pitchX - dx * halfTileX;
      const by = to[1] * pitchY - dy * halfTileY;
      const width = bx - ax, height = by - ay;
      routes.add(ax, ay, ax + width * design, ay + height * design);
      const travel = (signal - delay) / .60;
      const head = smooth(travel * 1.35);
      const tail = smooth(travel * 1.35 - .35);
      if (head > tail) current.add(ax + width * tail, ay + height * tail, ax + width * head, ay + height * head);
    }
    routes.finish(design * (.30 + .25 * signal));
    current.finish(.84);

    const pulse = Math.sin(Math.PI * signal);
    for (const x of [-1, 1]) for (const y of [-1, 1]) {
      const edgeX = x * (halfTileX + 2);
      const edgeY = y * (halfTileY + 2);
      hub.add(edgeX, edgeY, edgeX - x * frame.tile * .13, edgeY);
      hub.add(edgeX, edgeY, edgeX, edgeY - y * frame.tile * .13);
    }
    hub.finish((pulse * .75 + signal * .19) * design);
  });

  return <group ref={root} visible={false} name="service-system-connections">
    {Object.entries(layers).map(([id, layer]) => <primitive key={id} object={layer.mesh} />)}
  </group>;
}
