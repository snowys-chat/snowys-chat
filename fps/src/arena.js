import * as T from 'three';
export function arena(scene){
 const obstacles=[], meshes=[];const mat=(c,r=.85,m=.05)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m});
 const concrete=mat(0x777c78),steel=mat(0x465359,.65,.4),crate=mat(0x76674c),dark=mat(0x303b40),yellow=mat(0xb98b35);
 function box(x,y,z,w,h,d,material,solid=true){const o=new T.Mesh(new T.BoxGeometry(w,h,d),material);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;scene.add(o);meshes.push(o);if(solid)obstacles.push({x,z,w,d,h,b:y-h/2});return o;}
 const floor=new T.Mesh(new T.PlaneGeometry(100,100),mat(0x555b58));floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;scene.add(floor);meshes.push(floor);
 // Concrete floor joints and painted lane markings.
 for(let i=-40;i<=40;i+=5){box(i,.008,0,.025,.012,84,dark,false);box(0,.009,i,84,.012,.025,dark,false);}
 for(let i=-36;i<36;i+=5){box(-5,.018,i,.13,.015,2.6,yellow,false);box(5,.018,i,.13,.015,2.6,yellow,false);}
 for(const x of [-42,42])box(x,3,0,1,6,85,concrete);for(const z of [-42,42])box(0,3,z,85,6,1,concrete);
 for(const x of [-30,-16,16,30])for(const z of [-26,0,26]){box(x,2.1,z,7,4.2,3.5,steel);for(let j=-3;j<=3;j+=.65)box(x+j,2.1,z+1.78,.07,4,.08,dark,false);box(x,4.25,z,7.2,.1,3.7,dark,false);}
 for(const [x,z,w,d,h] of [[0,-17,10,3,2.6],[0,17,10,3,2.6],[-9,-8,3,7,1.8],[9,8,3,7,1.8],[-23,13,6,4,2.5],[23,-13,6,4,2.5],[-3,0,2,2,1.2],[3,0,2,2,1.2]]){box(x,h/2,z,w,h,d,crate);box(x,h+.04,z,w+.12,.08,d+.12,dark,false);for(const s of [-1,1])box(x+s*w*.38,h/2,z+d/2+.025,.13,h,.06,dark,false);}
 for(const x of [-39,39])for(let z=-36;z<=36;z+=12){box(x,3.5,z,.45,7,.45,dark,false);box(x,6.9,z,2,.2,.4,steel,false);}
 scene.background=new T.Color(0x9caeb8);scene.fog=new T.Fog(0x9caeb8,50,115);scene.add(new T.HemisphereLight(0xdce9f5,0x4d5146,2));const sun=new T.DirectionalLight(0xffe4c6,2.5);sun.position.set(-30,50,20);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-48,right:48,top:48,bottom:-48,near:1,far:130});sun.shadow.bias=-.0003;scene.add(sun);
 return {obstacles,meshes,sun};
}
export function blocked(x,z,r,obstacles,y=0){return obstacles.some(o=>y<o.b+o.h&&y+1.7>o.b&&Math.abs(x-o.x)<o.w/2+r&&Math.abs(z-o.z)<o.d/2+r)}
