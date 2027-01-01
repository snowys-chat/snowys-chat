import assert from 'node:assert/strict';
import {Group,Mesh,BoxGeometry,MeshStandardMaterial,Matrix4} from '../vendor/three.module.min.js';
import {batchBoxes} from '../src/district.js';
const group=new Group(),m=new MeshStandardMaterial();
for(let i=0;i<100;i++){
 const mesh=new Mesh(new BoxGeometry(4,2,1),m);
 mesh.position.set(i,1,-3);mesh.rotation.z=.5;group.add(mesh);
}
batchBoxes(group);
assert.equal(group.children.length,1);
const batch=group.children[0],transform=new Matrix4();
assert.equal(batch.count,100);
batch.getMatrixAt(37,transform);
assert.equal(transform.elements[12],37);
assert(Math.abs(transform.elements[0]-4*Math.cos(.5))<.0001);
