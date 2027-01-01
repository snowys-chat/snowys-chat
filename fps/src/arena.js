import * as T from 'three';
import {yardDetails} from './environment.mjs?v=014';
import {mapInfo} from './maps.mjs?v=014';
export function arena(scene,id='foundry'){
 if(id!=='foundry')return alternateArena(scene,mapInfo(id));
 const obstacles=[], meshes=[],hitMeshes=[],decor=new T.Group();scene.add(decor);const mat=(c,r=.85,m=.05)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m});
 function surface(base,kind){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');let seed=19;const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};x.fillStyle=base;x.fillRect(0,0,256,256);for(let i=0;i<20000;i++){const v=rand();x.fillStyle=v>.5?`rgba(255,255,255,${rand()*.09})`:`rgba(0,0,0,${rand()*.17})`;x.fillRect(rand()*256,rand()*256,1+rand()*3,1+rand()*2);}if(kind==='concrete'){for(let j=0;j<65;j++){x.strokeStyle='rgba(39,43,39,.12)';x.lineWidth=rand()*1.2;const a=rand()*256,b=rand()*256;x.beginPath();x.moveTo(a,b);x.lineTo(a+rand()*20,b+rand()*12);x.stroke();}}if(kind==='wood'){for(let i=0;i<256;i+=32){x.fillStyle='#392f241c';x.fillRect(0,i,256,2);for(let j=0;j<20;j++){x.fillStyle='#382b1912';x.fillRect(rand()*256,i+rand()*30,10+rand()*60,1);}}}if(kind==='metal'){for(let i=0;i<256;i+=32){x.fillStyle='#0002';x.fillRect(i,0,2,256);x.fillStyle='#fff2';x.fillRect(i+2,0,1,256);}}const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;return t;}const concrete=mat(0x777c78),steel=mat(0x465359,.65,.4),crate=mat(0x76674c),dark=mat(0x303b40),yellow=mat(0xb98b35);
 concrete.map=surface('#b0b0aa','concrete');steel.map=surface('#a4a9ac','metal');crate.map=surface('#c6b9a1','wood');concrete.bumpMap=concrete.map;concrete.bumpScale=.045;steel.bumpMap=steel.map;steel.bumpScale=.025;const floorMat=mat(0x777d79);floorMat.map=surface('#b4b4b0','concrete');floorMat.map.repeat.set(22,22);floorMat.bumpMap=floorMat.map;floorMat.bumpScale=.018;function box(x,y,z,w,h,d,material,solid=true){const o=new T.Mesh(new T.BoxGeometry(w,h,d),material);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;if(solid){scene.add(o);hitMeshes.push(o);}else{decor.add(o);o.castShadow=false;}meshes.push(o);if(solid)obstacles.push({x,z,w,d,h,b:y-h/2});return o;}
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
 // Architectural trim and utilities are cosmetic only; never change the cover layout.
 const rust=mat(0x644e3c,.9,.25),pipe=mat(0x515953,.66,.55),door=mat(0x343c3b,.75,.3),mark=mat(0x97977a,.95);
 for(const x of [-30,-16,16,30])for(const z of [-26,0,26]){for(const side of [-1,1]){box(x+side*3.26,2.1,z-.3,.13,4.14,.13,pipe,false);box(x+side*3.26,3.4,z-.3,.22,.13,.22,rust,false);}box(x,3.72,z+1.80,6.8,.12,.15,pipe,false);box(x,1.26,z-1.825,1.20,2.38,.04,door,false);for(let j=0;j<6;j++)box(x,1.92-j*.24,z-1.855,1.12,.023,.015,steel,false);box(x+.45,1.15,z-1.88,.12,.09,.06,mark,false);}
 for(const x of [-41.12,41.12]){box(x,5.2,0,.18,.18,79,pipe,false);box(x,5.48,0,.10,.10,79,rust,false);for(let z=-36;z<=36;z+=6)box(x,5.2,z,.32,.28,.14,dark,false);}
 for(const x of [-13,13])for(const z of [-36,36]){for(let j=0;j<3;j++)box(x,.31+j*.31,z+1.015,2.53,.035,.035,dark,false);for(const sign of [-1,1])box(x+sign*1.15,.65,z+1.03,.10,1.22,.045,mark,false);}
 // Distant rooflines above the perimeter give the yard an industrial skyline.
 for(const x of [-34,-12,16,36]){box(x,5.0,-48,12,10,7,steel,false);box(x,10.1,-48,12.5,.2,7.5,dark,false);}
 // Industrial facade detailing: non-solid and outside the playable lanes.
 for(const x of [-34,-12,16,36]){for(let j=-4;j<=4;j+=2){box(x+j,7.1,-44.45,1.4,1.8,.06,glass,false);box(x+j,7.1,-44.40,.06,1.8,.04,dark,false);}box(x,8.3,-44.40,11.8,.13,.08,dark,false);}
 for(const x of [-41.0,41.0])for(let z=-30;z<=30;z+=15){for(let j=0;j<5;j++)box(x,1.5+j*.12,z,.08,.05,.62,steel,false);}
 // Additional industrial facade and skyline, no gameplay collision changes.
 const palette={trim:dark,vent:steel,sign:yellow,building:concrete,window:glass,stack:rust};
 for(const a of yardDetails())box(a.x,a.y,a.z,a.w,a.h,a.d,palette[a.kind],false);
 // Unique painted sector identifiers, shared atlas texture, flush against existing walls.
 const atlas=document.createElement('canvas');atlas.width=512;atlas.height=512;const ctx=atlas.getContext('2d');ctx.fillStyle='#d6d3bd';ctx.fillRect(0,0,512,512);ctx.fillStyle='#303832';ctx.fillRect(12,12,488,488);ctx.fillStyle='#d6d3bd';ctx.font='bold 94px sans-serif';ctx.textAlign='center';ctx.fillText('SECTOR',256,145);ctx.font='bold 220px sans-serif';ctx.fillText('04',256,373);ctx.fillStyle='#ba924a';ctx.fillRect(32,421,448,36);
 const signTex=new T.CanvasTexture(atlas);signTex.colorSpace=T.SRGBColorSpace;const signMat=new T.MeshStandardMaterial({map:signTex,roughness:.85});
 for(const x of [-30,30])for(const z of [-26,26]){const sign=new T.Mesh(new T.PlaneGeometry(.78,.78),signMat);sign.position.set(x+2.1,2.4,z+1.81);decor.add(sign);}
 // Batch decorative boxes by material; all use the same unit-box topology.
 const batches=new Map();for(const o of [...decor.children]){if(!o.isMesh||o.geometry.type!=='BoxGeometry')continue;let b=batches.get(o.material);if(!b)batches.set(o.material,b=[]);b.push(o);}
 for(const [material,objects] of batches){if(objects.length<2)continue;const instance=new T.InstancedMesh(new T.BoxGeometry(1,1,1),material,objects.length);const dummy=new T.Object3D();objects.forEach((o,i)=>{dummy.position.copy(o.position);dummy.rotation.copy(o.rotation);const q=o.geometry.parameters;dummy.scale.set(q.width,q.height,q.depth);dummy.updateMatrix();instance.setMatrixAt(i,dummy.matrix);decor.remove(o);o.geometry.dispose();});instance.instanceMatrix.needsUpdate=true;instance.receiveShadow=true;instance.computeBoundingSphere();decor.add(instance);}
 scene.background=new T.Color(0xa5b5c1);scene.fog=new T.Fog(0xa5b5c1,52,115);scene.add(new T.HemisphereLight(0xdce9f5,0x777568,1.35));const sun=new T.DirectionalLight(0xffe9d3,3.0);sun.position.set(-30,50,20);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-48,right:48,top:48,bottom:-48,near:1,far:130});sun.shadow.bias=-.00025;sun.shadow.normalBias=.025;scene.add(sun);
 return {obstacles,meshes,hitMeshes,sun,decor};
}
export function blocked(x,z,r,obstacles,y=0){return obstacles.some(o=>y<o.b+o.h&&y+1.7>o.b&&Math.abs(x-o.x)<o.w/2+r&&Math.abs(z-o.z)<o.d/2+r)}

function alternateArena(scene,info){
 const obstacles=[],meshes=[],hitMeshes=[],decor=new T.Group();scene.add(decor);
 const mat=c=>new T.MeshStandardMaterial({color:c,roughness:.88});
 const wall=mat(info.wall),metal=mat(info.metal),ground=mat(info.ground),trim=mat(0x393e40),glass=mat(0x354b59),mark=mat(0xc8b78f);
 const canvas=document.createElement('canvas');canvas.width=canvas.height=128;const ctx=canvas.getContext('2d');ctx.fillStyle='#b4b4b4';ctx.fillRect(0,0,128,128);let seed=42;for(let i=0;i<8000;i++){seed=(seed*1664525+1013904223)>>>0;const a=seed/4294967296;ctx.fillStyle=a>.5?'#ffffff16':'#00000019';ctx.fillRect(i%128,Math.floor(a*128),2,2);}const tex=new T.CanvasTexture(canvas);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.colorSpace=T.SRGBColorSpace;const floorTex=tex.clone();floorTex.repeat.set(32,32);floorTex.needsUpdate=true;ground.map=floorTex;ground.bumpMap=floorTex;ground.bumpScale=.025;wall.map=tex;wall.bumpMap=tex;wall.bumpScale=.035;
 function box(x,y,z,w,h,d,m,solid=false){const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.receiveShadow=true;o.castShadow=solid;(solid?scene:decor).add(o);if(solid){obstacles.push({x,z,w,h,d,b:y-h/2});hitMeshes.push(o);meshes.push(o);}return o;}
 const floor=new T.Mesh(new T.PlaneGeometry(100,100),ground);floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;scene.add(floor);meshes.push(floor);hitMeshes.push(floor);
 for(const x of [-42,42])box(x,3,0,1,6,85,wall,true);for(const z of [-42,42])box(0,3,z,85,6,1,wall,true);
 for(const o of info.cover){const {x,z,w,d,h}=o;box(x,h/2,z,w,h,d,o.kind==='crate'?metal:wall,true);box(x,h+.035,z,w+.08,.07,d+.08,trim);if(h>3){for(const side of [-1,1]){box(x,h*.28,z+side*(d/2+.015),1.4,h*.52,.03,metal);for(let j=-w/2+1;j<w/2-.7;j+=2){box(x+j,h*.72,z+side*(d/2+.02),.9,.8,.035,glass);if(h>6)box(x+j,h*.45,z+side*(d/2+.02),.9,.8,.035,glass);}}}else{for(const side of [-1,1])box(x+side*w*.36,h/2,z+d/2+.015,.08,h,.03,trim);}}
 for(let i=-36;i<=36;i+=6){box(0,.012,i,.13,.01,2,mark);if(info.name==='Metro Lockdown'){box(i,.012,0,2,.01,.13,mark);box(-4,.012,i,.1,.01,4,mark);box(4,.012,i,.1,.01,4,mark);}}
 for(const x of [-34,-12,12,34]){const h=info.name==='Metro Lockdown'?15:5;box(x,h/2,-49,13,h,8,wall);box(x,h+.1,-49,13.3,.2,8.3,trim);for(let i=-4;i<=4;i+=2)box(x+i,h*.7,-44.95,1,1,.05,glass);}
 scene.background=new T.Color(info.sky);scene.fog=new T.Fog(info.sky,52,115);const hemi=new T.HemisphereLight(0xe5ebf5,info.ground,1.35);scene.add(hemi);const sun=new T.DirectionalLight(0xffe9d3,3);sun.position.set(-30,50,20);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-48,right:48,top:48,bottom:-48,near:1,far:130});sun.shadow.bias=-.00025;sun.shadow.normalBias=.025;scene.add(sun);return {obstacles,meshes,hitMeshes,sun,decor};
}
