// Shared optical axis: the front post/dot and rear aperture sit on the same line.
export const sightHeights=Object.freeze([.145,.078,.139,.205]);
export function adsPose(index,blend,recoil=0){const a=Math.max(0,Math.min(1,blend));return {x:.26*(1-a),y:-.26*(1-a)-sightHeights[index]*a,z:-.48+.19*a+recoil,rotationX:recoil*.9*(1-a)};}
