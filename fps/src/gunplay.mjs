// Pure gameplay math; independent of renderer and audio.
export const profiles=[
 {rise:.010,side:[-.002,.001,.003,.004,-.002,-.004],spread:.006,bloom:.0011,maxBloom:.012,settle:7},
 {rise:.017,side:[-.003,.002,.001],spread:.004,bloom:.002,maxBloom:.014,settle:10},
 {rise:.007,side:[.003,.004,-.002,-.004,-.003,.002],spread:.009,bloom:.0014,maxBloom:.018,settle:8},
 {rise:.022,side:[.001,-.002,.002],spread:.002,bloom:.0015,maxBloom:.009,settle:6}
];
export function gunState(){return {chain:0,idle:1,bloom:0,kick:0,side:0};}
export function advanceGun(g,dt,index){const p=profiles[index];g.idle+=dt;if(g.idle>.24)g.chain=0;g.bloom*=Math.exp(-dt*p.settle);g.kick*=Math.exp(-dt*19);g.side*=Math.exp(-dt*15);}
export function shotImpulse(g,index,ads){const p=profiles[index],n=g.chain++,aim=1-.38*ads;g.idle=0;g.bloom=Math.min(p.maxBloom,g.bloom+p.bloom);g.kick=Math.min(.10,g.kick+p.rise*2);const side=p.side[n%p.side.length]*aim;g.side=Math.max(-.025,Math.min(.025,g.side+side));return {pitch:p.rise*aim*(1+Math.min(n,8)*.045),yaw:side};}
export function shotCone(g,index,ads,speed,airborne){return (profiles[index].spread+g.bloom)*(1-.72*ads)*(1+Math.min(1,speed/9)*.65+(airborne?.55:0));}
export function sampleCone(radius,u,v){const r=radius*Math.sqrt(u),a=v*Math.PI*2;return [r*Math.cos(a),r*Math.sin(a)];}
const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
export function reloadPose(progress){const p=Math.max(0,Math.min(1,progress));return {dip:smooth(p/.18)*(1-smooth((p-.78)/.22)),mag:smooth((p-.18)/.17)*(1-smooth((p-.47)/.22)),bolt:smooth((p-.72)/.08)*(1-smooth((p-.80)/.12))};}
export function transferAmmo(ammo,reserve,capacity){const n=Math.max(0,Math.min(capacity-ammo,reserve));return [ammo+n,reserve-n];}
