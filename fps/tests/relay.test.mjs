import assert from 'node:assert/strict';
import { routes, newRelay, advanceRelay, radius, hold } from '../src/relay.mjs';
import { maps } from '../src/maps.mjs';
import { makeNavigation } from '../src/navigation.js';
import { readFileSync } from 'node:fs';
for (const id of Object.keys(maps)) {
  const r = newRelay(id);
  assert.equal(r.points.length, 3);
  const player = { x: 0, z: 0 };
  const obs = maps[id].cover;
  if (obs) {
    const nav = makeNavigation(obs);
    let from = maps[id].player;
    for (const target of routes[id]) {
      assert(nav.path(...from, ...target).length, id + ' path');
      for (const o of obs) {
        const dist = Math.hypot(
          Math.max(0, Math.abs(target[0] - o.x) - o.w / 2),
          Math.max(0, Math.abs(target[1] - o.z) - o.d / 2),
        );
        assert(
          dist >= radius,
          id + ' intersects cover at ' + target + ' distance ' + dist,
        );
      }
      from = target;
    }
  }
  for (const [i, [x, z]] of routes[id].entries()) {
    Object.assign(player, { x, z });
    advanceRelay(r, 1, player, []);
    advanceRelay(r, 1, player, [{ x: x + 1, z }]);
    assert.equal(r.status, 'CONTESTED');
    assert.equal(r.progress, 1);
    advanceRelay(r, 3, { x: x + radius + 1, z }, []);
    assert.equal(r.progress, 0);
    for (let step = 0; step < hold * 60 - 1; step++)
      assert(!advanceRelay(r, 1 / 60, player, []));
    assert(advanceRelay(r, 1 / 60, player, []));
    assert.equal(r.index, i + 1);
    assert.equal(r.done, i === 2);
  }
  assert(!advanceRelay(r, 10, player, []));
  assert.equal(r.index, 3);
}
for (const name of ['index.html', 'src/main.js', 'src/movement.mjs'])
  assert(
    !readFileSync(new URL('../' + name, import.meta.url), 'utf8').includes(
      'airControl',
    ),
  );
console.log(
  'Four Relay routes, contest, decay, capture, victory and fixed air control passed.',
);
