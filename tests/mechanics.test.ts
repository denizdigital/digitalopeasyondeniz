import { test } from 'node:test';
import assert from 'node:assert/strict';
import { segmentPose } from '../src/three/mechanics';
test('No opening dead zone: first scroll progress releases all nine physical shells',()=>{
  for(const mobile of [true,false])for(let i=0;i<9;i++){
    assert.equal(segmentPose(i,0,mobile).offset.length(),0);
    assert.ok(segmentPose(i,.0001,mobile).offset.length()>0);
    assert.ok(segmentPose(i,1,mobile).offset.length()>.4);
  }
});
test('Mechanical rails are deterministic and return to their exact closed transform',()=>{
  for(let i=0;i<9;i++){
    const poses=[0,.02,.3,.7,1].map(progress=>segmentPose(i,progress,true));
    [1,.7,.3,.02,0].forEach((progress,j)=>assert.deepEqual(segmentPose(i,progress,true),poses[4-j]));
  }
});
