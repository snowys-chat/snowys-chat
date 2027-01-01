// Deterministic architectural decoration, kept outside combat collision geometry.
export function yardDetails(){
 const items=[];const put=(kind,x,y,z,w,h,d)=>items.push({kind,x,y,z,w,h,d});
 for(const x of [-30,-16,16,30])for(const z of [-26,0,26]){
  // Roof parapets and inset facade panels, all attached to existing cover.
  for(const side of [-1,1]){put('trim',x+side*3.43,4.37,z,.12,.19,3.55);put('trim',x,4.37,z+side*1.72,6.75,.19,.12);}
  for(let i=0;i<4;i++)put('vent',x-2.8+i*.18,2.85,z-1.805,.10,.52,.025);
  put('trim',x-2.53,2.53,z-1.81,.83,.06,.04);put('trim',x-2.53,3.15,z-1.81,.83,.06,.04);
  put('sign',x+2.35,2.3,z-1.81,.72,.44,.025);
 }
 // Exterior skyline, behind the perimeter, never inside the playable yard.
 for(const side of [-1,1])for(let z=-32;z<=32;z+=16){const x=side*48;const h=8+(Math.abs(z)%3)*1.5;put('building',x,h/2,z,7,h,13);put('trim',x,h+.14,z,7.4,.28,13.4);for(let i=-4;i<=4;i+=2)put('window',x-side*3.51,h*.7,z+i,.035,1.5,1.15);}
 for(let i=0;i<3;i++){const x=-30+i*25;put('stack',x,12,-49,1.5,16,1.5);put('trim',x,20.1,-49,1.85,.35,1.85);}
 return items;
}
