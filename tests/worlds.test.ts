import {test} from 'node:test';
import assert from 'node:assert/strict';
import { SERVICES, initialMotion } from '../src/config/experience';
import { WORLDS } from '../src/worlds/serviceWorlds';
import { ROOT_ROTATION, systemPose } from '../src/three/systemLayout';
test('Nine service worlds retain their original segment identities and unique future grid slots',()=>{
  assert.equal(WORLDS.length,9);assert.deepEqual(WORLDS.map(w=>w.id),SERVICES.map(s=>s.id));
  assert.equal(new Set(WORLDS.map(w=>w.gridSlot.join(','))).size,9);
  WORLDS.forEach((w,index)=>assert.equal(w.segmentIndex,index));
});
test('All nine shells deploy together, form an aligned grid and rewind to the original geometry',()=>{
  for(const [w,h] of [[390,844],[1440,900]]){
    const motion=initialMotion();
    const positions=()=>WORLDS.map((_,i)=>systemPose(i,motion,w,h));
    const closed=positions().map(o=>o.position.toArray());
    Object.assign(motion,{opening:1,bridge:1,presentation:.4});
    const mid=positions();assert.ok(mid[0].deploy>0 && mid[0].deploy<1);
    assert.ok(mid.every(o=>o.deploy===mid[0].deploy));
    Object.assign(motion,{presentation:1,integration:1});
    const grid=positions().map(o=>o.position.applyEuler(ROOT_ROTATION));
    grid.forEach((v,i)=>{
      assert.ok(Math.abs(v.y-grid[Math.floor(i/3)*3].y)<1e-6);
      assert.ok(Math.abs(v.x-grid[i%3].x)<1e-6);
      if(i%3)assert.ok(v.x>grid[i-1].x);
      if(i>=3)assert.ok(v.y<grid[i-3].y);
    });
    Object.assign(motion,initialMotion());
    assert.deepEqual(positions().map(o=>o.position.toArray()),closed);
  }
});
