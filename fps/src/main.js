import { createArmory } from './armory.js?v=019';
import {
  motionState,
  advanceMotion,
  handlingOffsets,
  fingerPose,
} from './handling.mjs?v=019';
let motion = motionState();
import { equipOperators } from './operator.js?v=019';
import { newRelay, advanceRelay, names } from './relay.mjs?v=019';
import { tactical } from './tactical.js?v=019';
import { handling } from './handling.mjs?v=019';
import { district } from './district.js?v=019';
import { createLighting } from './lighting.js?v=019';
import { createCombatEffects } from './combat-effects.js?v=019';
import {
  botProfile,
  botBrain,
  perceive,
  tactic,
  fireDecision,
} from './bot-ai.mjs?v=019';
import { maps, mapInfo } from './maps.mjs?v=019';
import { gaitState, advanceGait } from './animation.mjs?v=019';
import { bevelBox, detailMaterial } from './visuals.js?v=019';
import {
  gunState,
  advanceGun,
  shotImpulse,
  shotCone,
  sampleCone,
  reloadPose,
  transferAmmo,
} from './gunplay.mjs?v=019';
import { sound, setVolume } from './audio.js?v=019';
import { adsPose } from './sight.mjs?v=019';
import {
  movementState,
  stepMovement,
  integratePosition,
  clearMovementInput,
} from './movement.mjs?v=019';
import * as T from 'three';
import { arena, blocked } from './arena.js?v=019';
import { makeNavigation } from './navigation.js?v=019';
import { specs, weaponModel } from './weapons.js?v=019';
const $ = (id) => document.getElementById(id);
const scene = new T.Scene(),
  camera = new T.PerspectiveCamera(78, innerWidth / innerHeight, 0.04, 150);
const renderer = new T.WebGLRenderer({
  antialias: true,
  powerPreference: 'high-performance',
});
renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFSoftShadowMap;
renderer.toneMapping = T.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
$('game').append(renderer.domElement);
camera.rotation.order = 'YXZ';
scene.add(camera);
const mapId = Object.hasOwn(
  maps,
  new URLSearchParams(location.search).get('map'),
)
  ? new URLSearchParams(location.search).get('map')
  : 'harbor';
const selectedMap = mapInfo(mapId);
$('mapSelect').value = mapId;
$('mapDescription').textContent = selectedMap.description;
const picker = $('mapSelect');
$('mapIndex').textContent = '0' + (picker.selectedIndex + 1) + ' / 04';
const briefings = {
  relay:
    'Secure A, B and C in order. Hold each circle for 5 seconds. Enemies inside pause capture. Leaving drains progress.',
  range:
    'Practice on stationary targets. Switch weapons with 1–4 and hold right mouse to aim.',
  combat:
    'Eliminate as many opponents as possible before time expires. Respawn with full supplies.',
  survival: 'One life. No health regeneration. Stay alive until time expires.',
};
function briefing() {
  $('brief').textContent = briefings[$('mode').value];
  $('difficulty').disabled = $('mode').value === 'range';
}
const roundFields = ['mode', 'difficulty', 'duration', 'loadout'];
try {
  const saved = JSON.parse(sessionStorage.getItem('breach-mission') || '{}');
  for (const key of roundFields)
    if ([...$(key).options].some((o) => o.value === saved[key]))
      $(key).value = saved[key];
} catch {}
briefing();
$('mode').onchange = briefing;
function switchArena() {
  try {
    sessionStorage.setItem(
      'breach-mission',
      JSON.stringify(
        Object.fromEntries(roundFields.map((key) => [key, $(key).value])),
      ),
    );
  } catch {}
  const url = new URL(location.href);
  url.searchParams.set('map', picker.value);
  location.assign(url);
}
picker.onchange = switchArena;
for (const [id, step] of [
  ['prev', -1],
  ['next', 1],
])
  $(id).onclick = () => {
    picker.selectedIndex =
      (picker.selectedIndex + step + picker.length) % picker.length;
    switchArena();
  };
function page(id) {
  armory.set(id === 'armory');
  for (const button of document.querySelectorAll('[data-page]')) {
    const selected = button.dataset.page === id;
    button.setAttribute('aria-pressed', String(selected));
    $(button.dataset.page).hidden = !selected;
  }
}
for (const button of document.querySelectorAll('[data-page]'))
  button.onclick = () => page(button.dataset.page);
const map = arena(scene, mapId);
district(map, mapId);
const hudMap = tactical(scene, map);
let relay = null;
const lighting = createLighting(renderer, scene, map, mapId);
const effects = createCombatEffects(scene);
const nav = makeNavigation(map.obstacles);
const models = specs.map((s, i) => weaponModel(i));
const armory = createArmory(models, specs, scene);
models.forEach((m) => {
  camera.add(m.g);
  m.g.traverse((o) => o.layers.set(1));
});
const weaponLight = new T.HemisphereLight(0xe7efff, 0x59616b, 1.1);
weaponLight.layers.set(1);
scene.add(weaponLight);
const weaponKey = new T.DirectionalLight(0xffe5cb, 2.0);
weaponKey.position.set(-2, 4, 1);
const rimLight = new T.DirectionalLight(0xc0dcff, 1.6);
rimLight.position.set(3, 2, -4);
rimLight.layers.set(1);
camera.add(rimLight);
weaponKey.layers.set(1);
camera.add(weaponKey);
function render() {
  if (!$('menu').hidden && !$('studio').hidden) {
    armory.render(renderer);
    return;
  }
  camera.layers.set(0);
  renderer.autoClear = true;
  renderer.render(scene, camera);
  const updateShadows = renderer.shadowMap.autoUpdate;
  renderer.shadowMap.autoUpdate = false;
  renderer.autoClear = false;
  renderer.clearDepth();
  camera.layers.set(1);
  const oldFov = camera.fov;
  camera.fov = 72;
  camera.updateProjectionMatrix();
  const bg = scene.background;
  scene.background = null;
  renderer.render(scene, camera);
  scene.background = bg;
  camera.fov = oldFov;
  camera.updateProjectionMatrix();
  camera.layers.set(0);
  renderer.autoClear = true;
  renderer.shadowMap.autoUpdate = updateShadows;
}
const keys = new Set();
let movement = movementState(),
  slidePressed = false,
  jumpPressed = false,
  physicsDebt = 0;
let active = false,
  started = false,
  finished = false,
  yaw = 0,
  pitch = 0,
  health = 100,
  kills = 0,
  time = 300,
  slot = 0,
  ammo = [],
  reserve = [],
  cool = 0,
  reload = 0,
  fire = false,
  ads = false,
  vy = 0,
  slide = 0,
  recoil = 0,
  hit = 0,
  damage = 0,
  feedTime = 0;
const pos = new T.Vector3(0, 0, 36),
  vel = new T.Vector3(),
  ray = new T.Raycaster(),
  clock = new T.Clock(),
  bots = [],
  tracers = [];
let mode = 'combat',
  difficulty = 1,
  deaths = 0,
  best = 0,
  roundLength = 300,
  eye = 1.68,
  elapsed = 0,
  flashTime = 0,
  streak = 0,
  shots = 0,
  hits = 0,
  fps = 0,
  fpsTime = 0,
  frames = 0,
  uiTime = 0,
  healDelay = 0,
  mouseScale = 1,
  baseFov = 78,
  swap = 0,
  foot = 0;
let gun = gunState(),
  reloadStage = 0,
  emptyLatch = false;
const clamp = T.MathUtils.clamp;
const botMat = new T.MeshStandardMaterial({ color: 0x676956, roughness: 0.9 }),
  armor = new T.MeshStandardMaterial({ color: 0x343b35 }),
  headMat = new T.MeshStandardMaterial({ color: 0x9b927c });
// Shared low-poly geometry keeps the additional soldier detail inexpensive.
const soldierGeometries = {
  box: bevelBox(1, 1, 1),
  round: new T.SphereGeometry(1, 10, 8),
  cylinder: new T.CylinderGeometry(1, 1, 1, 8),
};
const bootMat = new T.MeshStandardMaterial({
    color: 0x252925,
    roughness: 0.95,
  }),
  fabric = new T.MeshStandardMaterial({ color: 0x7a7964, roughness: 1 }),
  visor = new T.MeshStandardMaterial({
    color: 0x242f31,
    metalness: 0.2,
    roughness: 0.35,
  });
for (const m of [botMat, armor, fabric, bootMat]) detailMaterial(m, 'cloth');
function makeBot(i) {
  const g = new T.Group();
  function part(w, h, d, x, y, z, m, head = false, parent = g, shape = 'box') {
    const o = new T.Mesh(soldierGeometries[shape], m);
    o.scale.set(w, h, d);
    o.position.set(x, y, z);
    o.userData.head = head;
    o.castShadow = true;
    parent.add(o);
    return o;
  }
  const chest = part(0.23, 0.33, 0.15, 0, 1.18, 0, botMat, false, g, 'round');
  part(0.44, 0.48, 0.33, 0, 1.2, -0.014, armor);
  part(0.35, 0.11, 0.3, 0, 0.9, 0, bootMat);
  part(0.135, 0.15, 0.125, 0, 1.6, 0, headMat, true, g, 'round');
  part(0.178, 0.145, 0.167, 0, 1.71, 0, botMat, true, g, 'round');
  part(0.27, 0.065, 0.05, 0, 1.64, -0.125, visor, true);
  part(0.16, 0.1, 0.04, 0, 1.54, -0.12, bootMat, true);
  part(0.3, 0.37, 0.15, 0, 1.18, 0.2, botMat);
  for (let j = -1; j <= 1; j++) {
    part(0.11, 0.18, 0.085, j * 0.13, 1.13, -0.21, fabric);
    part(0.11, 0.026, 0.09, j * 0.13, 1.2, -0.215, bootMat);
  }
  part(0.23, 0.07, 0.018, 0, 1.37, -0.184, fabric);
  const leg = (sign) => {
    const q = new T.Group();
    q.position.set(sign * 0.12, 0.86, 0);
    g.add(q);
    part(0.19, 0.39, 0.21, 0, -0.18, 0, botMat, false, q);
    part(0.1, 0.2, 0.075, sign * 0.09, -0.17, 0, fabric, false, q);
    const knee = new T.Group();
    knee.position.y = -0.37;
    q.add(knee);
    part(0.16, 0.36, 0.17, 0, -0.17, 0, fabric, false, knee);
    part(0.17, 0.13, 0.08, 0, 0, -0.1, armor, false, knee);
    const ankle = new T.Group();
    ankle.position.y = -0.36;
    knee.add(ankle);
    part(0.18, 0.13, 0.29, 0, -0.06, -0.055, bootMat, false, ankle);
    part(0.185, 0.035, 0.3, 0, -0.105, -0.055, bootMat, false, ankle);
    q.userData.knee = knee;
    q.userData.ankle = ankle;
    return q;
  };
  const l = leg(-1),
    r = leg(1);
  for (const sign of [-1, 1]) {
    part(0.1, 0.1, 0.11, sign * 0.255, 1.4, 0, botMat, false, g, 'round');
    part(0.16, 0.29, 0.17, sign * 0.29, 1.22, -0.045, fabric).rotation.x =
      -0.35;
    part(0.145, 0.15, 0.32, sign * 0.22, 1.1, -0.22, botMat).rotation.y =
      sign * 0.3;
    part(0.09, 0.09, 0.12, sign * 0.12, 1.12, -0.38, bootMat);
  }
  part(0.09, 0.11, 0.47, 0.1, 1.18, -0.43, bootMat);
  part(0.075, 0.085, 0.17, 0.1, 1.18, -0.74, armor);
  part(0.06, 0.18, 0.08, 0.1, 1.07, -0.44, bootMat);
  part(0.04, 0.035, 0.045, 0.1, 1.25, -0.35, armor);
  const upper = new T.Group();
  upper.position.y = 0.86;
  g.add(upper);
  for (const child of [...g.children]) {
    if (child === upper || child === l || child === r) continue;
    g.remove(child);
    child.position.y -= 0.86;
    upper.add(child);
  }
  part(0.24, 0.045, 0.055, 0, 0.51, -0.205, bootMat, false, upper);
  part(0.045, 0.18, 0.045, -0.19, 0.37, -0.18, bootMat, false, upper);
  part(0.045, 0.18, 0.045, 0.19, 0.37, -0.18, bootMat, false, upper);
  part(0.12, 0.1, 0.08, 0.18, 0.18, 0.15, fabric, false, upper);
  part(0.045, 0.2, 0.04, 0.15, 0.53, 0.11, bootMat, false, upper);
  // Decorative-only equipment and trim. These meshes cannot receive hits.
  const detail = (parent, shape, scale, pos, mat) => {
    const mesh = new T.Mesh(soldierGeometries[shape], mat);
    mesh.scale.set(...scale);
    mesh.position.set(...pos);
    mesh.raycast = () => {};
    mesh.castShadow = true;
    parent.add(mesh);
    return mesh;
  };
  const patchMat = bootMat;
  for (const sign of [-1, 1]) {
    detail(
      upper,
      'box',
      [0.08, 0.2, 0.035],
      [sign * 0.19, 0.36, -0.213],
      fabric,
    );
    detail(
      upper,
      'box',
      [0.064, 0.055, 0.027],
      [sign * 0.19, 0.43, -0.232],
      patchMat,
    );
    detail(
      upper,
      'round',
      [0.055, 0.07, 0.035],
      [sign * 0.155, 0.8, -0.105],
      visor,
    );
  }
  detail(upper, 'box', [0.16, 0.028, 0.021], [0, 0.48, -0.222], fabric);
  detail(upper, 'box', [0.22, 0.025, 0.025], [0, 0.145, -0.174], patchMat);
  for (const leg of [l, r]) {
    detail(leg, 'box', [0.11, 0.2, 0.012], [0, -0.17, -0.109], fabric);
    detail(
      leg.userData.ankle,
      'box',
      [0.16, 0.028, 0.024],
      [0, -0.036, -0.2],
      fabric,
    );
  }
  scene.add(g);
  const b = {
    g,
    l,
    r,
    upper,
    gait: gaitState(),
    hp: 100,
    cool: 1 + i * 0.2,
    respawn: 0,
    phase: i * 1.7,
    path: [],
    think: 0,
    visible: false,
    pathTime: 0,
  };
  g.traverse((o) => {
    if (o.isMesh) o.userData.bot = b;
  });
  bots.push(b);
  spawn(b);
}
function spawn(b) {
  const spots = selectedMap.spawns;
  const available = spots.filter(
    ([x, z]) =>
      !blocked(x, z, 0.45, map.obstacles) &&
      Math.hypot(x - pos.x, z - pos.z) > 12 &&
      !bots.some(
        (o) =>
          o !== b &&
          o.hp > 0 &&
          Math.hypot(x - o.g.position.x, z - o.g.position.z) < 2,
      ),
  );
  const choices = available.length
    ? available
    : spots.filter(([x, z]) => !blocked(x, z, 0.45, map.obstacles));
  const s = choices[Math.floor(Math.random() * choices.length)];
  b.g.position.set(s[0], 0, s[1]);
  b.gait = gaitState();
  b.upper.rotation.set(0, 0, 0);
  b.upper.position.z = 0;
  for (const leg of [b.l, b.r]) {
    leg.rotation.x = 0;
    leg.userData.knee.rotation.x = 0;
    leg.userData.ankle.rotation.x = 0;
  }
  b.hp = 100;
  b.g.visible = true;
  b.g.rotation.y = Math.atan2(s[0] - pos.x, s[1] - pos.z);
  b.actor?.reset();
  b.cool = 1 + Math.random();
  b.respawn = 0;
  b.path = [];
  b.pathTime = 0;
  b.think = Math.random() * 0.25;
  b.visible = false;
  b.brain = botBrain();
  b.patrol = null;
}
for (let i = 0; i < 7; i++) makeBot(i);
equipOperators(bots).catch((err) =>
  console.warn('Operator fallback active', err),
);
function ui() {
  hudMap.update(pos, yaw, relay, $('minimap').checked);
  $('boardMission').textContent = relay
    ? 'Relay · ' + relay.index + ' of 3 secured'
    : selectedMap.name;
  $('boardScore').textContent = kills;
  $('boardDeaths').textContent = deaths;
  $('boardBest').textContent = Math.max(best, kills);
  $('modeLabel').textContent = relay
    ? 'RELAY'
    : mode === 'range'
      ? 'SHOOTING RANGE'
      : mode === 'survival'
        ? 'SURVIVAL'
        : 'COMBAT TRAINING';
  $('boardAccuracy').textContent = shots
    ? Math.round((hits / shots) * 100) + '%'
    : '0%';
  $('health').textContent = Math.ceil(health);
  $('hpbar').style.width = health + '%';
  $('score').textContent = relay
    ? relay.index + ' / 3 SECURED'
    : kills + ' ELIMINATIONS';
  $('stats').textContent =
    `${shots ? Math.round((hits / shots) * 100) : 0}% ACCURACY  /  ${fps} FPS  /  ${vel.length().toFixed(1)} M/S`;
  $('streak').textContent = streak >= 3 ? `${streak} KILL STREAK` : '';
  $('weapon').textContent = specs[slot].name;
  $('ammo').innerHTML = ammo[slot] + ' <em>/ ' + reserve[slot] + '</em>';
  $('status').textContent =
    reload > 0 ? 'RELOADING…' : ammo[slot] === 0 ? 'PRESS R TO RELOAD' : '';
  $('clock').textContent =
    String(Math.floor(time / 60)).padStart(2, '0') +
    ':' +
    String(Math.floor(time % 60)).padStart(2, '0');
}
function recordKey() {
  return ['breach-record', mapId, mode, difficulty, roundLength].join('-');
}
function reset() {
  effects.clear();
  for (const t of tracers) {
    scene.remove(t.line);
    tracePool.push(t.line);
  }
  tracers.length = 0;
  health = 100;
  kills = 0;
  deaths = 0;
  mode = $('mode').value;
  relay = mode === 'relay' ? newRelay(mapId) : null;
  $('report').hidden = true;
  document.querySelector('.eyebrow').textContent = 'OPERATIONS  /  BUILD 019';
  difficulty = Number($('difficulty').value) || 1;
  roundLength = Number($('duration').value) || 300;
  time = roundLength;
  best = 0;
  try {
    best = Number(localStorage.getItem(recordKey())) || 0;
  } catch {}
  slot = Number($('loadout').value) || 0;
  ammo = specs.map((s) => s.capacity);
  reserve = specs.map((s) => s.reserve);
  pos.set(selectedMap.player[0], 0, selectedMap.player[1]);
  vel.set(0, 0, 0);
  movement = movementState();
  slidePressed = jumpPressed = false;
  physicsDebt = 0;
  vy = 0;
  eye = 1.68;
  yaw = 0;
  pitch = 0;
  cool = reload = slide = recoil = hit = damage = 0;
  gun = gunState();
  motion = motionState();
  reloadStage = 0;
  emptyLatch = false;
  bots.forEach(spawn);
  finished = false;
  started = true;
  elapsed =
    flashTime =
    streak =
    shots =
    hits =
    healDelay =
    swap =
    foot =
    feedTime =
      0;
  fire = ads = false;
  adsBlend = 0;
  inspect = 0;
  keys.clear();
  $('feed').textContent = '';
  $('damage').style.opacity = 0;
  $('hit').style.opacity = 0;
  camera.position.set(selectedMap.player[0], 1.68, selectedMap.player[1]);
  camera.rotation.set(0, 0, 0, 'YXZ');
  camera.updateMatrixWorld(true);
  models.forEach((m, i) => {
    m.g.visible = i === slot;
    m.flash.visible = false;
  });
  ui();
}
function quality() {
  const profile = lighting.apply($('quality').value);
  effects.configure(profile);
}
function end(reason) {
  if (finished) return;
  ui();
  page('deploy');
  $('restart').hidden = true;
  $('report').hidden = false;
  $('report').textContent =
    (relay ? relay.index + ' / 3 secured  ·  ' : '') +
    kills +
    ' eliminations  ·  ' +
    deaths +
    ' deaths  ·  ' +
    $('boardAccuracy').textContent +
    ' accuracy  ·  ' +
    Math.round(roundLength - time) +
    's played';
  best = Math.max(best, kills);
  try {
    localStorage.setItem(recordKey(), String(best));
  } catch {}
  finished = true;
  active = false;
  fire = ads = false;
  if (document.pointerLockElement) document.exitPointerLock();
  $('menu').hidden = false;
  $('hud').hidden = true;
  document.querySelector('.eyebrow').textContent = reason;
  $('play').textContent = 'PLAY AGAIN';
}
let adsBlend = 0;
let mouseReadyAt = 0,
  pendingX = 0,
  pendingY = 0,
  lastMouse = 0,
  inspect = 0;
function clearInput() {
  slidePressed = jumpPressed = false;
  physicsDebt = 0;
  clearMovementInput(movement);
  pendingX = pendingY = 0;
  lastMouse = 0;
  keys.clear();
  fire = ads = false;
}
async function captureMouse() {
  const canvas = renderer.domElement;
  if ($('rawInput').checked) {
    try {
      await canvas.requestPointerLock({ unadjustedMovement: true });
      return;
    } catch (e) {
      if (e?.name !== 'NotSupportedError' && !(e instanceof TypeError)) throw e;
    }
  }
  await canvas.requestPointerLock();
}
// Anchor each sleeve below the camera while wrists follow the weapon and magazine.
const elbow = new T.Vector3(),
  down = new T.Vector3(0, -1, 0),
  inverse = new T.Matrix4();
function fitSleeve(model, wrist, x) {
  const sleeve = wrist.userData.sleeve;
  wrist.updateMatrix();
  inverse.multiplyMatrices(model.g.matrix, wrist.matrix).invert();
  elbow.set(x, -0.59, -0.15).applyMatrix4(inverse).sub(sleeve.position);
  sleeve.scale.y = elbow.length() / 0.24;
  sleeve.quaternion.setFromUnitVectors(down, elbow.normalize());
}
function selectWeapon(next) {
  if (!Number.isInteger(next) || next < 0 || next >= specs.length) return;
  if (next === slot) return;
  slot = next;
  $('loadout').value = String(slot);
  reload = 0;
  gun = gunState();
  motion = motionState();
  recoil = 0;
  reloadStage = 0;
  emptyLatch = false;
  cool = 0.22;
  swap = 0.22;
  fire = false;
  flashTime = inspect = 0;
  models.forEach((m, i) => {
    m.g.visible = i === slot;
    m.flash.visible = false;
  });
  ui();
}
function applyMouse() {
  const scale = 0.0016 * mouseScale * (1 - adsBlend * (1 - specs[slot].zoom));
  yaw =
    T.MathUtils.euclideanModulo(yaw - pendingX * scale + Math.PI, 2 * Math.PI) -
    Math.PI;
  pitch = clamp(pitch - pendingY * scale, -1.52, 1.52);
  pendingX = pendingY = 0;
  camera.rotation.set(pitch, yaw, 0, 'YXZ');
}
$('play').disabled = false;
$('play').textContent = 'DEPLOY';
$('play').onclick = () => {
  if (!started || finished) reset();
  else selectWeapon(Number($('loadout').value));
  quality();
  try {
    const p = captureMouse();
    if (p?.catch)
      p.catch(() => {
        $('error').textContent = 'Click Deploy again to allow mouse capture.';
      });
  } catch {
    $('error').textContent = 'Mouse capture unavailable.';
  }
};
$('quality').onchange = quality;
$('restart').onclick = () => {
  reset();
  $('play').click();
};
document.addEventListener('pointerlockchange', () => {
  active = document.pointerLockElement === renderer.domElement && !finished;
  $('board').hidden = true;
  $('restart').hidden = !started || finished;
  $('menu').hidden = active;
  $('hud').hidden = !active;
  clearInput();
  if (!active) {
    if (!finished) {
      page('deploy');
      $('play').textContent = started ? 'RESUME' : 'DEPLOY';
      $('report').hidden = false;
      $('report').textContent =
        'Paused. Restart to apply mission, difficulty or duration changes. Changing arenas ends this round.';
    }
  } else {
    $('report').hidden = true;
    mouseReadyAt = performance.now() + 180;
    $('error').textContent = '';
  }
});
document.addEventListener('mousemove', (e) => {
  if (
    !active ||
    document.pointerLockElement !== renderer.domElement ||
    performance.now() < mouseReadyAt
  )
    return;
  const now = performance.now(),
    dx = e.movementX,
    dy = e.movementY;
  if (
    !Number.isFinite(dx) ||
    !Number.isFinite(dy) ||
    Math.abs(dx) > 180 ||
    Math.abs(dy) > 180
  )
    return;
  lastMouse = now;
  pendingX += dx;
  pendingY += dy;
});
document.addEventListener('keydown', (e) => {
  if (!active) return;
  keys.add(e.code);
  if (e.code === 'Space' && !e.repeat) jumpPressed = true;
  if (
    [
      'Space',
      'Tab',
      'ArrowUp',
      'ArrowDown',
      'ControlLeft',
      'ControlRight',
    ].includes(e.code)
  )
    e.preventDefault();
  if (e.code === 'KeyR' && !e.repeat) beginReload();
  if (/^(Digit|Numpad)[1-4]$/.test(e.code) && !e.repeat)
    selectWeapon(Number(e.code.slice(-1)) - 1);
  if (e.code === 'KeyQ' && !e.repeat) selectWeapon((slot + 1) % specs.length);
  if (e.code === 'KeyF' && !e.repeat && !reload) inspect = 1.3;
  if (e.code === 'Tab') $('board').hidden = false;
  if (['KeyC', 'ControlLeft', 'ControlRight'].includes(e.code) && !e.repeat)
    slidePressed = true;
});
document.addEventListener(
  'wheel',
  (e) => {
    if (!active || !e.deltaY) return;
    e.preventDefault();
    if (performance.now() - wheelAt < 180) return;
    wheelAt = performance.now();
    selectWeapon((slot + (e.deltaY > 0 ? 1 : specs.length - 1)) % specs.length);
  },
  { passive: false },
);
let wheelAt = 0;
document.addEventListener('keyup', (e) => {
  keys.delete(e.code);
  if (e.code === 'Tab') $('board').hidden = true;
});
document.addEventListener('mousedown', (e) => {
  if (!active) return;
  if (e.button === 0) {
    applyMouse();
    inspect = 0;
    fire = true;
    shoot();
  }
  if (e.button === 2) {
    ads = true;
    inspect = 0;
  }
});
document.addEventListener('mouseup', (e) => {
  if (e.button === 0) {
    fire = false;
    emptyLatch = false;
  }
  if (e.button === 2) ads = false;
});
document.addEventListener('contextmenu', (e) => e.preventDefault());
window.addEventListener('blur', () => {
  clearInput();
  $('board').hidden = true;
  if (active) document.exitPointerLock();
});
window.addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});
function addFeed(text) {
  const item = document.createElement('div');
  item.textContent = text;
  $('feed').prepend(item);
  while ($('feed').children.length > 4) $('feed').lastChild.remove();
}
function beginReload() {
  if (!reload && ammo[slot] < specs[slot].capacity && reserve[slot] > 0) {
    reload = specs[slot].reload;
    reloadStage = 0;
    inspect = 0;
    sound('reload');
    ui();
  }
}
const tracePool = [];
function trace(a, b, color = 0xffdca3) {
  const line =
    tracePool.pop() ||
    new T.Line(
      new T.BufferGeometry().setAttribute(
        'position',
        new T.BufferAttribute(new Float32Array(6), 3),
      ),
      new T.LineBasicMaterial({ transparent: true, opacity: 0.8 }),
    );
  const attr = line.geometry.attributes.position;
  attr.setXYZ(0, a.x, a.y, a.z);
  attr.setXYZ(1, b.x, b.y, b.z);
  attr.needsUpdate = true;
  line.frustumCulled = false;
  line.material.color.setHex(color);
  scene.add(line);
  tracers.push({ line, t: 0.055 });
}
function shoot() {
  if (!active || cool > 0 || reload > 0 || swap > 0) return;
  inspect = 0;
  if (ammo[slot] <= 0) {
    if (!emptyLatch) {
      sound('empty');
      emptyLatch = true;
    }
    beginReload();
    return;
  }
  const s = specs[slot];
  ammo[slot]--;
  shots++;
  cool = s.interval;
  flashTime = 0.035;
  const spread = shotCone(gun, slot, adsBlend, vel.length(), pos.y > 0.001);
  const impulse = shotImpulse(gun, slot, adsBlend);
  recoil = gun.kick;
  camera.updateMatrixWorld(true);
  scene.updateMatrixWorld(true);
  sound(['ar', 'pistol', 'smg', 'dmr'][slot]);
  models[slot].flash.visible = true;
  const [sx, sy] = sampleCone(spread, Math.random(), Math.random());
  ray.setFromCamera(new T.Vector2(sx, sy), camera);
  const targets = map.hitMeshes.concat(
    bots.filter((b) => b.hp > 0).map((b) => b.g),
  );
  const result = ray.intersectObjects(targets, true)[0];
  const end = result ? result.point : ray.ray.at(100, new T.Vector3());
  const origin = models[slot].flash.getWorldPosition(new T.Vector3());
  trace(origin, end);
  if (result?.object.userData.bot) {
    const b = result.object.userData.bot;
    const head = result.object.userData.head;
    hits++;
    b.actor?.hit();
    b.hp -= s.damage * (head ? 2 : 1);
    hit = 0.16;
    $('hit').style.color = head ? '#ffd36b' : 'white';
    sound(head ? 'head' : 'hit');
    if (b.hp <= 0) {
      if (b.actor) b.actor.die();
      else b.g.visible = false;
      b.respawn = 2.5;
      kills++;
      streak++;
      addFeed(head ? 'HEADSHOT • +150' : 'TARGET DOWN • +100');
      feedTime = 2;
      sound('kill');
    }
  } else if (result) effects.impact(result);
  pitch = clamp(pitch + impulse.pitch, -1.52, 1.52);
  yaw =
    T.MathUtils.euclideanModulo(yaw + impulse.yaw + Math.PI, 2 * Math.PI) -
    Math.PI;
  camera.rotation.set(pitch, yaw, 0, 'YXZ');
  ui();
}
function move(dt) {
  const crouch =
    keys.has('KeyC') || keys.has('ControlLeft') || keys.has('ControlRight');
  const sprint =
    (keys.has('ShiftLeft') || keys.has('ShiftRight')) && !ads && !crouch;
  let x = Number(keys.has('KeyD')) - Number(keys.has('KeyA')),
    z = Number(keys.has('KeyS')) - Number(keys.has('KeyW'));
  const wx = x * Math.cos(yaw) + z * Math.sin(yaw),
    wz = z * Math.cos(yaw) - x * Math.sin(yaw);
  const h = 1 / 120;
  physicsDebt = Math.min(physicsDebt + dt, 0.1);
  while (physicsDebt >= h - 1e-9) {
    physicsDebt = Math.max(0, physicsDebt - h);
    const grounded = pos.y <= 0.001;
    stepMovement(
      movement,
      {
        x: wx,
        z: wz,
        crouch,
        sprint,
        ads,
        jump: keys.has('Space'),
        jumpPressed,
        slidePressed,
        autoHop: $('autoHop').checked,
      },
      grounded,
      h,
    );
    slidePressed = jumpPressed = false;
    integratePosition(movement, pos, h, (x, z, y) =>
      blocked(x, z, 0.35, map.obstacles, y),
    );
  }
  vel.set(movement.vx, 0, movement.vz);
  slide = movement.slide;
  vy = movement.vy;
  const grounded = pos.y <= 0.001;
  eye = T.MathUtils.lerp(
    eye,
    slide > 0 ? 0.88 : crouch ? 1.12 : 1.68,
    1 - Math.exp(-dt * 14),
  );
  const bob =
    grounded && slide <= 0 && $('bob').checked
      ? Math.sin(elapsed * 10) * Math.min(vel.length() * 0.002, 0.017)
      : 0;
  camera.position.set(pos.x, pos.y + eye + bob, pos.z);
  camera.rotation.set(pitch, yaw, 0, 'YXZ');
  const aiming = ads && reload <= 0 && swap <= 0 && inspect <= 0;
  adsBlend = T.MathUtils.lerp(adsBlend, aiming ? 1 : 0, 1 - Math.exp(-dt * 20));
  if (Math.abs(adsBlend - (aiming ? 1 : 0)) < 0.002) adsBlend = aiming ? 1 : 0;
  const fov = aiming
    ? baseFov * specs[slot].zoom
    : baseFov +
      ($('speedFov').checked
        ? Math.min(8, Math.max(0, vel.length() - 6) * 0.8)
        : 0);
  camera.fov = T.MathUtils.lerp(camera.fov, fov, 1 - Math.exp(-dt * 15));
  camera.updateProjectionMatrix();
  advanceGun(gun, dt, slot);
  recoil = gun.kick;
  advanceMotion(
    motion,
    dt,
    vel.length(),
    sprint && !ads,
    slide > 0,
    grounded,
    vy,
  );
  models.forEach((m, i) => {
    m.g.visible = i === slot;
    if (i !== slot) {
      m.flash.visible = false;
      return;
    }
    const pose = adsPose(i, adsBlend, recoil),
      hip = 1 - adsBlend;
    const progress = reload > 0 ? 1 - reload / specs[i].reload : 0;
    const rp = reloadPose(progress),
      hands = handling(progress, i);
    const checking = inspect > 0 ? 1 - inspect / 1.3 : 0;
    const offsets = handlingOffsets(
      motion,
      i,
      adsBlend,
      hands.turn,
      checking,
      swap,
      recoil,
    );
    const fingers = fingerPose(progress, recoil);
    const sway = Math.sin(elapsed * 2.2) * 0.0035;
    m.g.position.set(
      pose.x + (sway + gun.side) * hip - hands.turn * 0.085 + offsets.x,
      pose.y +
        hands.turn * 0.115 +
        bob * 0.7 * hip +
        offsets.y +
        fingers.seat * 0.015,
      pose.z - hands.turn * 0.09 + offsets.z,
    );
    m.g.rotation.set(
      pose.rotationX + hands.turn * 0.17 + offsets.pitch,
      offsets.yaw + hands.turn * 0.24,
      offsets.roll - hands.turn * hands.angle,
    );
    m.firingHand.userData.flex(0, fingers.trigger);
    m.supportHand.userData.flex(fingers.open, 0);
    m.reticle.visible = adsBlend > 0.86 && !reload && !inspect;
    m.mag.position.y = m.mag.userData.homeY - hands.pull * hands.travel;
    m.mag.position.x =
      -hands.pull *
      (0.072 + 0.043 * T.MathUtils.smoothstep(progress, 0.33, 0.51));
    const stow =
      Math.exp(-Math.pow((progress - 0.417) / 0.079, 2)) * hands.pull;
    m.mag.position.y -= 0.345 * stow;
    m.mag.visible = true;
    m.mag.rotation.y = hands.pull * 0.26;
    m.mag.rotation.z = hands.pull * 0.19;
    m.bolt.position.z =
      m.bolt.userData.homeZ +
      Math.min(0.065, recoil * (i === 1 ? 1.45 : 0.6) + rp.bolt * 0.064);
    m.supportHand.rotation.z = hands.grip * 0.38;
    const hand = m.supportHand;
    hand.position.copy(hand.userData.home);
    if (hands.grip) {
      hand.position.x +=
        (m.mag.position.x - 0.054 - hand.position.x) * hands.grip;
      hand.position.y +=
        (m.mag.position.y - 0.02 - hand.position.y) * hands.grip;
      hand.position.z +=
        (m.mag.position.z + 0.035 - hand.position.z) * hands.grip;
    }
    hand.rotation.x = hand.userData.homeRotation + hands.grip * 0.25;
    m.g.updateMatrix();
    fitSleeve(m, m.supportHand, -0.21);
    fitSleeve(m, m.firingHand, 0.42);
    m.flash.visible = flashTime > 0;
  });
  $('movementLabel').textContent =
    slide > 0
      ? 'SLIDING'
      : !grounded
        ? 'AIR STRAFE · ' + movement.hops + ' HOPS'
        : crouch
          ? 'CROUCHED'
          : sprint
            ? 'SPRINTING'
            : '';
  $('cross').style.opacity = String(1 - adsBlend);
  $('cross').style.setProperty(
    '--gap',
    `${9 + Math.min(9, vel.length()) + gun.bloom * 600}px`,
  );
  if (grounded && vel.length() > 1.5) {
    foot -= dt;
    if (foot <= 0) {
      sound('step');
      foot = sprint ? 0.28 : 0.42;
    }
  } else foot = 0;
}
function respawnPlayer() {
  if (relay) relay.progress = 0;
  deaths++;
  streak = 0;
  health = 100;
  healDelay = 2;
  damage = 0;
  pos.set(selectedMap.player[0], 0, selectedMap.player[1]);
  vel.set(0, 0, 0);
  movement = movementState();
  slidePressed = jumpPressed = false;
  physicsDebt = 0;
  vy = slide = 0;
  ammo = specs.map((s) => s.capacity);
  reserve = specs.map((s) => s.reserve);
  reload = 0;
  gun = gunState();
  motion = motionState();
  recoil = 0;
  reloadStage = 0;
  emptyLatch = false;
  cool = 0.35;
  fire = ads = false;
  adsBlend = 0;
  camera.position.set(pos.x, 1.68, pos.z);
  bots.forEach(spawn);
  addFeed('REDEPLOYED');
  feedTime = 2;
}
function botTick(dt) {
  const profile = botProfile(difficulty);
  for (const b of bots) {
    if (b.hp <= 0) {
      b.actor?.tick(dt);
      b.respawn -= dt;
      if (b.respawn <= 0) spawn(b);
      continue;
    }
    const p = b.g.position,
      dx = pos.x - p.x,
      dz = pos.z - p.z,
      dist = Math.hypot(dx, dz);
    b.think -= dt;
    b.pathTime -= dt;
    const origin = new T.Vector3(p.x, 1.4, p.z),
      target = camera.position.clone();
    function canSee() {
      if (dist > profile.range) return false;
      const direction = target.clone().sub(origin),
        range = direction.length();
      if (range < 0.01) return true;
      ray.set(origin, direction.normalize());
      const wall = ray.intersectObjects(map.hitMeshes, false)[0];
      return !wall || wall.distance >= range;
    }
    if (b.think <= 0) {
      b.think = 0.1 + Math.random() * 0.09;
      b.visible = canSee();
      if (b.visible) {
        b.path = [];
        b.pathTime = 0;
      }
    }
    perceive(b.brain, dt, b.visible, pos.x, pos.z);
    let angle = Math.atan2(dz, dx);
    const choice = tactic(
      b.brain,
      dt,
      b.visible,
      dist,
      angle,
      b.hp,
      profile,
      Math.random(),
    );
    angle = choice.angle;
    let speed = choice.speed;
    if (!b.visible) {
      if (!b.patrol || Math.hypot(p.x - b.patrol[0], p.z - b.patrol[1]) < 2)
        b.patrol =
          selectedMap.spawns[
            Math.floor(Math.random() * selectedMap.spawns.length)
          ];
      const defend = relay && bots.indexOf(b) < 3;
      const goal = defend
        ? relay.points[relay.index]
        : b.brain.last || b.patrol;
      if (b.pathTime <= 0) {
        b.path = nav.path(p.x, p.z, ...goal);
        b.pathTime = 0.65 + Math.random() * 0.25;
      }
      while (
        b.path.length &&
        Math.hypot(p.x - b.path[0][0], p.z - b.path[0][1]) < 0.8
      )
        b.path.shift();
      const waypoint = b.path[0] || goal;
      angle = Math.atan2(waypoint[1] - p.z, waypoint[0] - p.x);
      if (Math.hypot(p.x - goal[0], p.z - goal[1]) < 1) speed = 0;
    }
    const step = speed * dt;
    let moved = false;
    for (const a of [
      angle,
      angle + 0.55,
      angle - 0.55,
      angle + 1.2,
      angle - 1.2,
    ]) {
      const nx = p.x + Math.cos(a) * step,
        nz = p.z + Math.sin(a) * step;
      if (
        !blocked(nx, nz, 0.35, map.obstacles) &&
        Math.hypot(nx - pos.x, nz - pos.z) > 1.5 &&
        !bots.some(
          (o) =>
            o !== b &&
            o.hp > 0 &&
            Math.hypot(nx - o.g.position.x, nz - o.g.position.z) < 0.8,
        )
      ) {
        p.x = nx;
        p.z = nz;
        moved = step > 0;
        break;
      }
    }
    if (!moved && step > 0) b.pathTime = Math.min(b.pathTime, 0.12);
    const heading = b.visible
      ? Math.atan2(-dx, -dz)
      : Math.atan2(-Math.cos(angle), -Math.sin(angle));
    const turn =
      T.MathUtils.euclideanModulo(
        heading - b.g.rotation.y + Math.PI,
        2 * Math.PI,
      ) - Math.PI;
    b.g.rotation.y += turn * Math.min(1, dt * 12);
    const pose = advanceGait(b.gait, dt, moved ? speed : 0);
    for (const [leg, a] of [
      [b.l, pose.left],
      [b.r, pose.right],
    ]) {
      leg.rotation.x = a.hip;
      leg.userData.knee.rotation.x = a.knee;
      leg.userData.ankle.rotation.x = a.ankle;
    }
    if (b.actor) b.actor.tick(dt, moved ? speed : 0, b.gait.recoil);
    else b.g.position.y = pose.bob + 0.018;
    b.upper.rotation.x = pose.lean;
    b.upper.rotation.y = pose.twist;
    b.upper.position.z = pose.recoil;
    if (b.visible && b.brain.cool <= dt && b.brain.seen >= profile.reaction) {
      origin.set(p.x, 1.4, p.z);
      if (!canSee()) {
        b.visible = false;
        perceive(b.brain, 0, false, pos.x, pos.z);
      }
    }
    const shot = fireDecision(
      b.brain,
      dt,
      b.visible,
      dist,
      profile,
      Math.random(),
    );
    if (shot) {
      b.gait.recoil = 1;
      b.actor?.fire();
      const end = target.clone();
      if (!shot.hit) {
        end.x += (Math.random() < 0.5 ? -1 : 1) * (1 + Math.random());
        end.y += 0.5 + Math.random();
      }
      const direction = end.clone().sub(origin),
        range = direction.length();
      ray.set(origin, direction.normalize());
      const wall = ray.intersectObjects(map.hitMeshes, false)[0];
      trace(origin, wall && wall.distance < range ? wall.point : end, 0xff946b);
      if (shot.hit && (!wall || wall.distance >= range)) {
        health = Math.max(0, health - shot.damage);
        damage = 0.25;
        healDelay = 5;
        if (!health) {
          if (mode === 'survival') {
            deaths++;
            endRoundBot();
          } else respawnPlayer();
          break;
        }
      }
    }
  }
}
function endRoundBot() {
  end('ELIMINATED');
}

reset();
started = false;
camera.position.set(-9, 5.4, 33);
camera.lookAt(7, 4, -17);
hudMap.update(pos, yaw, null, false);
models.forEach((m) => (m.g.visible = false));
function frame() {
  requestAnimationFrame(frame);
  const real = clock.getDelta(),
    dt = Math.min(real, 0.05);
  frames++;
  fpsTime += real;
  if (fpsTime >= 1) {
    fps = Math.round(frames / fpsTime);
    fpsTime = frames = 0;
  }
  if (active) {
    applyMouse();
    inspect = Math.max(0, inspect - dt);
    elapsed += dt;
    time = Math.max(0, time - real);
    if (time <= 0) {
      end(
        relay
          ? 'RELAY TIMED OUT'
          : mode === 'survival'
            ? 'SURVIVED'
            : 'ROUND COMPLETE',
      );
      render();
      return;
    }
    flashTime = Math.max(0, flashTime - dt);
    swap = Math.max(0, swap - dt);
    healDelay = Math.max(0, healDelay - dt);
    if (!healDelay && mode !== 'survival')
      health = Math.min(100, health + dt * 8);
    cool = Math.max(0, cool - dt);
    if (reload > 0) {
      reload -= dt;
      const progress = 1 - reload / specs[slot].reload;
      const marks = [0.18, 0.65, 0.76];
      const sounds = ['magout', 'magin', 'bolt'];
      while (reloadStage < marks.length && progress >= marks[reloadStage])
        sound(sounds[reloadStage++]);
      if (reload <= 0) {
        reload = 0;
        [ammo[slot], reserve[slot]] = transferAmmo(
          ammo[slot],
          reserve[slot],
          specs[slot].capacity,
        );
        emptyLatch = false;
      }
    }
    move(dt);
    if (fire && specs[slot].auto) shoot();
    if (
      relay &&
      advanceRelay(
        relay,
        real,
        pos,
        bots.filter((b) => b.hp > 0).map((b) => b.g.position),
      )
    ) {
      if (relay.done) {
        end('RELAY SECURED');
        render();
        return;
      }
      addFeed(names[relay.index - 1].toUpperCase() + ' SECURED');
      feedTime = 3;
      for (const b of bots) {
        b.pathTime = 0;
        b.path = [];
      }
      ui();
    }
    if (mode !== 'range') botTick(dt);
    else
      for (const b of bots) {
        if (b.hp <= 0) {
          b.actor?.tick(dt);
          b.respawn -= dt;
          if (b.respawn <= 0) spawn(b);
        } else b.actor?.tick(dt);
      }
    hit = Math.max(0, hit - dt);
    damage = Math.max(0, damage - dt);
    feedTime -= dt;
    $('hit').style.opacity = hit > 0 ? 1 : 0;
    $('damage').style.opacity = damage * 3;
    if (feedTime <= 0) $('feed').replaceChildren();
    uiTime += dt;
    if (uiTime > 0.09) {
      ui();
      uiTime = 0;
    }
  }
  for (let i = tracers.length - 1; i >= 0; i--) {
    const t = tracers[i];
    t.t -= dt;
    if (t.t <= 0) {
      scene.remove(t.line);
      if (tracePool.length < 64) tracePool.push(t.line);
      else {
        t.line.geometry.dispose();
        t.line.material.dispose();
      }
      tracers.splice(i, 1);
    }
  }
  effects.tick(dt);
  render();
}

function readSettings() {
  setVolume(Number($('volume').value) / 100);
  mouseScale = Number($('sensitivity').value) / 100;
  baseFov = Number($('fov').value);
  try {
    localStorage.setItem(
      'breach-settings-v2',
      JSON.stringify({
        volume: Number($('volume').value),
        sensitivity: mouseScale * 100,
        fov: baseFov,
        quality: $('quality').value,
        minimap: $('minimap').checked,
        bob: $('bob').checked,
        rawInput: $('rawInput').checked,
        autoHop: $('autoHop').checked,
        speedFov: $('speedFov').checked,
      }),
    );
  } catch {}
  $('sensValue').textContent = mouseScale.toFixed(2);
  $('fovValue').textContent = baseFov;
}
try {
  const saved = JSON.parse(localStorage.getItem('breach-settings-v2') || '{}');
  for (const id of ['sensitivity', 'fov', 'quality', 'volume'])
    if (saved[id] != null) $(id).value = saved[id];
  for (const id of ['autoHop', 'speedFov', 'minimap', 'bob', 'rawInput'])
    if (typeof saved[id] === 'boolean') $(id).checked = saved[id];
} catch {}
if (!$('quality').value) $('quality').value = 'high';
for (const id of ['sensitivity', 'fov', 'volume'])
  $(id).addEventListener('input', readSettings);
$('quality').addEventListener('change', readSettings);
for (const id of ['autoHop', 'speedFov', 'minimap', 'bob', 'rawInput'])
  $(id).addEventListener('change', readSettings);
readSettings();
quality();

frame();
