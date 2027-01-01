import {batchRigid} from './weapon-batch.mjs?v=017';
import {optic} from './optics.js?v=017';
import * as T from 'three';
import {bevelBox,detailMaterial,loft} from './visuals.js?v=017';
import {sightHeights} from './sight.mjs?v=017';
export const specs=[{name:'AR-04 / AUTO',capacity:30,reserve:120,interval:.10,damage:34,reload:1.55,recoil:.018,spread:.012,auto:true,zoom:.68},{name:'P-9 / SEMI',capacity:12,reserve:60,interval:.22,damage:42,reload:1.1,recoil:.028,spread:.008,auto:false,zoom:.76},{name:'VX-7 / SMG',capacity:32,reserve:128,interval:.072,damage:24,reload:1.35,recoil:.012,spread:.018,auto:true,zoom:.77},{name:'MR-12 / DMR',capacity:10,reserve:50,interval:.34,damage:58,reload:1.8,recoil:.04,spread:.004,auto:false,zoom:.49,sound:'heavy'}];
export function weaponModel(index=0){
 const pistol=index===1,smg=index===2,dmr=index===3,g=new T.Group();
 const metal=new T.MeshStandardMaterial({color:0x303638,metalness:.65,roughness:.45}),poly=new T.MeshStandardMaterial({color:0x292d2a,roughness:.88}),accent=new T.MeshStandardMaterial({color:0x555b58,metalness:.65,roughness:.48}),rubber=new T.MeshStandardMaterial({color:0x1b201d,roughness:.95}),glove=new T.MeshStandardMaterial({color:0x41443b,roughness:.96}),cloth=new T.MeshStandardMaterial({color:0x62644e,roughness:1});
 for(const m of [metal,accent])detailMaterial(m,"metal");for(const m of [poly,rubber,glove,cloth])detailMaterial(m,"cloth");
 const box=(x,y,z,w,h,d,m=metal,parent=g)=>{const o=new T.Mesh(bevelBox(w,h,d),m);o.position.set(x,y,z);parent.add(o);return o;};
 const tube=(x,y,z,len,r,m=metal,r2=r)=>{const o=new T.Mesh(new T.CylinderGeometry(r,r2,len,16),m);o.rotation.x=Math.PI/2;o.position.set(x,y,z);g.add(o);return o;};
 const h=sightHeights[index];let mag,bolt;let muzzle;
 if(pistol){box(0,-.012,-.19,.086,.105,.34);box(0,-.077,-.19,.081,.037,.31,poly);box(0,-.16,-.105,.065,.19,.09,poly).rotation.x=-.18;for(let i=0;i<6;i++)for(const sign of [-1,1])box(sign*.044,.008,-.08-i*.012,.003,.047,.004,accent);tube(0,0,-.37,.085,.023);muzzle=-.42;mag=box(0,-.249,-.08,.061,.028,.085,accent);bolt=box(0,.025,-.18,.083,.052,.29,metal);}
 else {const length=smg?.60:dmr?1.03:.81;box(0,-.006,-.25,.102,.115,.40);box(0,.047,-.25,.106,.033,.40,accent);box(0,-.065,-.24,.091,.036,.34,poly);box(0,-.128,-.052,.068,.17,.083,poly).rotation.x=-.24;box(0,-.01,.095,.066,.075,.29,poly);box(0,-.012,.25,.10,.13,.045,rubber);box(0,.001,-length+.24,.121,.107,smg?.20:.37,poly);for(let i=0;i<(smg?5:9);i++){const z=-length+.09+i*.029;box(0,.064,z,.095,.013,.013,accent);for(const sign of [-1,1])box(sign*.062,.012,z,.004,.026,.016,rubber);}tube(0,.005,-length,.25,.019);tube(0,.005,-length-.135,.08,.031,metal);for(let i=0;i<3;i++)tube(0,.005,-length-.109-i*.02,.006,.033,rubber);muzzle=-length-.18;mag=box(0,-.158,-.27,smg?.057:.076,dmr?.15:.22,.10,poly);mag.rotation.x=.11;bolt=box(.056,.018,-.19,.013,.032,.12,accent);box(.060,-.021,-.12,.018,.023,.035,accent);

 }
 const reticle=optic(index,h,g,box,metal,accent,rubber);
 const finish=new T.MeshStandardMaterial({color:[0x937954,0x64717b,0x41615d,0x796953][index],roughness:.52,metalness:.42});
 const pin=new T.MeshStandardMaterial({color:0x999f9f,roughness:.31,metalness:.8});
 if(!pistol){
  // Slotted upper rail, receiver shoulders and recessed fasteners.
  for(let j=0;j<15;j++)box(0,.066,-.066-j*.025,.078,.012,.014,j%4===0?accent:metal);
  box(0,.021,-.049,.112,.071,.033,finish);
  box(0,.021,-.029,.084,.041,.009,metal);
  box(0,.023,-.023,.046,.009,.005,rubber);
  for(const side of [-1,1]){
   box(side*.053,.025,-.243,.014,.061,.356,finish);
   box(side*.061,.036,-.25,.004,.014,.288,metal);
   for(const z of [-.10,-.19,-.34,-.39]){
    const fastener=tube(side*.061,.009,z,.008,.008,pin);
    fastener.rotation.y=Math.PI/2;
   }
   for(let j=0;j<6;j++)box(side*.056,-.015,-.23-j*.024,.009,.022,.011,rubber).rotation.x=.28;
   box(side*.042,.022,-.018,.021,.018,.023,accent);
   box(side*.044,.022,-.005,.012,.004,.003,pin);
  }
  const length=smg?.60:dmr?1.03:.81;
  for(let j=0;j<3;j++)tube(0,.005,-length-.058+j*.02,.013,.026,j===0?finish:accent);
  box(0,-.034,-.285,.122,.051,.13,finish);
  for(const side of [-1,1])for(let j=0;j<3;j++)box(side*(smg?.029:.038),0,-.035+j*.035,.008,smg?.174:dmr?.13:.20,.008,accent,mag);
  box(0,smg?-.11:dmr?-.075:-.11,0,smg?.068:.087,.018,.112,rubber,mag);
 }else{
  box(0,.021,-.035,.081,.058,.019,accent,bolt);
  for(let j=0;j<5;j++)box(0,.038,.149-j*.016,.068,.005,.007,rubber,bolt);
  box(0,.013,.148,.067,.035,.007,finish,bolt);
  box(0,.053,-.25,.047,.004,.102,finish);
  box(0,.059,0,.054,.108,.075,metal,mag);
 }
 // Distinct receiver markings, fasteners and grip detail; sight axis remains untouched.
 const screw=new T.CylinderGeometry(.007,.007,.005,8);for(const side of [-1,1])for(const z of (pistol?[-.12,-.24]:[-.09,-.19,-.32])){const o=new T.Mesh(screw,accent);o.rotation.z=Math.PI/2;o.position.set(side*(pistol?.044:.053),-.018,z);g.add(o);}
 for(let i=0;i<5;i++)box(0,-.12-i*.018,pistol?-.061:-.008,.055,.006,.006,rubber);
 mag.userData.homeY=mag.position.y;bolt.userData.homeZ=bolt.position.z;
 // Gloved hands, cuffs and fingers follow the viewmodel during ADS and animation.
 // Rounded palm volumes, wrapped fingers, thumbs, stitched pads and fabric cuffs.
 const hand=(x,y,z,rot)=>{const root=new T.Group();root.position.set(x,y,z);root.rotation.x=rot;g.add(root);
 const palm=new T.Mesh(loft([[-.045,.040,.057],[-.032,.054,.071],[.020,.055,.067],[.043,.041,.048]],20),glove);root.add(palm);
 const finger=(points,r)=>{const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));const o=new T.Mesh(new T.TubeGeometry(curve,9,r,8,false),rubber);root.add(o);const tip=new T.Mesh(new T.SphereGeometry(r,8,6),rubber);tip.position.copy(curve.getPoint(1));root.add(tip);};
 for(let i=0;i<4;i++){const a=-.036+i*.024;finger([[a,.019,-.037],[a,.047,-.059],[a,.056,-.087],[a,.027,-.099]],.0115);}
 finger([[.043,-.004,.018],[.066,.012,-.004],[.066,.028,-.035],[.052,.023,-.055]],.016);
 const cuff=new T.Mesh(loft([[-.11,.055,.048],[.02,.056,.051],[.075,.046,.044]],18),cloth);cuff.rotation.x=Math.PI/2;cuff.position.set(0,-.024,.145);root.add(cuff);
 const wrist=box(0,-.023,.081,.108,.085,.045,glove,root);wrist.rotation.x=.08;
 for(let i=0;i<4;i++)box(-.034+i*.023,-.018,.034,.018,.013,.046,accent,root);
 const sleeve=new T.Mesh(loft([[-.24,.076,.069],[-.18,.069,.067],[-.145,.078,.071],[-.125,.065,.062],[-.07,.065,.061],[.01,.052,.052]],20),cloth);
 sleeve.rotation.x=-Math.PI/2;sleeve.position.set(0,-.045,.16);root.add(sleeve);root.userData.sleeve=sleeve;
 for(let j=0;j<3;j++)box(0,.022,.125+j*.017,.072,.006,.009,rubber,root);
 root.userData.home=root.position.clone();root.userData.homeRotation=root.rotation.x;return root;};
 const firingHand=hand(.065,-.19,-.035,-.36),supportHand=!pistol?hand(-.065,-.095,smg?-.39:dmr?-.69:-.53,.12):hand(-.047,-.19,-.16,-.15);
 // Small receiver identification in original fictional branding, not a copied firearm asset.
 const label=document.createElement('canvas');label.width=256;label.height=64;const ctx=label.getContext('2d');ctx.clearRect(0,0,256,64);ctx.fillStyle='#c8c9ba';ctx.font='bold 30px monospace';ctx.fillText(['AR-04','P-9','VX-7','MR-12'][index],8,33);ctx.font='13px monospace';ctx.fillText('BREACH / FIELD SERIES',8,53);
 const labelMap=new T.CanvasTexture(label);labelMap.colorSpace=T.SRGBColorSpace;const labelMat=new T.MeshBasicMaterial({map:labelMap,transparent:true,depthWrite:false,opacity:.72});
 const mark=new T.Mesh(new T.PlaneGeometry(.126,.0315),labelMat);mark.rotation.y=-Math.PI/2;mark.position.set(pistol?-.046:-.064,.013,-.25);g.add(mark);
 const flash=new T.Group();flash.position.set(0,pistol?0:.005,muzzle);const flare=document.createElement('canvas');flare.width=flare.height=128;const fc=flare.getContext('2d');const gradient=fc.createRadialGradient(64,64,0,64,64,62);gradient.addColorStop(0,'rgba(255,255,255,1)');gradient.addColorStop(.16,'rgba(255,239,170,.95)');gradient.addColorStop(.4,'rgba(255,156,48,.65)');gradient.addColorStop(1,'rgba(255,80,10,0)');fc.fillStyle=gradient;fc.fillRect(0,0,128,128);const ft=new T.CanvasTexture(flare);ft.colorSpace=T.SRGBColorSpace;const fm=new T.MeshBasicMaterial({map:ft,transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,toneMapped:false});for(const rot of [0,Math.PI/2]){const o=new T.Mesh(new T.PlaneGeometry(.19,.14),fm);o.rotation.y=rot;o.position.z=-.05;flash.add(o);}const core=new T.Mesh(new T.PlaneGeometry(.11,.11),fm);core.position.z=-.095;flash.add(core);flash.visible=false;g.add(flash);for(const part of [firingHand,supportHand,mag,bolt,reticle])batchRigid(part,[part.userData.sleeve]);batchRigid(g,[mag,bolt]);return {g,firingHand,reticle,flash,mag,bolt,supportHand,sightY:h};}
