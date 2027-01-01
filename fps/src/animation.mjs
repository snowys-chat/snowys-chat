// Distance-driven gait, with independent knee and ankle articulation.
export function gaitState(){return {phase:0,weight:0,recoil:0};}
export function advanceGait(s,dt,speed,shot=false){
 dt=Math.max(0,Math.min(.05,dt)); speed=Math.max(0,speed);
 s.weight+=(Math.min(1,speed/2.2)-s.weight)*(1-Math.exp(-dt*14));
 s.phase=(s.phase+speed*dt*2*Math.PI/1.45)%(2*Math.PI);
 s.recoil=shot?1:s.recoil*Math.exp(-dt*19);
 const leg=p=>({hip:Math.sin(p)*.52*s.weight,knee:Math.max(0,-Math.cos(p))*.75*s.weight,ankle:-Math.sin(p)*.13*s.weight});
 return {left:leg(s.phase),right:leg(s.phase+Math.PI),bob:(Math.abs(Math.cos(s.phase))-.5)*.035*s.weight,lean:.09*s.weight,twist:Math.sin(s.phase)*.045*s.weight,recoil:s.recoil*.045};
}
