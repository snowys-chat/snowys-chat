import assert from 'node:assert/strict';
import {
  movementState,
  stepMovement,
  integratePosition,
  clearMovementInput,
  speed,
  tuning,
} from '../src/movement.mjs';
const h = 1 / 120,
  base = { x: 0, z: -1, sprint: true, crouch: false, ads: false, jump: false };
function make() {
  return { s: movementState(), p: { x: 0, y: 0, z: 0 } };
}
function tick(o, input) {
  stepMovement(o.s, input, o.p.y <= 0.001, h);
  integratePosition(o.s, o.p, h, () => false);
}
function run(o, input, n) {
  for (let i = 0; i < n; i++) tick(o, input);
  return o;
}
let o = run(make(), base, 120);
assert(Math.abs(speed(o.s) - 8.5) < 0.001);
let start = o.p.z,
  steps = 0;
while (speed(o.s) > 0.001 && steps < 120) {
  tick(o, { ...base, x: 0, z: 0 });
  steps++;
}
assert(steps * h < 0.18);
assert(Math.abs(o.p.z - start) < 0.75);
console.log(
  `Sprint release: ${Math.round(steps * h * 1000)} ms, ${Math.abs(o.p.z - start).toFixed(3)} m drift`,
);
o = run(make(), base, 120);
steps = 0;
while (o.s.vz < 0 && steps < 120) {
  tick(o, { ...base, z: 1 });
  steps++;
}
assert(steps * h < 0.075);
console.log(`Counter-strafe reversal: ${Math.round(steps * h * 1000)} ms`);
o = run(make(), base, 60);
const v = speed(o.s);
tick(o, { ...base, jump: true });
assert(o.p.y > 0 && Math.abs(speed(o.s) - v) < 1e-8);
run(o, { ...base, x: 0, z: 0, jump: true }, 100);
assert(Math.abs(speed(o.s) - v) < 1e-8);
console.log('Jump and no-input momentum preserved');
// Compare identical airborne velocity and input angles; turning is not a speed multiplier.
const results = [];
for (const angle of [0, 45, 82, 90, 110, 180]) {
  const s = movementState();
  s.vx = 8.5;
  const r = (angle * Math.PI) / 180;
  stepMovement(s, { ...base, x: Math.cos(r), z: Math.sin(r) }, false, h);
  results.push([angle, speed(s) - 8.5]);
}
assert.equal(results[0][1], 0);
assert(results[2][1] > results[3][1]);
assert(results[5][1] < 0);
console.log(
  'Air acceleration by angle:',
  results.map(([a, v]) => `${a}°:${v.toFixed(4)}`).join(' '),
);
o = run(make(), base, 60);
tick(o, { ...base, jump: true });
let peak = 0;
for (let i = 0; i < 500; i++) {
  const s = o.s,
    v = speed(s),
    a =
      Math.atan2(s.vz, s.vx) +
      Math.acos(
        Math.min(
          1,
          (tuning.airProjection - tuning.airAccel * tuning.airProjection * h) /
            v,
        ),
      ) *
        (Math.floor(i / 60) % 2 ? 1 : -1);
  tick(o, { ...base, x: Math.cos(a), z: Math.sin(a), jump: true });
  peak = Math.max(peak, speed(s));
}
assert(peak > 10 && peak <= 17.00001);
console.log(`Optimally steered hops: peak ${peak.toFixed(2)} m/s`);
o = run(make(), base, 60);
tick(o, { ...base, crouch: true });
assert(o.s.slide > 0 && speed(o.s) > 10.9);
let before = speed(o.s);
tick(o, { ...base, x: 1, z: 0 });
assert(o.s.slide > 0 && speed(o.s) < before);
before = speed(o.s);
tick(o, { ...base, jump: true, x: 0, z: 0 });
assert(
  o.s.slide === 0 &&
    o.p.y > 0 &&
    Math.abs(speed(o.s) - before) < 1e-8 &&
    !o.s.slideReady,
);
console.log(
  'Slide boost, energy-neutral steering, slide jump and rearm lock passed',
);
o = run(make(), base, 60);
tick(o, { ...base, crouch: true });
run(o, base, 130);
assert.equal(o.s.slide, 0);
o = run(make(), { ...base, crouch: true }, 120);
assert(speed(o.s) <= 3.001 && o.s.slide === 0);
o = run(make(), { ...base, ads: true }, 120);
assert(speed(o.s) <= 3.801);
console.log('Slide expiry, crouch and ADS passed');
o = make();
let j = { ...base, autoHop: false, jump: true };
tick(o, j);
assert(o.p.y > 0);
run(o, j, 160);
assert.equal(o.p.y, 0);
tick(o, { ...j, jump: false });
tick(o, j);
assert(o.p.y > 0);
console.log('Manual hop requires new press');
let s = movementState();
s.vx = 8;
s.vz = 5;
let p = { x: 40.99, y: 0, z: 0 };
integratePosition(s, p, h, () => false);
assert.equal(s.vx, 0);
assert(p.z > 0 && s.vz === 5);
s.vx = 8;
p = { x: 0, y: 0, z: 0 };
integratePosition(s, p, h, (x) => x > 0.01);
assert.equal(s.vx, 0);
s.jumpBuffer = 0.1;
clearMovementInput(s);
assert.equal(s.jumpBuffer, 0);
console.log('Wall collision and reset passed');
// Same fixed-step input timeline grouped into render frames at different refresh rates.
function frames(hz) {
  const o = make();
  let debt = 0,
    i = 0;
  for (let f = 0; f < hz * 2; f++) {
    debt += 1 / hz;
    while (debt >= h - 1e-9) {
      debt = Math.max(0, debt - h);
      tick(o, i++ < 60 ? base : { ...base, jump: true, x: 1, z: 0 });
    }
  }
  return [i, o.p.x, o.p.y, o.p.z, speed(o.s)];
}
assert.deepEqual(frames(30), frames(60));
assert.deepEqual(frames(60), frames(144));
assert.deepEqual(frames(144), frames(240));
console.log('Identical fixed-step simulation at 30/60/144/240 FPS');
o = run(make(), { ...base, sprint: false }, 120);
assert(Math.abs(speed(o.s) - 6) < 0.001);
tick(o, { ...base, sprint: false, crouch: true, slidePressed: true });
assert(o.s.slide > 0 && speed(o.s) > 8.3);
console.log('Shift-free running slide passed');
o = run(make(), base, 120);
tick(o, { ...base, jump: true });
while (o.p.y > 0) tick(o, { ...base, jump: false, sprint: false, x: 0, z: 0 });
tick(o, { ...base, sprint: false, slidePressed: true, crouch: true });
assert(o.s.slide > 0);
console.log('Slide immediately after landing without Shift passed');
function airTrial(x, z, airControl, frames) {
  const s = movementState();
  s.vz = -8.5;
  for (let i = 0; i < frames; i++)
    stepMovement(s, { ...base, x, z, airControl }, false, h);
  return s;
}
const old = airTrial(1, 0, 0, 24),
  steered = airTrial(1, 0, 0.8, 24);
const degrees = (s) => (Math.atan2(s.vx, -s.vz) * 180) / Math.PI;
assert.deepEqual(old, steered);
assert.deepEqual(airTrial(1, 0, 1, 24), steered);
assert(degrees(steered) > 85);
assert(speed(steered) >= 8.49);
assert(airTrial(0, 1, 0.8, 40).vz > 4);
assert(airTrial(0, 0, 0.8, 40).vz === -8.5);
console.log(
  'Fixed steering angle after 200 ms, input overrides ignored:',
  degrees(steered),
);
