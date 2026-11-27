import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Vector3 } from 'three';
import { cellCorners, createSegments, RADIUS, SEEDS } from '../src/three/segmentGeometry';

test('Nine Voronoi cells partition the sphere, with every corner shared by three cells', () => {
  const cells = SEEDS.map((_, i) => cellCorners(i));
  assert.equal(cells.length, 9);
  for (const corners of cells) {
    assert.ok(corners.length >= 3);
    for (const corner of corners) {
      assert.ok(Math.abs(corner.length() - 1) < 1e-8);
      assert.equal(cells.filter(cell => cell.some(v => v.distanceTo(corner) < 1e-7)).length, 3);
    }
  }
  // No hole or overlap in the un-inset spherical partition (solid angle = 4π).
  let area = 0;
  cells.forEach((corners, i) => corners.forEach((b, j) => {
    const a = SEEDS[i], c = corners[(j + 1) % corners.length];
    area += 2 * Math.atan2(Math.abs(a.dot(b.clone().cross(c))), 1 + a.dot(b) + b.dot(c) + c.dot(a));
  }));
  assert.ok(Math.abs(area - 4 * Math.PI) < 1e-6);
});

test('Every segment is a closed solid shell with an outer, side and inner surface', () => {
  for (const segment of createSegments()) {
    assert.equal(segment.geometry.groups.length, 3);
    const position = segment.geometry.getAttribute('position');
    const edgeCounts = new Map<string, number>();
    const key = (i: number) => [position.getX(i),position.getY(i),position.getZ(i)].map(n => n.toFixed(5)).join(',');
    let minRadius = Infinity, maxRadius = 0;
    for (let i=0;i<position.count;i++) {
      const radius = new Vector3().fromBufferAttribute(position,i).length();
      minRadius=Math.min(minRadius,radius);maxRadius=Math.max(maxRadius,radius);
    }
    assert.ok(Math.abs(maxRadius-RADIUS)<1e-5);
    assert.ok(maxRadius-minRadius > .15);
    for(let i=0;i<position.count;i+=3)for(const [a,b] of [[i,i+1],[i+1,i+2],[i+2,i]]) {
      const edge=[key(a),key(b)].sort().join('|');edgeCounts.set(edge,(edgeCounts.get(edge)||0)+1);
    }
    assert.ok([...edgeCounts.values()].every(count=>count===2), `segment ${segment.id} must be watertight`);
    segment.geometry.dispose();segment.edge.dispose();
  }
});
