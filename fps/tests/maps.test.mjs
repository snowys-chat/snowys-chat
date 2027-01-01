import assert from 'node:assert/strict';
import {maps,mapInfo} from '../src/maps.mjs';
import {readFileSync} from 'node:fs';
const {makeNavigation}=await import('data:text/javascript;base64,'+Buffer.from(readFileSync(new URL('../src/navigation.js',import.meta.url))).toString('base64'));
for(const [id,m] of Object.entries(maps)){
 if(id==='foundry')continue;
 const obs=m.cover;const blocked=(x,z,r=.55)=>obs.some(o=>Math.abs(x-o.x)<o.w/2+r&&Math.abs(z-o.z)<o.d/2+r);
 const nav=makeNavigation(obs);
 for(const s of [m.player,...m.spawns]){assert(!blocked(...s),`${id}: blocked spawn ${s}`);assert(s.every(v=>Math.abs(v)<40));}
 for(const s of m.spawns){const path=nav.path(...s,...m.player);assert(path.length,`${id}: no path from ${s}`);for(const p of path)assert(!blocked(...p));}
 console.log(`${m.name}: all ${m.spawns.length} enemy spawns clear and connected to player spawn`);
}
assert.equal(mapInfo('invalid'),maps.foundry);
