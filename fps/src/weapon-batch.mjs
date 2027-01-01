import * as T from '../vendor/three.module.min.js';

// Combine rigid pieces in the parent's local space. Moving parts keep their own transforms.
export function batchRigid(root,exclude=[]){
 const groups=new Map();
 for(const mesh of root.children){
  if(!mesh.isMesh||mesh.material.transparent||exclude.includes(mesh)||mesh.children.length)continue;
  if(!groups.has(mesh.material))groups.set(mesh.material,[]);
  groups.get(mesh.material).push(mesh);
 }
 for(const [material,meshes] of groups){
  if(meshes.length<2)continue;
  const geom=new T.BufferGeometry(),indices=[];
  const attrs={position:[],normal:[],uv:[]};
  let offset=0;
  for(const mesh of meshes){
   mesh.updateMatrix();
   const g=mesh.geometry.clone().applyMatrix4(mesh.matrix);
   for(const name in attrs){
    const data=g.attributes[name].array;
    for(let i=0;i<data.length;i++)attrs[name].push(data[i]);
   }
   const count=g.attributes.position.count;
   if(g.index)for(const idx of g.index.array)indices.push(idx+offset);
   else for(let j=0;j<count;j++)indices.push(j+offset);
   offset+=count;root.remove(mesh);
  }
  for(const name in attrs)geom.setAttribute(name,new T.Float32BufferAttribute(attrs[name],name==='uv'?2:3));
  geom.setIndex(indices);geom.computeBoundingSphere();
  root.add(new T.Mesh(geom,material));
 }
}
