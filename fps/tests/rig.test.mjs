import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  advanceMotion,
  motionState,
  handlingOffsets,
  fingerPose,
} from '../src/handling.mjs';
const buffer = readFileSync(
  new URL('../assets/models/operator.glb', import.meta.url),
);
assert.equal(buffer.toString('ascii', 0, 4), 'glTF');
assert.equal(buffer.readUInt32LE(8), buffer.length);
const meta = JSON.parse(
  buffer.toString('utf8', 20, 20 + buffer.readUInt32LE(12)),
);
assert(meta.asset.copyright.includes('CC0'));
for (const clip of ['death-d', 'idle-subtle', 'jog', 'walk'])
  assert(meta.animations.find((c) => c.name === clip)?.channels.length > 10);
for (const name of [
  'Head',
  'Chest',
  'Spine',
  'Hips',
  'LeftHand',
  'RightHand',
  'LeftFoot',
  'RightFoot',
])
  assert(meta.nodes.some((b) => b.name === name));
assert(meta.skins[0].joints.length >= 16);
for (let index = 0; index < 4; index++) {
  const state = motionState();
  for (let j = 0; j < 60; j++)
    advanceMotion(state, 1 / 60, 8.5, true, false, true, 0);
  assert(state.run > 0.99);
  const aimed = handlingOffsets(state, index, 1, 0, 0, 0, 0.06);
  assert(Object.values(aimed).every((v) => Math.abs(v) < 1e-9));
  advanceMotion(state, 1 / 60, 11, false, true, true, 0);
  assert(state.slide > 0);
  advanceMotion(state, 1 / 60, 11, false, false, false, 3);
  advanceMotion(state, 1 / 60, 11, false, false, true, 0);
  assert(state.land > 0.7);
  for (let j = 0; j <= 100; j++) {
    const f = fingerPose(j / 100, 0.04);
    assert(f.open >= 0 && f.open <= 1 && f.seat >= 0 && f.seat <= 1);
    const view = handlingOffsets(state, index, 0, 0, j / 100, 0, 0);
    assert(Object.values(view).every(Number.isFinite));
  }
}
console.log(
  'Operator, motion clips, landing recovery, ADS stability and digit keyframes verified',
);
