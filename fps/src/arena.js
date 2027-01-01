import * as T from 'three';
export function arena(scene){
 const obstacles=[], meshes=[],hitMeshes=[],decor=new T.Group();scene.add(decor);const mat=(c,r=.85,m=.05)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m});
 function surface(base,kind){const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');let seed=19;const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};x.fillStyle=base;x.fillRect(0,0,128,128);for(let i=0;i<6500;i++){const v=rand();x.fillStyle=v>.5?`rgba(255,255,255,${rand()*.09})`:`rgba(0,0,0,${rand()*.17})`;x.fillRect(rand()*128,rand()*128,1+rand()*3,1+rand()*2);}if(kind==='metal'){for(let i=0;i<128;i+=32){x.fillStyle='#0002';x.fillRect(i,0,2,128);x.fillStyle='#fff2';x.fillRect(i+2,0,1,128);}}const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;return t;}const concrete=mat(0x777c78),steel=mat(0x465359,.65,.4),crate=mat(0x76674c),dark=mat(0x303b40),yellow=mat(0xb98b35);
 concrete.map=surface('#b0b0aa','concrete');steel.map=surface('#a4a9ac','metal');crate.map=surface('#c6b9a1','wood');concrete.bumpMap=concrete.map;concrete.bumpScale=.045;steel.bumpMap=steel.map;steel.bumpScale=.025;const floorMat=mat(0x777d79);floorMat.map=surface('#b4b4b0','concrete');floorMat.map.repeat.set(36,36);floorMat.bumpMap=floorMat.map;floorMat.bumpScale=.018;function box(x,y,z,w,h,d,material,solid=true){const o=new T.Mesh(new T.BoxGeometry(w,h,d),material);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;if(solid){scene.add(o);hitMeshes.push(o);}else{decor.add(o);o.castShadow=false;}meshes.push(o);if(solid)obstacles.push({x,z,w,d,h,b:y-h/2});return o;}
 const floor=new T.Mesh(new T.PlaneGeometry(100,100),floorMat);floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;scene.add(floor);meshes.push(floor);hitMeshes.push(floor);
 // Concrete floor joints and painted lane markings.
 for(let i=-40;i<=40;i+=5){box(i,.008,0,.025,.012,84,dark,false);box(0,.009,i,84,.012,.025,dark,false);}
 for(let i=-36;i<36;i+=5){box(-5,.018,i,.13,.015,2.6,yellow,false);box(5,.018,i,.13,.015,2.6,yellow,false);}
 for(const x of [-42,42])box(x,3,0,1,6,85,concrete);for(const z of [-42,42])box(0,3,z,85,6,1,concrete);
 for(const x of [-30,-16,16,30])for(const z of [-26,0,26]){box(x,2.1,z,7,4.2,3.5,steel);for(let j=-3;j<=3;j+=.65)box(x+j,2.1,z+1.78,.07,4,.08,dark,false);box(x,4.25,z,7.2,.1,3.7,dark,false);}
 for(const [x,z,w,d,h] of [[0,-17,10,3,2.6],[0,17,10,3,2.6],[-9,-8,3,7,1.8],[9,8,3,7,1.8],[-23,13,6,4,2.5],[23,-13,6,4,2.5],[-3,0,2,2,1.2],[3,0,2,2,1.2]]){box(x,h/2,z,w,h,d,crate);box(x,h+.04,z,w+.12,.08,d+.12,dark,false);for(const s of [-1,1])box(x+s*w*.38,h/2,z+d/2+.025,.13,h,.06,dark,false);}
 // Decorative structural details remain identical in all graphics presets.
 for(const z of [-26,0,26])for(const x of [-30,-16,16,30]){for(const side of [-1,1]){box(x+side*3.38,2.1,z,.12,4.2,3.62,dark,false);box(x+side*2.2,2.1,z-1.79,.09,3.8,.08,dark,false);}box(x, .42,z-1.79,6.8,.12,.08,yellow,false);}
 for(const x of [-41.4,41.4])for(let z=-30;z<=30;z+=15){box(x,2.2,z,.12,4.4,.75,dark,false);box(x,4.7,z,.18,.18,1.1,yellow,false);}
 for(const x of [-39,39])for(let z=-36;z<=36;z+=12){box(x,3.5,z,.45,7,.45,dark,false);box(x,6.9,z,2,.2,.4,steel,false);}
 // Loading bays, barricades, utility structures and painted markings.
 const pale=mat(0xb6b8ae),red=mat(0x87513e),glass=mat(0x334b54,.25,.3);
 for(const x of [-33,33])for(const z of [-12,12]){box(x,1.15,z,3.6,2.3,2.5,concrete);box(x,2.34,z,3.8,.08,2.7,pale,false);for(let i=0;i<4;i++)box(x-1.35+i*.9,.35,z+1.26,.4,.12,.015,yellow,false);}
 for(const x of [-13,13])for(const z of [-36,36]){box(x,.65,z,2.6,1.3,2,crate);box(x,.65,z,2.65,.11,2.06,dark,false);}
 for(const x of [-30,-16,16,30])for(const z of [-26,0,26]){box(x,3.3,z+1.80,3.4,.65,.035,glass,false);box(x,1.25,z-1.80,1.25,2.4,.035,red,false);box(x,2.65,z-1.81,1.6,.18,.05,pale,false);}
 for(const x of [-7,7])for(const z of [-32,32]){box(x,.015,z,1.8,.015,.12,pale,false);box(x,.015,z+1.4,1.8,.015,.12,pale,false);}
 // Non-colliding wall-mounted industrial fixtures.
 const lamp=mat(0xc1b7a0,.35,.15);lamp.emissive.setHex(0xe9cf9b);lamp.emissiveIntensity=.65;
 for(const x of [-41.25,41.25])for(let z=-30;z<=30;z+=15){box(x,4.2,z,.32,.35,.95,dark,false);box(x*.995,4.12,z,.14,.16,.68,lamp,false);}
 scene.background=new T.Color(0x9caeb8);scene.fog=new T.Fog(0x9caeb8,50,115);scene.add(new T.HemisphereLight(0xdce9f5,0x4d5146,2));const sun=new T.DirectionalLight(0xffe4c6,2.5);sun.position.set(-30,50,20);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-48,right:48,top:48,bottom:-48,near:1,far:130});sun.shadow.bias=-.0003;scene.add(sun);
 return {obstacles,meshes,hitMeshes,sun,decor};
}
export function blocked(x,z,r,obstacles,y=0){return obstacles.some(o=>y<o.b+o.h&&y+1.7>o.b&&Math.abs(x-o.x)<o.w/2+r&&Math.abs(z-o.z)<o.d/2+r)}
