import assert from 'node:assert/strict';
import {handling} from '../src/handling.mjs';
import {batchRigid} from '../src/weapon-batch.mjs';
import * as T from '../vendor/three.module.min.js';
for(let index=0;index<4;index++){
 for(const p of [0,1]){
  const {grip,turn,pull}=handling(p,index);
  assert.equal(grip+turn+pull,0);
 }
 for(let i=0;i<=100;i++){
  const {grip,pull,turn}=handling(i/100,index);
  if(pull>0)assert.equal(grip,1);
  for(const v of [grip,pull,turn])assert(v>=0&&v<=1);
 }
 assert.equal(handling(.4,index).pull,1);
}
const group=new T.Group(),material=new T.MeshStandardMaterial(),box=new T.BoxGeometry();
const moving=new T.Mesh(box,material);group.add(moving);
for(let i=0;i<8;i++){
 const m=new T.Mesh(i%2?box:box.toNonIndexed(),material);
 m.position.set(i,0,0);group.add(m);
}
batchRigid(group,[moving]);
assert.equal(group.children.length,2);
assert.equal(moving.parent,group);
const combined=group.children.find(o=>o!==moving);
assert.equal(combined.geometry.index.count,8*36);
combined.geometry.computeBoundingBox();
assert.equal(combined.geometry.boundingBox.max.x,7.5);
console.log('Magazine contact, neutral poses, rigid geometry transforms and moving part exclusions verified.');
