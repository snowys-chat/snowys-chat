import * as T from 'three';
// Original procedural art; no external asset or license dependency.
const bevels=new Map();
export function bevelBox(w,h,d){
 const r=Math.min(w,h,d)*.13; const k=[w,h,d].join(',');if(bevels.has(k))return bevels.get(k);
 const s=new T.Shape();s.moveTo(-w/2+r,-h/2+r);s.lineTo(w/2-r,-h/2+r);s.lineTo(w/2-r,h/2-r);s.lineTo(-w/2+r,h/2-r);s.closePath();
 const g=new T.ExtrudeGeometry(s,{depth:d-2*r,bevelEnabled:true,bevelThickness:r,bevelSize:r,bevelSegments:2,steps:1,curveSegments:1});g.translate(0,0,-d/2+r);g.computeBoundingBox();g.computeBoundingSphere();bevels.set(k,g);return g;
}
// Use original local PBR maps rather than random single-channel canvas speckle.
import {applyMaterial} from './materials.js?v=018';
export function detailMaterial(m,kind){return applyMaterial(m,kind,{repeat:[4,4],normal:kind==='metal'?.35:.72,roughness:kind==='metal'?.9:1});}
// Rounded, tapered volume generated from elliptical cross-sections. Used for gloves and cuffs.
export function loft(sections,segments=16){
 const positions=[],uv=[],indices=[];
 for(let j=0;j<sections.length;j++){const [y,rx,rz,z=0]=sections[j];for(let i=0;i<=segments;i++){const a=i/segments*Math.PI*2;positions.push(Math.cos(a)*rx,y,Math.sin(a)*rz+z);uv.push(i/segments,j/(sections.length-1));}}
 for(let j=0;j<sections.length-1;j++)for(let i=0;i<segments;i++){const a=j*(segments+1)+i,b=a+segments+1;indices.push(a,b,a+1,b,b+1,a+1);}
 // End caps, including a separate central vertex for each end.
 for(const j of [0,sections.length-1]){const center=positions.length/3;positions.push(0,sections[j][0],sections[j][3]||0);uv.push(.5,j?1:0);for(let i=0;i<segments;i++){const a=j*(segments+1)+i;if(j)indices.push(center,a+1,a);else indices.push(center,a,a+1);}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();g.computeBoundingSphere();return g;
}
