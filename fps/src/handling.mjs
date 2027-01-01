const ramp=(p,a,b)=>{const x=Math.min(1,Math.max(0,(p-a)/(b-a)));return x*x*(3-2*x);};
export function handling(progress,index){
 const grip=ramp(progress,.02,.18)*(1-ramp(progress,.69,.88));
 const turn=ramp(progress,0,.2)*(1-ramp(progress,.73,1));
 const pull=ramp(progress,.18,.37)*(1-ramp(progress,.46,.69));
 return {grip,turn,pull,travel:[.285,.19,.305,.26][index],angle:[.65,.45,.78,.57][index]};
}
