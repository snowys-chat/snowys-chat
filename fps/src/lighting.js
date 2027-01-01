import {loadSky} from './skies.js?v=019';
import * as T from 'three';
import {renderProfile} from './render-profile.mjs?v=019';
import {setMaterialQuality} from './materials.js?v=019';
const palettes={foundry:{top:[.19,.34,.54],horizon:[.65,.73,.79],ground:[.26,.25,.22],sun:[1,.83,.64]},outpost:{top:[.23,.40,.62],horizon:[.82,.76,.62],ground:[.47,.35,.22],sun:[1,.87,.65]},metro:{top:[.18,.27,.39],horizon:[.59,.66,.71],ground:[.20,.22,.24],sun:[.91,.96,1]}};
function skyData(id,light){
 const p=palettes[id]||palettes.foundry,w=512,h=256,data=new Uint16Array(w*h*4),dir=light.position.clone().normalize();
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const theta=(y+.5)/h*Math.PI,phi=(x+.5)/w*2*Math.PI,dy=-Math.cos(theta),dx=-Math.sin(theta)*Math.cos(phi),dz=-Math.sin(theta)*Math.sin(phi);
  const amount=Math.pow(Math.abs(dy),.65),target=dy>=0?p.top:p.ground,dot=dx*dir.x+dy*dir.y+dz*dir.z;
  const glow=dy>0?Math.pow(Math.max(0,dot),48)*.28+Math.pow(Math.max(0,dot),1200)*9:0;
  // Layered periodic haze; subtle, deterministic and seam-free.
  const cloud=dy>0?Math.max(0,Math.sin(phi*5+theta*8)*Math.sin(phi*9-theta*11)+.24)*.10*(1-amount):0;
  const i=(y*w+x)*4;for(let c=0;c<3;c++)data[i+c]=T.DataUtils.toHalfFloat(p.horizon[c]*(1-amount)+target[c]*amount+glow*p.sun[c]+cloud);
  data[i+3]=T.DataUtils.toHalfFloat(1);
 }
 const t=new T.DataTexture(data,w,h,T.RGBAFormat,T.HalfFloatType);t.mapping=T.EquirectangularReflectionMapping;t.colorSpace=T.LinearSRGBColorSpace;t.magFilter=T.LinearFilter;t.minFilter=T.LinearFilter;t.needsUpdate=true;return t;
}
export function createLighting(renderer,scene,map,id){
 renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.08;
 const sun=map.sun;sun.position.set(-37,id==='foundry'?24:49,22);sun.intensity=id==='metro'?2.65:3.5;sun.color.setHex(id==='metro'?0xe1ebff:id==='foundry'?0xffc28c:0xffe4c3);sun.shadow.bias=-.00012;sun.shadow.normalBias=.045;
 // The former ambient light washed out materials. Environment reflections now provide much of the fill.
 for(const o of scene.children)if(o.isHemisphereLight)o.intensity=.65;
 let sky=null,environment=null;
 try{sky=skyData(id,sun);const pmrem=new T.PMREMGenerator(renderer);try{environment=pmrem.fromEquirectangular(sky);scene.environment=environment.texture;scene.background=sky;scene.backgroundBlurriness=0;scene.backgroundIntensity=.9;const horizon=(palettes[id]||palettes.foundry).horizon;scene.fog.color.setRGB(...horizon);}finally{pmrem.dispose();}}
 catch(e){console.warn('Image-based lighting unavailable; using direct light',e);if(sky)sky.dispose();sky=null;for(const o of scene.children)if(o.isHemisphereLight)o.intensity=1.25;}
 loadSky(renderer,scene,id,()=>{sky?.dispose();environment?.dispose();}).catch(e=>console.warn('Sky fallback',e));
 const contact=makeContactShadows(scene,map.obstacles);
 let current=null;
 return {apply(name){const p=renderProfile(name,devicePixelRatio,renderer.capabilities.maxTextureSize,renderer.capabilities.getMaxAnisotropy());
  renderer.setPixelRatio(p.pixelRatio);renderer.shadowMap.enabled=!!p.shadow;renderer.shadowMap.autoUpdate=!!p.shadow;sun.castShadow=!!p.shadow;
  if(p.shadow&&sun.shadow.mapSize.x!==p.shadow){if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null;}sun.shadow.mapSize.set(p.shadow,p.shadow);}
  renderer.shadowMap.needsUpdate=true;scene.environmentIntensity=p.environment*(id==='foundry'?.55:.85);map.decor.visible=p.decor;contact.visible=p.contact;setMaterialQuality(p);
  // Preserve distance and gameplay visibility across settings. Cosmetic-only differences.
  scene.fog.near=52;scene.fog.far=115;if(current?.shadow!==p.shadow)scene.traverse(o=>{if(o.isMesh){for(const m of Array.isArray(o.material)?o.material:[o.material])if(m)m.needsUpdate=true;}});current=p;return p;
 }};
}
function makeContactShadows(scene,obstacles){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=64;const c=canvas.getContext('2d');const grad=c.createRadialGradient(32,32,8,32,32,32);grad.addColorStop(0,'rgba(0,0,0,.35)');grad.addColorStop(.45,'rgba(0,0,0,.22)');grad.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=grad;c.fillRect(0,0,64,64);
 const texture=new T.CanvasTexture(canvas),mat=new T.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,toneMapped:false});
 const shapes=obstacles.filter(o=>o.b<.05&&o.w<20&&o.d<20);const group=new T.InstancedMesh(new T.PlaneGeometry(1,1),mat,shapes.length),dummy=new T.Object3D();dummy.rotation.x=-Math.PI/2;
 shapes.forEach((o,i)=>{dummy.position.set(o.x,.006,o.z);dummy.scale.set(o.w+2,o.d+2,1);dummy.updateMatrix();group.setMatrixAt(i,dummy.matrix);});group.instanceMatrix.needsUpdate=true;group.renderOrder=1;scene.add(group);return group;
}
