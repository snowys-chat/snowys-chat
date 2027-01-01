import assert from 'node:assert/strict';
import {yardDetails} from '../src/environment.mjs';
const a=yardDetails();assert.deepEqual(a,yardDetails());assert(a.length>100);for(const o of a){assert([o.x,o.y,o.z,o.w,o.h,o.d].every(Number.isFinite));assert(o.w>0&&o.h>0&&o.d>0);if(['building','window','stack'].includes(o.kind))assert(Math.abs(o.x)>42||o.z<-42);}
console.log(`Environment: ${a.length} deterministic decorative elements, valid dimensions, exterior structures outside arena.`);
