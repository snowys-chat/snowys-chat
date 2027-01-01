// Deterministic horizontal movement; independent of renderer and input devices.
export const tuning=Object.freeze({walk:5.8,sprint:8.5,crouch:3,ads:3.8,maxAir:17,gravity:19,jump:6.4,slideBoost:2.4,slideDuration:1.05});
export function movementState(){return {vx:0,vz:0,vy:0,slide:0,slideHeld:false};}
function friction(s,dt,rate){const v=Math.hypot(s.vx,s.vz);if(!v)return;const f=Math.max(0,v-Math.max(v,3)*rate*dt)/v;s.vx*=f;s.vz*=f;}
function accelerate(s,x,z,target,accel,dt){const add=Math.min(target-(s.vx*x+s.vz*z),accel*target*dt);if(add>0){s.vx+=x*add;s.vz+=z*add;}}
export function stepMovement(s,input,grounded,dt){
 const t=tuning;let x=input.x,z=input.z;const n=Math.hypot(x,z);if(n){x/=n;z/=n;}
 const speed=Math.hypot(s.vx,s.vz),press=input.slidePressed||(input.crouch&&!s.slideHeld);s.slideHeld=input.crouch;
 if(grounded&&press&&speed>=5.5&&!input.ads&&s.slide<=0){s.slide=t.slideDuration;const boosted=Math.min(t.maxAir,speed+t.slideBoost);s.vx*=boosted/speed;s.vz*=boosted/speed;}
 const jumping=grounded&&input.jump&&(!input.crouch||s.slide>0);
 if(jumping){s.vy=t.jump;s.slide=0;}
 if(!grounded||jumping){if(n)accelerate(s,x,z,2.6,11,dt);}
 else if(s.slide>0){friction(s,dt,.85);if(n)accelerate(s,x,z,2,4,dt);s.slide=Math.max(0,s.slide-dt);if(Math.hypot(s.vx,s.vz)<3)s.slide=0;}
 else {friction(s,dt,7);if(n)accelerate(s,x,z,input.crouch?t.crouch:input.ads?t.ads:input.sprint?t.sprint:t.walk,12,dt);}
 const v=Math.hypot(s.vx,s.vz);if(v>t.maxAir){s.vx*=t.maxAir/v;s.vz*=t.maxAir/v;}
 s.vy-=t.gravity*dt;
}
