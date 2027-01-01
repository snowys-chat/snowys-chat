// Pure, deterministic tactical decisions; random inputs supplied by caller.
export function botProfile(difficulty){
 const d=Number(difficulty);return d<.8?{reaction:.52,accuracy:.24,range:25,speed:2.2,burst:1,interval:.32,pause:1.2}:d>1.2?{reaction:.19,accuracy:.65,range:38,speed:3.7,burst:3,interval:.22,pause:.65}:{reaction:.32,accuracy:.43,range:32,speed:3,burst:2,interval:.28,pause:.9};
}
export function botBrain(){return {seen:0,memory:0,last:null,side:1,sideTime:0,burst:0,cool:0};}
export function perceive(s,dt,visible,x,z){
 if(visible){s.seen+=dt;s.memory=3;s.last=[x,z];}else{s.seen=0;s.memory=Math.max(0,s.memory-dt);s.burst=0;if(!s.memory)s.last=null;}
}
export function tactic(s,dt,visible,dist,angle,hp,p,r){
 s.sideTime-=dt;if(s.sideTime<=0){s.side=r<.5?-1:1;s.sideTime=.8+r*1.4;}
 if(!visible)return {angle,speed:p.speed,kind:s.last?'search':'patrol'};
 if(dist<5)return {angle:angle+Math.PI+s.side*.45,speed:p.speed*.72,kind:'retreat'};
 if(dist>13)return {angle:angle+s.side*.32,speed:p.speed,kind:'approach'};
 return {angle:angle+s.side*Math.PI/2+(hp<35?s.side*.3:-s.side*.12),speed:p.speed*.55,kind:'strafe'};
}
export function fireDecision(s,dt,visible,dist,p,r){
 s.cool=Math.max(0,s.cool-dt);if(!visible||s.seen<p.reaction||dist>p.range||s.cool>0)return null;
 if(s.burst===0)s.burst=p.burst;s.burst--;s.cool=s.burst?p.interval:p.pause;
 const chance=p.accuracy*Math.max(.3,1-dist/p.range*.65);return {hit:r<chance,damage:dist<10?9:5};
}
