import {handling} from './handling.mjs?v=017';
import {district} from './district.js?v=017';
import {createLighting} from './lighting.js?v=017';
import {createCombatEffects} from './combat-effects.js?v=017';
import {botProfile,botBrain,perceive,tactic,fireDecision} from './bot-ai.mjs?v=017';
import {maps,mapInfo} from './maps.mjs?v=017';
import {gaitState,advanceGait} from './animation.mjs?v=017';
import {bevelBox,detailMaterial} from './visuals.js?v=017';
import {gunState,advanceGun,shotImpulse,shotCone,sampleCone,reloadPose,transferAmmo} from './gunplay.mjs?v=017';
import {sound,setVolume} from './audio.js?v=017';
import {adsPose} from './sight.mjs?v=017';
import {movementState,stepMovement,integratePosition,clearMovementInput} from './movement.mjs?v=017';
import * as T from 'three';
import {arena,blocked} from './arena.js?v=017';
import {makeNavigation} from './navigation.js?v=017';
import {specs,weaponModel} from './weapons.js?v=017';
const $=id=>document.getElementById(id);const scene=new T.Scene(),camera=new T.PerspectiveCamera(78,innerWidth/innerHeight,.04,150);const renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.0;$('game').append(renderer.domElement);camera.rotation.order="YXZ";scene.add(camera);const mapId=Object.hasOwn(maps,new URLSearchParams(location.search).get("map"))?new URLSearchParams(location.search).get("map"):"foundry";const selectedMap=mapInfo(mapId);$("mapSelect").value=mapId;$("mapDescription").textContent=selectedMap.name+" · "+selectedMap.description;$("mapSelect").onchange=()=>{const url=new URL(location.href);url.searchParams.set("map",$("mapSelect").value);location.assign(url);};const map=arena(scene,mapId);district(map,mapId);const lighting=createLighting(renderer,scene,map,mapId);const effects=createCombatEffects(scene);const nav=makeNavigation(map.obstacles);const models=specs.map((s,i)=>weaponModel(i));models.forEach(m=>{camera.add(m.g);m.g.traverse(o=>o.layers.set(1));});const weaponLight=new T.HemisphereLight(0xe7efff,0x59616b,1.1);weaponLight.layers.set(1);scene.add(weaponLight);const weaponKey=new T.DirectionalLight(0xffe5cb,2.0);weaponKey.position.set(2,4,1);weaponKey.layers.set(1);camera.add(weaponKey);function render(){camera.layers.set(0);renderer.autoClear=true;renderer.render(scene,camera);const updateShadows=renderer.shadowMap.autoUpdate;renderer.shadowMap.autoUpdate=false;renderer.autoClear=false;renderer.clearDepth();camera.layers.set(1);const oldFov=camera.fov;camera.fov=72;camera.updateProjectionMatrix();const bg=scene.background;scene.background=null;renderer.render(scene,camera);scene.background=bg;camera.fov=oldFov;camera.updateProjectionMatrix();camera.layers.set(0);renderer.autoClear=true;renderer.shadowMap.autoUpdate=updateShadows;}const keys=new Set();let movement=movementState(),slidePressed=false,jumpPressed=false,physicsDebt=0;let active=false,started=false,finished=false,yaw=0,pitch=0,health=100,kills=0,time=300,slot=0,ammo=[],reserve=[],cool=0,reload=0,fire=false,ads=false,vy=0,slide=0,recoil=0,hit=0,damage=0,feedTime=0;const pos=new T.Vector3(0,0,36),vel=new T.Vector3(),ray=new T.Raycaster(),clock=new T.Clock(),bots=[],tracers=[];let mode="combat", difficulty=1, deaths=0, best=0, roundLength=300, eye=1.68, elapsed=0, flashTime=0, streak=0, shots=0, hits=0, fps=0, fpsTime=0, frames=0, uiTime=0, healDelay=0, mouseScale=1, baseFov=78, swap=0, foot=0;   let gun=gunState(),reloadStage=0,emptyLatch=false; const clamp=T.MathUtils.clamp; 
const botMat=new T.MeshStandardMaterial({color:0x676956,roughness:.9}),armor=new T.MeshStandardMaterial({color:0x343b35}),headMat=new T.MeshStandardMaterial({color:0x9b927c});
// Shared low-poly geometry keeps the additional soldier detail inexpensive.
const soldierGeometries={box:bevelBox(1,1,1),round:new T.SphereGeometry(1,10,8),cylinder:new T.CylinderGeometry(1,1,1,8)};
const bootMat=new T.MeshStandardMaterial({color:0x252925,roughness:.95}),fabric=new T.MeshStandardMaterial({color:0x7a7964,roughness:1}),visor=new T.MeshStandardMaterial({color:0x242f31,metalness:.2,roughness:.35});
for(const m of [botMat,armor,fabric,bootMat])detailMaterial(m,"cloth");
function makeBot(i){const g=new T.Group();function part(w,h,d,x,y,z,m,head=false,parent=g,shape='box'){const o=new T.Mesh(soldierGeometries[shape],m);o.scale.set(w,h,d);o.position.set(x,y,z);o.userData.head=head;o.castShadow=true;parent.add(o);return o;}
 const chest=part(.23,.33,.15,0,1.18,0,botMat,false,g,'round');part(.44,.48,.33,0,1.20,-.014,armor);part(.35,.11,.30,0,.90,0,bootMat);part(.135,.15,.125,0,1.60,0,headMat,true,g,'round');part(.178,.145,.167,0,1.71,0,botMat,true,g,'round');part(.27,.065,.05,0,1.64,-.125,visor,true);part(.16,.10,.04,0,1.54,-.12,bootMat,true);part(.30,.37,.15,0,1.18,.20,botMat);for(let j=-1;j<=1;j++){part(.11,.18,.085,j*.13,1.13,-.21,fabric);part(.11,.026,.09,j*.13,1.20,-.215,bootMat);}part(.23,.07,.018,0,1.37,-.184,fabric);
 const leg=sign=>{const q=new T.Group();q.position.set(sign*.12,.86,0);g.add(q);part(.19,.39,.21,0,-.18,0,botMat,false,q);part(.10,.20,.075,sign*.09,-.17,0,fabric,false,q);const knee=new T.Group();knee.position.y=-.37;q.add(knee);part(.16,.36,.17,0,-.17,0,fabric,false,knee);part(.17,.13,.08,0,0,-.10,armor,false,knee);const ankle=new T.Group();ankle.position.y=-.36;knee.add(ankle);part(.18,.13,.29,0,-.06,-.055,bootMat,false,ankle);part(.185,.035,.30,0,-.105,-.055,bootMat,false,ankle);q.userData.knee=knee;q.userData.ankle=ankle;return q;};const l=leg(-1),r=leg(1);
 for(const sign of [-1,1]){part(.10,.10,.11,sign*.255,1.40,0,botMat,false,g,'round');part(.16,.29,.17,sign*.29,1.22,-.045,fabric).rotation.x=-.35;part(.145,.15,.32,sign*.22,1.10,-.22,botMat).rotation.y=sign*.30;part(.09,.09,.12,sign*.12,1.12,-.38,bootMat);}
 part(.09,.11,.47,.10,1.18,-.43,bootMat);part(.075,.085,.17,.10,1.18,-.74,armor);part(.06,.18,.08,.10,1.07,-.44,bootMat);part(.04,.035,.045,.10,1.25,-.35,armor);
 const upper=new T.Group();upper.position.y=.86;g.add(upper);for(const child of [...g.children]){if(child===upper||child===l||child===r)continue;g.remove(child);child.position.y-=.86;upper.add(child);}part(.24,.045,.055,0,.51,-.205,bootMat,false,upper);part(.045,.18,.045,-.19,.37,-.18,bootMat,false,upper);part(.045,.18,.045,.19,.37,-.18,bootMat,false,upper);part(.12,.10,.08,.18,.18,.15,fabric,false,upper);part(.045,.20,.04,.15,.53,.11,bootMat,false,upper);
 // Decorative-only equipment and trim. These meshes cannot receive hits.
 const detail=(parent,shape,scale,pos,mat)=>{const mesh=new T.Mesh(soldierGeometries[shape],mat);mesh.scale.set(...scale);mesh.position.set(...pos);mesh.raycast=()=>{};mesh.castShadow=true;parent.add(mesh);return mesh;};
 const patchMat=bootMat;
 for(const sign of [-1,1]){detail(upper,'box',[.08,.20,.035],[sign*.19,.36,-.213],fabric);detail(upper,'box',[.064,.055,.027],[sign*.19,.43,-.232],patchMat);detail(upper,'round',[.055,.07,.035],[sign*.155,.80,-.105],visor);}
 detail(upper,'box',[.16,.028,.021],[0,.48,-.222],fabric);detail(upper,'box',[.22,.025,.025],[0,.145,-.174],patchMat);
 for(const leg of [l,r]){detail(leg,'box',[.11,.20,.012],[0,-.17,-.109],fabric);detail(leg.userData.ankle,'box',[.16,.028,.024],[0,-.036,-.20],fabric);}
 scene.add(g);const b={g,l,r,upper,gait:gaitState(),hp:100,cool:1+i*.2,respawn:0,phase:i*1.7,path:[],think:0,visible:false,pathTime:0};g.traverse(o=>{if(o.isMesh)o.userData.bot=b});bots.push(b);spawn(b);}
function spawn(b){const spots=selectedMap.spawns;const available=spots.filter(([x,z])=>!blocked(x,z,.45,map.obstacles)&&Math.hypot(x-pos.x,z-pos.z)>12&&!bots.some(o=>o!==b&&o.hp>0&&Math.hypot(x-o.g.position.x,z-o.g.position.z)<2));const choices=available.length?available:spots.filter(([x,z])=>!blocked(x,z,.45,map.obstacles));const s=choices[Math.floor(Math.random()*choices.length)];b.g.position.set(s[0],0,s[1]);b.gait=gaitState();b.upper.rotation.set(0,0,0);b.upper.position.z=0;for(const leg of [b.l,b.r]){leg.rotation.x=0;leg.userData.knee.rotation.x=0;leg.userData.ankle.rotation.x=0;}b.hp=100;b.g.visible=true;b.cool=1+Math.random();b.respawn=0;b.path=[];b.pathTime=0;b.think=Math.random()*.25;b.visible=false;b.brain=botBrain();b.patrol=null;}
for(let i=0;i<7;i++)makeBot(i);
function ui(){ $('boardScore').textContent=kills;$('boardDeaths').textContent=deaths;$('boardBest').textContent=Math.max(best,kills);$('modeLabel').textContent=mode==='range'?'SHOOTING RANGE':mode==='survival'?'SURVIVAL':'COMBAT TRAINING';$('boardAccuracy').textContent=shots?Math.round(hits/shots*100)+'%':'0%';$('health').textContent=Math.ceil(health);$('hpbar').style.width=health+'%';$('score').textContent=kills+' ELIMINATIONS';$('stats').textContent=`${shots?Math.round(hits/shots*100):0}% ACCURACY  /  ${fps} FPS  /  ${vel.length().toFixed(1)} M/S`; $('streak').textContent=streak>=3?`${streak} KILL STREAK`:'';$('weapon').textContent=specs[slot].name;$('ammo').innerHTML=ammo[slot]+' <em>/ '+reserve[slot]+'</em>';$('status').textContent=reload>0?'RELOADING…':ammo[slot]===0?'PRESS R TO RELOAD':'';$('clock').textContent=String(Math.floor(time/60)).padStart(2,'0')+':'+String(Math.floor(time%60)).padStart(2,'0');}
function reset(){effects.clear();for(const t of tracers){scene.remove(t.line);tracePool.push(t.line);}tracers.length=0;health=100;kills=0;deaths=0;mode=$('mode').value;difficulty=Number($('difficulty').value)||1;roundLength=Number($('duration').value)||300;time=roundLength;slot=Number($('loadout').value)||0;ammo=specs.map(s=>s.capacity);reserve=specs.map(s=>s.reserve);pos.set(selectedMap.player[0],0,selectedMap.player[1]);vel.set(0,0,0);movement=movementState();slidePressed=jumpPressed=false;physicsDebt=0;vy=0;eye=1.68;yaw=0;pitch=0;cool=reload=slide=recoil=hit=damage=0;gun=gunState();reloadStage=0;emptyLatch=false;bots.forEach(spawn);finished=false;started=true;elapsed=flashTime=streak=shots=hits=healDelay=swap=foot=feedTime=0;fire=ads=false;adsBlend=0;inspect=0;keys.clear();$('feed').textContent='';$('damage').style.opacity=0;$('hit').style.opacity=0;camera.position.set(selectedMap.player[0],1.68,selectedMap.player[1]);camera.rotation.set(0,0,0,"YXZ");camera.updateMatrixWorld(true);models.forEach((m,i)=>{m.g.visible=i===slot;m.flash.visible=false;});ui();}
function quality(){const profile=lighting.apply($('quality').value);effects.configure(profile);}
function end(reason){if(finished)return;best=Math.max(best,kills);try{localStorage.setItem('breach-best',String(best));}catch{}finished=true;active=false;fire=ads=false;if(document.pointerLockElement)document.exitPointerLock();$('menu').hidden=false;$('hud').hidden=true;document.querySelector('.eyebrow').textContent=reason+' / '+kills+' ELIMINATIONS';$('play').textContent='PLAY AGAIN';}
let adsBlend=0;
let mouseReadyAt=0, pendingX=0,pendingY=0, lastMouse=0, inspect=0;
function clearInput(){slidePressed=jumpPressed=false;physicsDebt=0;clearMovementInput(movement);pendingX=pendingY=0;lastMouse=0;keys.clear();fire=ads=false;}
async function captureMouse(){
 const canvas=renderer.domElement;
 if ($('rawInput').checked) {try {await canvas.requestPointerLock({unadjustedMovement:true});return;}catch(e){if(e?.name!=='NotSupportedError'&&!(e instanceof TypeError))throw e;}}
 await canvas.requestPointerLock();
}
// Anchor each sleeve below the camera while wrists follow the weapon and magazine.
const elbow=new T.Vector3(),down=new T.Vector3(0,-1,0),inverse=new T.Matrix4();
function fitSleeve(model,wrist,x){
 const sleeve=wrist.userData.sleeve;
 wrist.updateMatrix();
 inverse.multiplyMatrices(model.g.matrix,wrist.matrix).invert();
 elbow.set(x,-.59,-.15).applyMatrix4(inverse).sub(sleeve.position);
 sleeve.scale.y=elbow.length()/.24;
 sleeve.quaternion.setFromUnitVectors(down,elbow.normalize());
}
function selectWeapon(next){if(!Number.isInteger(next)||next<0||next>=specs.length)return; if(next===slot)return;slot=next;$('loadout').value=String(slot);reload=0;gun=gunState();recoil=0;reloadStage=0;emptyLatch=false;cool=.22;swap=.22;fire=false;flashTime=inspect=0;models.forEach((m,i)=>{m.g.visible=i===slot;m.flash.visible=false;});ui();}
function applyMouse(){const scale=.0016*mouseScale*(1-adsBlend*(1-specs[slot].zoom));yaw=T.MathUtils.euclideanModulo(yaw-pendingX*scale+Math.PI,2*Math.PI)-Math.PI;pitch=clamp(pitch-pendingY*scale,-1.52,1.52);pendingX=pendingY=0;camera.rotation.set(pitch,yaw,0,'YXZ');}
$('play').disabled=false;$('play').textContent='DEPLOY';$('play').onclick=()=>{if(!started||finished)reset();else selectWeapon(Number($('loadout').value));quality();try{const p=captureMouse();if(p?.catch)p.catch(()=>{$('error').textContent='Click Deploy again to allow mouse capture.';});}catch{$('error').textContent='Mouse capture unavailable.';}};$('quality').onchange=quality;$('restart').onclick=()=>{reset();$('play').click();};
document.addEventListener('pointerlockchange',()=>{active=document.pointerLockElement===renderer.domElement&&!finished;$('board').hidden=true;$('restart').hidden=!started||finished;$('menu').hidden=active;$('hud').hidden=!active;clearInput();if(!active){if(!finished)$('play').textContent=started?'RESUME':'DEPLOY';}else {mouseReadyAt=performance.now()+180;$('error').textContent='';}});
document.addEventListener('mousemove',e=>{
 if(!active||document.pointerLockElement!==renderer.domElement||performance.now()<mouseReadyAt)return;
 const now=performance.now(),dx=e.movementX,dy=e.movementY;
 if(!Number.isFinite(dx)||!Number.isFinite(dy)||Math.abs(dx)>180||Math.abs(dy)>180)return;
 lastMouse=now;
 pendingX+=dx;pendingY+=dy;
});
document.addEventListener('keydown',e=>{if(!active)return;keys.add(e.code);if(e.code==='Space'&&!e.repeat)jumpPressed=true;if(['Space','Tab','ArrowUp','ArrowDown','ControlLeft','ControlRight'].includes(e.code))e.preventDefault();if(e.code==='KeyR'&&!e.repeat)beginReload();if(/^(Digit|Numpad)[1-4]$/.test(e.code)&&!e.repeat)selectWeapon(Number(e.code.slice(-1))-1);if(e.code==='KeyQ'&&!e.repeat)selectWeapon((slot+1)%specs.length);if(e.code==='KeyF'&&!e.repeat&&!reload)inspect=1.3;if(e.code==='Tab')$('board').hidden=false;if(['KeyC','ControlLeft','ControlRight'].includes(e.code)&&!e.repeat)slidePressed=true;});
document.addEventListener('wheel',e=>{if(!active||!e.deltaY)return;e.preventDefault();if(performance.now()-wheelAt<180)return;wheelAt=performance.now();selectWeapon((slot+(e.deltaY>0?1:specs.length-1))%specs.length);},{passive:false});let wheelAt=0;
document.addEventListener('keyup',e=>{keys.delete(e.code);if(e.code==='Tab')$('board').hidden=true;});document.addEventListener('mousedown',e=>{if(!active)return;if(e.button===0){applyMouse();inspect=0;fire=true;shoot();}if(e.button===2){ads=true;inspect=0;};});document.addEventListener('mouseup',e=>{if(e.button===0){fire=false;emptyLatch=false;}if(e.button===2)ads=false;});document.addEventListener('contextmenu',e=>e.preventDefault());window.addEventListener('blur',()=>{clearInput();$('board').hidden=true;if(active)document.exitPointerLock();});window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
function addFeed(text){const item=document.createElement('div');item.textContent=text;$('feed').prepend(item);while($('feed').children.length>4)$('feed').lastChild.remove();}
function beginReload(){if(!reload&&ammo[slot]<specs[slot].capacity&&reserve[slot]>0){reload=specs[slot].reload;reloadStage=0;inspect=0;sound('reload');ui();}}
const tracePool=[];function trace(a,b,color=0xffdca3){const line=tracePool.pop()||new T.Line(new T.BufferGeometry().setAttribute("position",new T.BufferAttribute(new Float32Array(6),3)),new T.LineBasicMaterial({transparent:true,opacity:.8}));const attr=line.geometry.attributes.position;attr.setXYZ(0,a.x,a.y,a.z);attr.setXYZ(1,b.x,b.y,b.z);attr.needsUpdate=true;line.frustumCulled=false;line.material.color.setHex(color);scene.add(line);tracers.push({line,t:.055});}
function shoot(){if(!active||cool>0||reload>0||swap>0)return;inspect=0;if(ammo[slot]<=0){if(!emptyLatch){sound('empty');emptyLatch=true;}beginReload();return;}const s=specs[slot];ammo[slot]--;shots++;cool=s.interval;flashTime=.035;const spread=shotCone(gun,slot,adsBlend,vel.length(),pos.y>.001);const impulse=shotImpulse(gun,slot,adsBlend);recoil=gun.kick;camera.updateMatrixWorld(true);scene.updateMatrixWorld(true);sound(['ar','pistol','smg','dmr'][slot]);models[slot].flash.visible=true;const [sx,sy]=sampleCone(spread,Math.random(),Math.random());ray.setFromCamera(new T.Vector2(sx,sy),camera);const targets=map.hitMeshes.concat(bots.filter(b=>b.hp>0).map(b=>b.g));const result=ray.intersectObjects(targets,true)[0];const end=result?result.point:ray.ray.at(100,new T.Vector3());const origin=models[slot].flash.getWorldPosition(new T.Vector3());trace(origin,end);if(result?.object.userData.bot){const b=result.object.userData.bot;const head=result.object.userData.head;hits++;b.hp-=s.damage*(head?2:1);hit=.16;$('hit').style.color=head?'#ffd36b':'white';sound(head?'head':'hit');if(b.hp<=0){b.g.visible=false;b.respawn=2.5;kills++;streak++;addFeed(head?'HEADSHOT • +150':'TARGET DOWN • +100');feedTime=2;sound('kill');}}else if(result)effects.impact(result);pitch=clamp(pitch+impulse.pitch,-1.52,1.52);yaw=T.MathUtils.euclideanModulo(yaw+impulse.yaw+Math.PI,2*Math.PI)-Math.PI;camera.rotation.set(pitch,yaw,0,'YXZ');ui();}
function move(dt){const crouch=keys.has('KeyC')||keys.has('ControlLeft')||keys.has('ControlRight');const sprint=(keys.has('ShiftLeft')||keys.has('ShiftRight'))&&!ads&&!crouch;let x=Number(keys.has('KeyD'))-Number(keys.has('KeyA')),z=Number(keys.has('KeyS'))-Number(keys.has('KeyW'));const wx=x*Math.cos(yaw)+z*Math.sin(yaw),wz=z*Math.cos(yaw)-x*Math.sin(yaw);const h=1/120;physicsDebt=Math.min(physicsDebt+dt,.1);while(physicsDebt>=h-1e-9){physicsDebt=Math.max(0,physicsDebt-h);const grounded=pos.y<=.001;stepMovement(movement,{x:wx,z:wz,crouch,sprint,ads,jump:keys.has('Space'),jumpPressed,slidePressed,autoHop:$('autoHop').checked},grounded,h);slidePressed=jumpPressed=false;integratePosition(movement,pos,h,(x,z,y)=>blocked(x,z,.35,map.obstacles,y));}vel.set(movement.vx,0,movement.vz);slide=movement.slide;vy=movement.vy;const grounded=pos.y<=.001;eye=T.MathUtils.lerp(eye,slide>0?.88:crouch?1.12:1.68,1-Math.exp(-dt*14));const bob=grounded&&slide<=0&&$('bob').checked?Math.sin(elapsed*10)*Math.min(vel.length()*.002,.017):0;camera.position.set(pos.x,pos.y+eye+bob,pos.z);camera.rotation.set(pitch,yaw,0,'YXZ');const aiming=ads&&reload<=0&&swap<=0&&inspect<=0;adsBlend=T.MathUtils.lerp(adsBlend,aiming?1:0,1-Math.exp(-dt*20));if(Math.abs(adsBlend-(aiming?1:0))<.002)adsBlend=aiming?1:0;const fov=aiming?baseFov*specs[slot].zoom:baseFov+($('speedFov').checked?Math.min(8,Math.max(0,vel.length()-6)*.8):0);camera.fov=T.MathUtils.lerp(camera.fov,fov,1-Math.exp(-dt*15));camera.updateProjectionMatrix();advanceGun(gun,dt,slot);recoil=gun.kick;
models.forEach((m,i)=>{
 m.g.visible=i===slot;
 if(i!==slot){m.flash.visible=false;return;}
 const pose=adsPose(i,adsBlend,recoil),hip=1-adsBlend;
 const progress=reload>0?1-reload/specs[i].reload:0;
 const rp=reloadPose(progress),hands=handling(progress,i);
 const check=inspect>0?Math.sin(Math.PI*inspect/1.3):0;
 const run=sprint&&!ads&&!reload&&!inspect?hip:0;
 const sway=Math.sin(elapsed*2.2)*.005;
 m.g.position.set(pose.x+(sway+gun.side)*hip-hands.turn*.095-check*.08,
  pose.y+hands.turn*.085-swap*1.5+bob*.7*hip+check*.11,pose.z-hands.turn*.055-check*.17);
 m.g.rotation.set(pose.rotationX+hands.turn*.19-run*.18+check*.13,
  check*.83+run*.22-hands.turn*.15,-hands.turn*hands.angle-check*.33);
 m.reticle.visible=adsBlend>.86&&!reload&&!inspect;
 m.mag.position.y=m.mag.userData.homeY-hands.pull*hands.travel;
 m.mag.position.x=-hands.pull*.06;m.mag.rotation.z=hands.pull*.19;
 m.bolt.position.z=m.bolt.userData.homeZ+recoil*.6+rp.bolt*.07;
 const hand=m.supportHand;
 hand.position.copy(hand.userData.home);
 if(hands.grip){
  hand.position.x+=(m.mag.position.x-.052-hand.position.x)*hands.grip;
  hand.position.y+=(m.mag.position.y-.02-hand.position.y)*hands.grip;
  hand.position.z+=(m.mag.position.z+.035-hand.position.z)*hands.grip;
 }
 hand.rotation.x=hand.userData.homeRotation+hands.grip*.35;
 m.g.updateMatrix();
 fitSleeve(m,m.supportHand,-.21);
 fitSleeve(m,m.firingHand,.42);
 m.flash.visible=flashTime>0;
});
$('movementLabel').textContent=slide>0?'SLIDING':!grounded?'AIR STRAFE · '+movement.hops+' HOPS':crouch?'CROUCHED':sprint?'SPRINTING':'';$('cross').style.opacity=String(1-adsBlend);$('cross').style.setProperty('--gap',`${9+Math.min(9,vel.length())+gun.bloom*600}px`);if(grounded&&vel.length()>1.5){foot-=dt;if(foot<=0){sound('step');foot=sprint?.28:.42;}}else foot=0;}
function respawnPlayer(){deaths++;streak=0;health=100;healDelay=2;damage=0;pos.set(selectedMap.player[0],0,selectedMap.player[1]);vel.set(0,0,0);movement=movementState();slidePressed=jumpPressed=false;physicsDebt=0;vy=slide=0;ammo=specs.map(s=>s.capacity);reserve=specs.map(s=>s.reserve);reload=0;gun=gunState();recoil=0;reloadStage=0;emptyLatch=false;cool=.35;fire=ads=false;adsBlend=0;camera.position.set(pos.x,1.68,pos.z);bots.forEach(spawn);addFeed('REDEPLOYED');feedTime=2;}
function botTick(dt){const profile=botProfile(difficulty);for(const b of bots){
 if(b.hp<=0){b.respawn-=dt;if(b.respawn<=0)spawn(b);continue;}
 const p=b.g.position,dx=pos.x-p.x,dz=pos.z-p.z,dist=Math.hypot(dx,dz);b.think-=dt;b.pathTime-=dt;
 const origin=new T.Vector3(p.x,1.4,p.z),target=camera.position.clone();
 function canSee(){if(dist>profile.range)return false;const direction=target.clone().sub(origin),range=direction.length();if(range<.01)return true;ray.set(origin,direction.normalize());const wall=ray.intersectObjects(map.hitMeshes,false)[0];return !wall||wall.distance>=range;}
 if(b.think<=0){b.think=.10+Math.random()*.09;b.visible=canSee();if(b.visible){b.path=[];b.pathTime=0;}}
 perceive(b.brain,dt,b.visible,pos.x,pos.z);
 let angle=Math.atan2(dz,dx);const choice=tactic(b.brain,dt,b.visible,dist,angle,b.hp,profile,Math.random());angle=choice.angle;let speed=choice.speed;
 if(!b.visible){if(!b.patrol||Math.hypot(p.x-b.patrol[0],p.z-b.patrol[1])<2)b.patrol=selectedMap.spawns[Math.floor(Math.random()*selectedMap.spawns.length)];const goal=b.brain.last||b.patrol;
 if(b.pathTime<=0){b.path=nav.path(p.x,p.z,...goal);b.pathTime=.65+Math.random()*.25;}
 while(b.path.length&&Math.hypot(p.x-b.path[0][0],p.z-b.path[0][1])<.8)b.path.shift();
 const waypoint=b.path[0]||goal;angle=Math.atan2(waypoint[1]-p.z,waypoint[0]-p.x);if(Math.hypot(p.x-goal[0],p.z-goal[1])<1)speed=0;}
 const step=speed*dt;let moved=false;
 for(const a of [angle,angle+.55,angle-.55,angle+1.2,angle-1.2]){const nx=p.x+Math.cos(a)*step,nz=p.z+Math.sin(a)*step;if(!blocked(nx,nz,.35,map.obstacles)&&Math.hypot(nx-pos.x,nz-pos.z)>1.5&&!bots.some(o=>o!==b&&o.hp>0&&Math.hypot(nx-o.g.position.x,nz-o.g.position.z)<.8)){p.x=nx;p.z=nz;moved=step>0;break;}}
 if(!moved&&step>0)b.pathTime=Math.min(b.pathTime,.12);
 const heading=b.visible?Math.atan2(-dx,-dz):Math.atan2(-Math.cos(angle),-Math.sin(angle));const turn=T.MathUtils.euclideanModulo(heading-b.g.rotation.y+Math.PI,2*Math.PI)-Math.PI;b.g.rotation.y+=turn*Math.min(1,dt*12);
 const pose=advanceGait(b.gait,dt,moved?speed:0);for(const [leg,a] of [[b.l,pose.left],[b.r,pose.right]]){leg.rotation.x=a.hip;leg.userData.knee.rotation.x=a.knee;leg.userData.ankle.rotation.x=a.ankle;}b.g.position.y=pose.bob+.018;b.upper.rotation.x=pose.lean;b.upper.rotation.y=pose.twist;b.upper.position.z=pose.recoil;
 if(b.visible&&b.brain.cool<=dt&&b.brain.seen>=profile.reaction){origin.set(p.x,1.4,p.z);if(!canSee()){b.visible=false;perceive(b.brain,0,false,pos.x,pos.z);}}
 const shot=fireDecision(b.brain,dt,b.visible,dist,profile,Math.random());if(shot){b.gait.recoil=1;const end=target.clone();if(!shot.hit){end.x+=(Math.random()<.5?-1:1)*(1+Math.random());end.y+=.5+Math.random();}const direction=end.clone().sub(origin),range=direction.length();ray.set(origin,direction.normalize());const wall=ray.intersectObjects(map.hitMeshes,false)[0];trace(origin,wall&&wall.distance<range?wall.point:end,0xff946b);if(shot.hit&&(!wall||wall.distance>=range)){health=Math.max(0,health-shot.damage);damage=.25;healDelay=5;if(!health){if(mode==='survival')endRoundBot();else respawnPlayer();break;}}}
 }}
function endRoundBot(){end('ELIMINATED');}

try{best=Number(localStorage.getItem('breach-best'))||0;}catch{}reset();started=false;camera.position.set(selectedMap.player[0],2,selectedMap.player[1]);models.forEach(m=>m.g.visible=false);function frame(){requestAnimationFrame(frame);const real=clock.getDelta(),dt=Math.min(real,.05);frames++;fpsTime+=real;if(fpsTime>=1){fps=Math.round(frames/fpsTime);fpsTime=frames=0;}if(active){applyMouse();inspect=Math.max(0,inspect-dt);elapsed+=dt;time=Math.max(0,time-real);if(time<=0){end('ROUND COMPLETE');render();return;}flashTime=Math.max(0,flashTime-dt);swap=Math.max(0,swap-dt);healDelay=Math.max(0,healDelay-dt);if(!healDelay&&mode!=='survival')health=Math.min(100,health+dt*8);cool=Math.max(0,cool-dt);if(reload>0){reload-=dt;const progress=1-reload/specs[slot].reload;const marks=[.18,.65,.76];const sounds=['magout','magin','bolt'];while(reloadStage<marks.length&&progress>=marks[reloadStage])sound(sounds[reloadStage++]);if(reload<=0){reload=0;[ammo[slot],reserve[slot]]=transferAmmo(ammo[slot],reserve[slot],specs[slot].capacity);emptyLatch=false;}}move(dt);if(fire&&specs[slot].auto)shoot();if(mode!=='range')botTick(dt);else for(const b of bots){if(b.hp<=0){b.respawn-=dt;if(b.respawn<=0)spawn(b);}}hit=Math.max(0,hit-dt);damage=Math.max(0,damage-dt);feedTime-=dt;$('hit').style.opacity=hit>0?1:0;$('damage').style.opacity=damage*3;if(feedTime<=0)$('feed').replaceChildren();uiTime+=dt;if(uiTime>.09){ui();uiTime=0;}}for(let i=tracers.length-1;i>=0;i--){const t=tracers[i];t.t-=dt;if(t.t<=0){scene.remove(t.line);if(tracePool.length<64)tracePool.push(t.line);else{t.line.geometry.dispose();t.line.material.dispose();}tracers.splice(i,1);}}effects.tick(dt);render();}

function readSettings(){setVolume(Number($('volume').value)/100);mouseScale=Number($('sensitivity').value)/100;baseFov=Number($('fov').value);try{localStorage.setItem('breach-settings-v2',JSON.stringify({volume:Number($('volume').value),sensitivity:mouseScale*100,fov:baseFov,quality:$('quality').value,autoHop:$('autoHop').checked,speedFov:$('speedFov').checked}));}catch{}$('sensValue').textContent=mouseScale.toFixed(2);$('fovValue').textContent=baseFov;}
try{const saved=JSON.parse(localStorage.getItem('breach-settings-v2')||'{}');for(const id of ['sensitivity','fov','quality','volume'])if(saved[id]!=null)$(id).value=saved[id];for(const id of ['autoHop','speedFov'])if(typeof saved[id]==='boolean')$(id).checked=saved[id];}catch{}if(!$('quality').value)$('quality').value='high';for(const id of ['sensitivity','fov','volume'])$(id).addEventListener('input',readSettings);$('quality').addEventListener('change',readSettings);for(const id of ['autoHop','speedFov'])$(id).addEventListener('change',readSettings);readSettings();quality();

frame();
