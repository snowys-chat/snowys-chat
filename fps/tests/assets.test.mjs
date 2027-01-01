import assert from 'node:assert/strict';
import {readFileSync,existsSync,readdirSync} from 'node:fs';
for(const kind of ['alloy','hide','weave','slab','road','dust','concrete','asphalt','metal','cloth','wood','plaster'])for(const channel of ['color','normal','rough']){const a=readFileSync(new URL(`../assets/materials/${kind}-${channel}.jpg`,import.meta.url));assert(a.length>1000);assert.equal(a.readUInt16BE(0),0xffd8);assert.equal(a.readUInt16BE(a.length-2),0xffd9);}
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(ids).size,ids.length);
const main=readFileSync(new URL('../src/main.js',import.meta.url),'utf8');for(const m of main.matchAll(/\$\(['"]([^'"]+)['"]\)/g))assert(ids.includes(m[1]),`Missing DOM ID: ${m[1]}`);
for(const name of readdirSync(new URL('../src/',import.meta.url))){if(!/\.(mjs|js)$/.test(name))continue;const f=readFileSync(new URL(`../src/${name}`,import.meta.url),'utf8');for(const m of f.matchAll(/from\s+['"](\.\/[^'"]+)['"]/g)){const url=new URL(m[1],new URL(`../src/${name}`,import.meta.url));assert(existsSync(url),`Missing import: ${name}: ${m[1]}`);}}
console.log('36 JPEG assets present, HTML IDs unique, all direct DOM and local import references resolved');
for(const sky of ['sunset','day']){
 const data=readFileSync(new URL('../assets/sky/'+sky+'.hdr',import.meta.url));
 assert(data.length>1000000 && data.subarray(0,512).includes('FORMAT=32-bit_rle_rgbe'));
}
assert(html.includes('./vendor/three.module.min.js')&&!html.includes('https://cdn.'));
assert(existsSync(new URL('../vendor/three.module.min.js',import.meta.url)));
