// Pure configuration used by the renderer and regression tests.
export const renderProfiles=Object.freeze({
 ultra:Object.freeze({pixelRatio:2,shadow:4096,normalMaps:true,anisotropy:16,decor:true,contact:true,particles:56,environment:.82}),
 high:Object.freeze({pixelRatio:1.5,shadow:2048,normalMaps:true,anisotropy:8,decor:true,contact:true,particles:32,environment:.72}),
 competitive:Object.freeze({pixelRatio:1,shadow:0,normalMaps:false,anisotropy:2,decor:true,contact:false,particles:8,environment:.50}),
 clarity:Object.freeze({pixelRatio:.8,shadow:0,normalMaps:false,anisotropy:1,decor:false,contact:false,particles:0,environment:.42})
});
export function renderProfile(name,device=1,maxTexture=4096,maxAniso=16){const p=renderProfiles[name]||renderProfiles.high;return {...p,pixelRatio:Math.min(Math.max(.5,device),p.pixelRatio),shadow:Math.min(p.shadow,maxTexture),anisotropy:Math.min(p.anisotropy,maxAniso)};}
