import * as T from 'three';
import { GLTFLoader } from '../vendor/loaders/GLTFLoader.js';
import { clone } from '../vendor/utils/SkeletonUtils.js';
import { batchRigid } from './weapon-batch.mjs?v=019';

const dummy = new T.MeshBasicMaterial({ visible: false });
const sphere = new T.SphereGeometry(1, 10, 8);
const metal = new T.MeshStandardMaterial({
  color: 0x292c30,
  metalness: 0.46,
  roughness: 0.5,
});
const stock = new T.MeshStandardMaterial({ color: 0x50493c, roughness: 0.7 });
function carbine() {
  const root = new T.Group();
  for (const [x, y, z, w, h, d, m] of [
    [0, 0, 0, 0.075, 0.1, 0.35, metal],
    [0, -0.02, -0.24, 0.062, 0.1, 0.17, stock],
    [0, 0.004, 0.24, 0.068, 0.073, 0.19, stock],
    [0, 0, 0.378, 0.029, 0.028, 0.14, metal],
    [0, -0.095, 0.045, 0.06, 0.12, 0.08, metal],
    [0, 0.072, -0.05, 0.05, 0.055, 0.086, metal],
    [0, -0.08, -0.08, 0.046, 0.096, 0.05, stock],
  ]) {
    const o = new T.Mesh(new T.BoxGeometry(w, h, d), m);
    o.position.set(x, y, z);
    root.add(o);
  }
  batchRigid(root);
  root.traverse((o) => {
    if (o.isMesh) {
      o.raycast = () => {};
      o.castShadow = true;
    }
  });
  return root;
}
const rifle = carbine();
function build(asset, b) {
  const root = clone(asset.scene);
  root.rotation.y = Math.PI;
  const bone = (name) => root.getObjectByName(name);
  const mixer = new T.AnimationMixer(root);
  const clips = Object.fromEntries(
    asset.animations
      .filter((c) => ['idle-subtle', 'walk', 'jog', 'death-d'].includes(c.name))
      .map((c) => [c.name, mixer.clipAction(c)]),
  );
  const fall = clips['death-d'];
  fall.setLoop(T.LoopOnce, 1);
  fall.clampWhenFinished = true;
  root.traverse((o) => {
    if (o.isSkinnedMesh) {
      o.castShadow = true;
      o.receiveShadow = true;
      o.frustumCulled = false;
      o.raycast = () => {};
    }
  });
  function zone(parent, center, scale, head = false) {
    const mesh = new T.Mesh(sphere, dummy);
    mesh.position.set(...center);
    mesh.scale.set(...scale);
    mesh.userData.bot = b;
    mesh.userData.head = head;
    mesh.visible = false;
    bone(parent).add(mesh);
  }
  zone('Head', [0, 0.072, 0], [0.154, 0.165, 0.16], true);
  zone('Chest', [0, 0.05, 0], [0.272, 0.275, 0.215]);
  zone('Spine', [0, -0.063, 0], [0.234, 0.25, 0.188]);
  const arms = [];
  for (const side of ['Left', 'Right']) {
    const sign = side === 'Left' ? 1 : -1;
    zone(side + 'UpperLeg', [0, -0.16, 0], [0.114, 0.241, 0.13]);
    zone(side + 'LowerLeg', [0, -0.185, 0], [0.096, 0.25, 0.116]);
    zone(side + 'UpperArm', [0, -0.14, 0], [0.102, 0.205, 0.112]);
    zone(side + 'LowerArm', [0, -0.1, 0], [0.092, 0.169, 0.094]);
    const upper = bone(side + 'UpperArm'),
      lower = bone(side + 'LowerArm'),
      hand = bone(side + 'Hand');
    const q = new T.Quaternion().setFromUnitVectors(
      lower.position.clone().normalize(),
      new T.Vector3(
        side === 'Left' ? -0.135 : -0.012,
        side === 'Left' ? -0.032 : -0.118,
        0.26,
      ).normalize(),
    );
    const fore = new T.Quaternion().setFromUnitVectors(
      hand.position.clone().normalize(),
      new T.Vector3(-sign * 0.73, 0.63, side === 'Left' ? 0.88 : 0.33)
        .normalize()
        .applyQuaternion(q.clone().invert()),
    );
    arms.push({ upper, lower, hand, q, fore });
  }
  const gun = rifle.clone();
  gun.children.forEach((o) => (o.raycast = () => {}));
  bone('Chest').add(gun);
  const body = bone('Chest');
  const burst = new T.Mesh(
    new T.OctahedronGeometry(0.06),
    new T.MeshBasicMaterial({ color: 0xffd593, toneMapped: false }),
  );
  burst.position.z = 0.49;
  burst.scale.set(0.75, 0.75, 1.8);
  burst.raycast = () => {};
  burst.visible = false;
  gun.add(burst);
  let flashTime = 0;
  let current = null,
    dead = false,
    blend = 0,
    flinch = 0;
  function switchTo(next) {
    if (current === next) return;
    if (current) current.fadeOut(0.14);
    current = next;
    current.reset().fadeIn(0.14).play();
  }
  function tick(dt, speed = 0, kick = 0) {
    if (!dead) {
      switchTo(
        speed < 0.2
          ? clips['idle-subtle']
          : speed < 2.6
            ? clips.walk
            : clips.jog,
      );
      current.timeScale =
        speed < 0.2
          ? 1
          : T.MathUtils.clamp(speed / (speed < 2.6 ? 1.65 : 3.2), 0.78, 1.38);
    }
    mixer.update(dt);
    flashTime = Math.max(0, flashTime - dt);
    burst.visible = flashTime > 0 && !dead;
    flinch = Math.max(0, flinch - dt * 6);
    blend = dead ? Math.max(0, blend - dt * 4) : 1;
    for (const a of arms) {
      a.upper.quaternion.slerp(a.q, blend);
      a.lower.quaternion.slerp(a.fore, blend);
      a.hand.quaternion.slerp(identity, blend);
    }
    if (!dead) {
      body.rotation.x -= flinch * 0.16 + kick * 0.06;
      gun.position.set(-0.065, 0.121, 0.304 - kick * 0.045);
      gun.rotation.set(-kick * 0.12, 0.17, 0);
    } else {
      gun.rotation.x += dt * 3;
      gun.position.y -= dt * 0.7;
      gun.visible = blend > 0.28;
    }
  }
  function reset() {
    dead = false;
    flinch = 0;
    flashTime = 0;
    gun.visible = true;
    mixer.stopAllAction();
    current = clips['idle-subtle'];
    current.reset().play();
    current.time = b.phase % current.getClip().duration;
    tick(0);
  }
  const identity = new T.Quaternion();
  reset();
  // Detach the fallback as a unit. Its hit geometry must not participate after loading.
  b.g.clear();
  b.g.add(root);
  b.g.position.y = 0;
  b.actor = {
    tick,
    reset,
    fire() {
      flashTime = 0.048;
      burst.visible = true;
    },
    hit() {
      flinch = 1;
    },
    die() {
      dead = true;
      switchTo(fall);
    },
    root,
  };
  if (b.hp <= 0) b.actor.die();
}
export async function equipOperators(bots) {
  const asset = await new GLTFLoader().loadAsync(
    new URL('../assets/models/operator.glb', import.meta.url).href,
  );
  for (const b of bots) build(asset, b);
}
