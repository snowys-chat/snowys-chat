import * as T from 'three';

// Optical centers are in weapon-local space. Geometry stays clear of the aiming ray.
export function optic(index,h,root,box,metal,accent,rubber){
 const reticle=new T.Group();root.add(reticle);
 const phosphor=new T.MeshBasicMaterial({color:0xb4ffcd,toneMapped:false});
 const hot=new T.MeshBasicMaterial({color:0xff431b,toneMapped:false});
 const ink=new T.MeshBasicMaterial({color:0x131918});
 function mesh(geometry,material,x,y,z,parent=root){
  const obj=new T.Mesh(geometry,material);obj.position.set(x,y,z);parent.add(obj);return obj;
 }
 const dot=(x,y,z,r,material,parent)=>mesh(new T.CircleGeometry(r,24),material,x,y,z,parent);
 const rim=(z,r,t,m)=>mesh(new T.TorusGeometry(r,t,10,48),m,0,h,z);
 if(index===1){
  for(const s of [-1,1]){
   box(s*.022,h-.01,-.034,.021,.031,.036,metal);
   dot(s*.020,h-.005,-.015,.0032,phosphor);
  }
  box(0,h-.012,-.34,.011,.031,.026,metal);
  dot(0,h,-.326,.004,phosphor);
  return reticle;
 }
 const dmr=index===3,compact=index===2;
 const back=dmr?-.086:-.105,front=dmr?-.346:compact?-.139:-.193;
 const r=dmr?.062:compact?.046:.052;
 const glass=new T.MeshBasicMaterial({color:0x58bacb,opacity:.085,transparent:true,depthWrite:false});
 box(0,(h-r+.061)/2,(front+back)/2,.079,h-r-.057,back-front+.016,metal);
 for(const s of [-1,1])box(s*.043,.078,(front+back)/2,.016,.022,back-front+.034,accent);
 if(compact){
  for(const s of [-1,1]){
   box(s*r,h,back,.012,r*2,.044,metal);
   box(s*(r-.006),h+.041,back,.011,.022,.044,metal).rotation.z=s*.68;
  }
  box(0,h+r,back,r*2,.012,.044,metal);
  box(0,h-r,back,r*2,.015,.044,metal);
  mesh(new T.PlaneGeometry(r*2,r*2),glass,0,h,back);
 }else{
  const shell=new T.CylinderGeometry(r,r,back-front,48,1,true);
  const lining=rubber.clone();lining.side=T.DoubleSide;
  mesh(shell,lining,0,h,(back+front)/2).rotation.x=Math.PI/2;
  for(const z of [back,front])rim(z,r,.008,metal);
  for(let j=0;j<4;j++)rim(back-.013-j*.007,r+.001,.003,j===3?accent:rubber);
  if(dmr)for(let j=0;j<3;j++)rim(front+.013+j*.01,r,.005,accent);
  dot(0,h,back,r-.002,glass);
  for(const side of [0,1]){
   const knob=mesh(new T.CylinderGeometry(.021,.022,.023,24),accent,side*(r+.009),h+(1-side)*(r+.009),(back+front)/2);
   knob.rotation.z=side*Math.PI/2;
   box(side*(r+.021),h+(1-side)*(r+.021),(back+front)/2,.005,.005,.022,rubber);
  }
 }
 reticle.position.set(0,h,back+.012);
 dot(0,0,.001,dmr?.0012:.0018,hot,reticle);
 if(dmr){
  for(const s of [-1,1]){
   box(.023*s,0,0,.035,.00085,.0006,ink,reticle);
   box(0,.023*s,0,.00085,.035,.0006,ink,reticle);
   for(let j=1;j<4;j++)box(.009*s*j,0,0,.0008,.005,.0006,ink,reticle);
  }
  for(let j=1;j<=3;j++)box(0,-.009*j,0,.006+j*.003,.00085,.0006,ink,reticle);
 }else if(!compact){
  for(let i=0;i<4;i++)mesh(new T.RingGeometry(.012,.013,18,1,i*Math.PI/2+.21,1.15),hot,0,0,0,reticle);
 }
 reticle.visible=false;
 return reticle;
}
