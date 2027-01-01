import * as T from 'three';
// Original procedural art; no external asset or license dependency.
const bevels=new Map();
export function bevelBox(w,h,d){
 const r=Math.min(w,h,d)*.13; const k=[w,h,d].join(',');if(bevels.has(k))return bevels.get(k);
 const s=new T.Shape();s.moveTo(-w/2+r,-h/2+r);s.lineTo(w/2-r,-h/2+r);s.lineTo(w/2-r,h/2-r);s.lineTo(-w/2+r,h/2-r);s.closePath();
 const g=new T.ExtrudeGeometry(s,{depth:d-2*r,bevelEnabled:true,bevelThickness:r,bevelSize:r,bevelSegments:2,steps:1,curveSegments:1});g.translate(0,0,-d/2+r);g.computeBoundingBox();g.computeBoundingSphere();bevels.set(k,g);return g;
}
const maps=new Map();
export function finish(kind){if(maps.has(kind))return maps.get(kind);const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');let seed=23;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};x.fillStyle='#aaa';x.fillRect(0,0,128,128);for(let i=0;i<12000;i++){const v=120+Math.floor(rand()*80);x.fillStyle=`rgb(${v},${v},${v})`;x.fillRect(rand()*128,rand()*128,kind==='metal'?2:1,1);}if(kind==='cloth'){x.fillStyle='#0002';for(let i=0;i<128;i+=3){x.fillRect(i,0,1,128);x.fillRect(0,i,128,1);}}const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;maps.set(kind,t);return t;}
export function detailMaterial(m,kind){m.roughnessMap=finish(kind);return m;}
