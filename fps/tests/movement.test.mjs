import assert from 'node:assert/strict';
import {movementState,stepMovement} from '../src/movement.mjs';
const dt=1/120, base={x:0,z:-1,sprint:true,crouch:false,ads:false,jump:false};
const speed=s=>Math.hypot(s.vx,s.vz);
function sim(s,input,n,y=0){for(let i=0;i<n;i++){stepMovement(s,input,y<=.001,dt);y=Math.max(0,y+s.vy*dt);if(!y&&s.vy<0)s.vy=0;}return y;}
let s=movementState();sim(s,base,240);assert(speed(s)>8&&speed(s)<=8.51);let before=speed(s);sim(s,{...base,crouch:true},1);assert(s.slide>0&&speed(s)>before+2);sim(s,{...base,crouch:false},40);assert(s.slide>0&&speed(s)>5);sim(s,{...base,crouch:false},120);assert.equal(s.slide,0);
s=movementState();sim(s,base,240);before=speed(s);let y=sim(s,{...base,jump:true},1);assert(y>0&&speed(s)>=before-.001);for(let i=0;i<600;i++){const n=speed(s)||1; y=sim(s,{...base,jump:true,x:-s.vz/n,z:s.vx/n},1,y);}assert(speed(s)>before+1&&speed(s)<=17.0001);console.log('Sprint, slide boost, slide persistence, expiry, jump preservation, air-strafe acceleration and cap passed.');
s=movementState();sim(s,{...base,crouch:true},120);assert(speed(s)<=3.01&&s.slide===0);console.log('Crouch and stationary slide rejection passed.');
// Manual jump requires a new press; held space alone does not auto-hop.
s=movementState();let j={...base,autoHop:false,jump:true};y=sim(s,j,1);assert(y>0);y=sim(s,j,160,y);assert.equal(y,0);y=sim(s,{...j,jump:false},1,y);y=sim(s,j,1,y);assert(y>0);
// Counter-strafing stops/reverses more quickly than passive friction.
let a=movementState(),b=movementState();sim(a,base,120);sim(b,base,120);sim(a,{...base,x:0,z:0},8);sim(b,{...base,z:1},8);assert(Math.abs(b.vz)<Math.abs(a.vz)||b.vz>0);
// Slide-jump retains the boost; another slide cannot increase it indefinitely.
s=movementState();sim(s,base,120);sim(s,{...base,crouch:true},1);before=speed(s);y=sim(s,{...base,crouch:true,jump:true},1);assert(y>0&&s.slide===0&&speed(s)>=before-.01&&s.cooldown>0);assert(!s.slideReady);
// Boundary and wall collision retain motion along the free axis.
const {integratePosition,clearMovementInput}=await import('../src/movement.mjs');s=movementState();s.vx=8;s.vz=5;let p={x:40.99,y:0,z:0};integratePosition(s,p,dt,()=>false);assert.equal(s.vx,0);assert(p.z>0&&s.vz===5);s.vx=8;p={x:0,y:0,z:0};integratePosition(s,p,dt,(x)=>x>.01);assert.equal(s.vx,0);assert(p.z>0);s.jumpBuffer=.1;s.jumpHeld=true;clearMovementInput(s);assert.equal(s.jumpBuffer,0);assert.equal(s.jumpHeld,false);
console.log('Manual hops, counter-strafe, slide jump, collision and input reset passed.');
