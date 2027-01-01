import assert from 'node:assert/strict';
import {adsPose,sightHeights} from '../src/sight.mjs';
for(let i=0;i<4;i++){
 const hip=adsPose(i,0),ads=adsPose(i,1),kick=adsPose(i,1,.1);
 assert.equal(hip.x,.26);assert.equal(hip.y,-.26);assert.equal(ads.x,0);assert.equal(ads.y+sightHeights[i],0);assert.equal(ads.rotationX,0);assert.equal(kick.rotationX,0);assert.equal(kick.y+sightHeights[i],0);
 for(let a=0;a<=1;a+=.05){const p=adsPose(i,a);assert(Number.isFinite(p.z));assert(p.x>=0&&p.x<=.26);}
 console.log(`Weapon ${i+1}: optical axis and recoil pose aligned`);
}
