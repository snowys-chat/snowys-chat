// Source-inspired projection-limited acceleration, in metres and seconds.
export const tuning=Object.freeze({walk:6,sprint:8.5,crouch:3,ads:3.8,maxAir:19,gravity:25,jump:7.1,slideDuration:1.15,slideCooldown:.65});
export function movementState(){return {vx:0,vz:0,vy:0,slide:0,slideHeld:false,jumpHeld:false,jumpBuffer:0,cooldown:0,slideReady:true,hops:0,peak:0};}
export function clearMovementInput(s){s.jumpHeld=false;s.jumpBuffer=0;s.slideHeld=false;}
export const speed=s=>Math.hypot(s.vx,s.vz);
function friction(s,dt,rate,stop=3){const v=speed(s);if(!v)return;const f=Math.max(0,v-Math.max(v,stop)*rate*dt)/v;s.vx*=f;s.vz*=f;}
function accelerate(s,x,z,cap,budget){const add=Math.min(cap-(s.vx*x+s.vz*z),budget);if(add>0){s.vx+=x*add;s.vz+=z*add;}}
export function stepMovement(s,input,grounded,dt){
 const t=tuning;let x=input.x,z=input.z;const n=Math.hypot(x,z);if(n){x/=n;z/=n;}
 const press=input.slidePressed||(input.crouch&&!s.slideHeld);s.slideHeld=input.crouch;
 if(input.jumpPressed||(input.jump&&!s.jumpHeld))s.jumpBuffer=.105;s.jumpHeld=!!input.jump;
 s.cooldown=Math.max(0,s.cooldown-dt);
 const v=speed(s);
 if(grounded&&!s.slide&&s.cooldown===0&&v<=t.sprint+.15)s.slideReady=true;
 if(grounded&&press&&v>=6&&!input.ads&&!s.slide&&s.cooldown===0&&s.slideReady){
  s.slide=t.slideDuration;s.slideReady=false;const boost=Math.max(v,Math.min(11.4,v+2.9));s.vx*=boost/v;s.vz*=boost/v;
 }
 const jumping=grounded&&(s.jumpBuffer>0||(input.autoHop!==false&&input.jump))&&(!input.crouch||s.slide>0);
 if(jumping){s.vy=t.jump;s.jumpBuffer=0;if(s.slide>0)s.cooldown=t.slideCooldown;s.slide=0;s.hops++;}
 if(!grounded||jumping){if(n)accelerate(s,x,z,2.2,12*t.walk*dt);}
 else if(s.slide>0){friction(s,dt,.52,0);if(n)accelerate(s,x,z,2.0,9*dt);s.slide=Math.max(0,s.slide-dt);if(speed(s)<4)s.slide=0;if(!s.slide)s.cooldown=t.slideCooldown;s.hops=0;}
 else {s.hops=0;const target=input.crouch?t.crouch:input.ads?t.ads:input.sprint?t.sprint:t.walk;friction(s,dt,n?5.5:9);if(n)accelerate(s,x,z,target,(s.vx*x+s.vz*z<0?24:15)*target*dt);}
 if(s.slide&&input.ads){s.slide=0;s.cooldown=t.slideCooldown;}
 const v2=speed(s);if(v2>t.maxAir){s.vx*=t.maxAir/v2;s.vz*=t.maxAir/v2;}s.peak=Math.max(s.peak,speed(s));s.jumpBuffer=Math.max(0,s.jumpBuffer-dt);s.vy-=t.gravity*dt;
}
// Sweep in small increments and retain tangential velocity on a wall.
export function integratePosition(s,p,dt,blocked){p.y=Math.max(0,p.y+s.vy*dt);if(!p.y&&s.vy<0)s.vy=0;
 const x=p.x+s.vx*dt,z=p.z+s.vz*dt;
 if(Math.abs(x)<=41&&!blocked(x,p.z,p.y))p.x=x;else s.vx=0;
 if(Math.abs(z)<=41&&!blocked(p.x,z,p.y))p.z=z;else s.vz=0;
}
