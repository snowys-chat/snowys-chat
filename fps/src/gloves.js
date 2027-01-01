import * as T from 'three';
import { loft } from './visuals.js?v=019';
import { applyMaterial } from './materials.js?v=019';
import { mergeGeometries } from '../vendor/utils/BufferGeometryUtils.js';
const hide = applyMaterial(
  new T.MeshStandardMaterial({ color: 0x797772 }),
  'hide',
  { normal: 0.5, roughness: 0.91 },
);
const sleeveFabric = applyMaterial(
  new T.MeshStandardMaterial({ color: 0xb1a376 }),
  'weave',
  { repeat: [2, 2], normal: 0.42 },
);
const pads = new T.MeshStandardMaterial({ color: 0x292c26, roughness: 0.7 });
const seams = new T.MeshStandardMaterial({ color: 0x948763, roughness: 0.95 });
const v = (...p) => new T.Vector3(...p);
function rounded(parent, material, x, y, z, w, h, d) {
  const obj = new T.Mesh(new T.SphereGeometry(1, 14, 10), material);
  obj.scale.set(w, h, d);
  obj.position.set(x, y, z);
  parent.add(obj);
  return obj;
}
// One skinned draw for five digits. Each chain rotates at its knuckle and two flexion joints.
function digits(side, support) {
  const base = new T.Bone(),
    bones = [base],
    pieces = [],
    chains = [];
  for (let finger = 0; finger < 5; finger++) {
    const thumb = finger === 4,
      z = (finger - 1.5) * 0.026;
    const span = [1, 1.04, 0.97, 0.84][finger] || 1;
    const bend = support ? 0.063 : 0.074;
    const path = thumb
      ? [
          v(0, 0.008, 0.035),
          v(-side * 0.006, 0.052, 0.012),
          v(-side * 0.017, 0.066, -0.038),
          v(-side * 0.028, 0.069, -0.072),
        ]
      : [
          v(0, -0.017, z),
          v(-side * 0.023, -0.049, z),
          v(-side * bend * span, -0.054, z),
          v(-side * (bend + 0.019) * span, -0.02, z),
        ];
    if (!support && !thumb)
      for (const p of path) {
        const y = p.y;
        p.y = p.z;
        p.z = y;
      }
    const chain = [];
    let parent = base;
    for (let j = 0; j < 3; j++) {
      const bone = new T.Bone();
      bone.name = 'digit_' + finger + '_' + j;
      bone.position.copy(path[j]);
      if (j) bone.position.sub(path[j - 1]);
      parent.add(bone);
      parent = bone;
      chain.push(bone);
      bones.push(bone);
    }
    chains.push(chain);
    const curve = new T.CatmullRomCurve3(path),
      g = new T.TubeGeometry(
        curve,
        18,
        thumb ? 0.018 : 0.014 * span,
        10,
        false,
      );
    const ids = [],
      weights = [];
    for (let j = 0; j <= 18; j++) {
      const param = curve.getUtoTmapping(j / 18) * 3;
      const f = Math.min(2, Math.max(0, param - 0.5)),
        k = Math.floor(f),
        id = 1 + finger * 3 + k;
      const mid = curve.getPointAt(j / 18);
      for (let a = 0; a < 11; a++) {
        const i = j * 11 + a;
        const pos = v().fromBufferAttribute(g.attributes.position, i);
        // Taper seams and close the fingertip.
        const taper =
          j === 18
            ? 0.015
            : j === 17
              ? 0.79
              : 1 - 0.095 * Math.pow(Math.cos(Math.PI * param), 8);
        pos.lerp(mid, 1 - taper);
        g.attributes.position.setXYZ(i, pos.x, pos.y, pos.z);
        ids.push(id, k < 2 ? id + 1 : id, 0, 0);
        weights.push(1 - (f - k), f - k, 0, 0);
      }
    }
    g.setAttribute('skinIndex', new T.Uint16BufferAttribute(ids, 4));
    g.setAttribute('skinWeight', new T.Float32BufferAttribute(weights, 4));
    pieces.push(g);
  }
  const mesh = new T.SkinnedMesh(mergeGeometries(pieces), hide);
  mesh.add(base);
  mesh.bind(new T.Skeleton(bones));
  mesh.frustumCulled = false;
  mesh.userData.flex = (open, trigger) => {
    for (let j = 0; j < 5; j++) {
      const flex =
        j === 4
          ? open * 0.22
          : open * (0.55 + 0.05 * j) - (j === 0 ? trigger * 0.21 : 0);
      for (const [i, b] of chains[j].entries()) {
        const angle = side * flex * (i === 0 ? 0.55 : 1);
        if (support || j === 4) b.rotation.z = angle;
        else b.rotation.y = -angle;
      }
    }
  };
  return mesh;
}
export function glove(g, box, x, y, z, rot, support) {
  const root = new T.Group(),
    side = support ? -1 : 1;
  root.position.set(x, y, z);
  root.rotation.x = rot;
  g.add(root);
  rounded(root, hide, 0, 0, 0.005, 0.034, 0.054, 0.068);
  const fingers = digits(side, support);
  root.add(fingers);
  root.userData.flex = fingers.userData.flex;
  rounded(root, pads, side * 0.021, 0.004, -0.007, 0.019, 0.047, 0.056);
  for (let j = 0; j < 4; j++) {
    const offset = (j - 1.5) * 0.024;
    rounded(
      root,
      pads,
      side * 0.029,
      support ? -0.015 : offset,
      support ? offset : -0.031,
      0.016,
      0.014,
      0.015,
    );
  }
  const cuff = new T.Mesh(
    loft(
      [
        [-0.049, 0.054, 0.055],
        [-0.035, 0.06, 0.058],
        [0.027, 0.057, 0.053],
        [0.046, 0.043, 0.043],
      ],
      22,
    ),
    pads,
  );
  cuff.rotation.x = -Math.PI / 2;
  cuff.position.set(0, -0.008, 0.084);
  root.add(cuff);
  for (let j = 0; j < 12; j++) {
    const a = (j * Math.PI) / 6;
    box(
      0.057 * Math.cos(a),
      -0.008 + 0.054 * Math.sin(a),
      0.087,
      0.006,
      0.011,
      0.035,
      hide,
      root,
    ).rotation.z = a;
  }
  box(0, 0.047, 0.089, 0.063, 0.011, 0.042, pads, root);
  for (let i = -2; i <= 2; i++)
    box(i * 0.011, 0.053, 0.09, 0.006, 0.002, 0.024, seams, root);
  const sections = [];
  for (let i = 0; i <= 36; i++) {
    const t = i / 36,
      r =
        0.058 +
        0.027 * t +
        0.005 * Math.sin(i * 1.07) +
        0.002 * Math.cos(i * 2.24);
    sections.push([-0.25 * t + 0.01, r, r * 0.96, 0.006 * Math.sin(i * 0.38)]);
  }
  sections.reverse();
  const sleeve = new T.Mesh(loft(sections, 24), sleeveFabric);
  sleeve.position.set(0, -0.009, 0.118);
  root.add(sleeve);
  root.userData.sleeve = sleeve;
  root.userData.home = root.position.clone();
  root.userData.homeRotation = rot;
  return root;
}
