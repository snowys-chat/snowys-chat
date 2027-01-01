import assert from 'node:assert/strict';
import {renderProfiles,renderProfile} from '../src/render-profile.mjs';
const u=renderProfile('ultra',3,2048,4),h=renderProfile('high',1.25),c=renderProfile('competitive',2),l=renderProfile('clarity',2);
assert.equal(u.pixelRatio,2);assert.equal(u.shadow,2048);assert.equal(u.anisotropy,4);assert.equal(h.pixelRatio,1.25);assert.equal(c.shadow,0);assert.equal(l.shadow,0);assert.equal(l.particles,0);assert.equal(l.decor,false);assert.equal(c.normalMaps,false);assert.equal(h.normalMaps,true);assert.equal(h.contact,true);assert.equal(renderProfile('invalid').shadow,2048);assert.equal(renderProfile('ultra',1,1024,2).shadow,1024);
for(const [key,p] of Object.entries(renderProfiles)){assert(p.particles<=56,`${key}: particle pool overflow`);assert(p.pixelRatio>0);assert(p.shadow>=0);assert(p.environment>0);}
console.log('Four profiles, GPU texture/anisotropy limits, effect pool limits and competitive settings passed');
