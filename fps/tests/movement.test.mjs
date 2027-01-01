import assert from 'node:assert/strict';
import {movementState,stepMovement} from '../src/movement.mjs';
const dt=1/120, base={x:0,z:-1,sprint:true,crouch:false,ads:false,jump:false};
const speed=s=>Math.hypot(s.vx,s.vz);
function sim(s,input,n,y=0){for(let i=0;i<n;i++){stepMovement(s,input,y<=.001,dt);y=Math.max(0,y+s.vy*dt);if(!y&&s.vy<0)s.vy=0;}return y;}
let s=movementState();sim(s,base,240);assert(speed(s)>8&&speed(s)<=8.51);let before=speed(s);sim(s,{...base,crouch:true},1);assert(s.slide>0&&speed(s)>before+2);sim(s,{...base,crouch:false},40);assert(s.slide>0&&speed(s)>5);sim(s,{...base,crouch:false},120);assert.equal(s.slide,0);
s=movementState();sim(s,base,240);before=speed(s);let y=sim(s,{...base,jump:true},1);assert(y>0&&speed(s)>=before-.001);for(let i=0;i<600;i++){const n=speed(s)||1; y=sim(s,{...base,jump:true,x:-s.vz/n,z:s.vx/n},1,y);}assert(speed(s)>before+1&&speed(s)<=17.0001);console.log('Sprint, slide boost, slide persistence, expiry, jump preservation, air-strafe acceleration and cap passed.');
s=movementState();sim(s,{...base,crouch:true},120);assert(speed(s)<=3.01&&s.slide===0);console.log('Crouch and stationary slide rejection passed.');
