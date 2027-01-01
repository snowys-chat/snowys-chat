import * as T from 'three';
import {RGBELoader} from '../vendor/RGBELoader.js';

// Keep the low-cost initial sky until both the panorama and reflection probe are ready.
export async function loadSky(renderer,scene,id,release){
 const dusk=id==='foundry', file=dusk?'sunset':'day';
 const texture=await new RGBELoader().loadAsync(new URL('../assets/sky/'+file+'.hdr',import.meta.url).href);
 texture.mapping=T.EquirectangularReflectionMapping;
 // Limit sun highlights in the reflection probe. Direct sunlight comes from the shadow caster.
 const pixels=texture.image.data,limit=T.DataUtils.toHalfFloat(12);
 for(let i=0;i<pixels.length;i++)if(pixels[i]>limit)pixels[i]=limit;
 const generator=new T.PMREMGenerator(renderer);
 try{
  const probe=generator.fromEquirectangular(texture);
  scene.background=texture;
  scene.environment=probe.texture;
  scene.backgroundIntensity=dusk?.66:1.05;
  scene.backgroundRotation.y=scene.environmentRotation.y=3.10;
  scene.fog.color.setHex(dusk?0xe3b593:id==='outpost'?0xe2d7bd:0xb8c9d7);
  release();
 }finally{generator.dispose();}
}
