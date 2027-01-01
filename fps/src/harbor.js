import * as T from 'three';
import { applyMaterial } from './materials.js?v=019';

export function harbor(scene, info) {
  const obstacles = [],
    hitMeshes = [],
    decor = new T.Group();
  scene.add(decor);
  const paint = (color, metalness = 0.12, roughness = 0.7) =>
    new T.MeshStandardMaterial({ color, metalness, roughness });
  const slate = paint(0x22323b),
    cream = paint(0xdecdb2),
    ochre = paint(0xf19726),
    red = paint(0xaa412d),
    blue = paint(0x28677c),
    green = paint(0x527067),
    glass = paint(0x1d4259, 0.5, 0.23);
  const enamel = [red, blue, green, cream];
  const skins = enamel.map((m) =>
    applyMaterial(m.clone(), 'metal', {
      repeat: [3, 1],
      normal: 0.24,
      roughness: 0.71,
    }),
  );
  const steel = applyMaterial(paint(0x869298), 'concrete', {
    repeat: [2, 1],
    normal: 0.55,
  });
  const cube = new T.BoxGeometry();
  function box(x, y, z, w, h, d, m, solid = false) {
    const a = new T.Mesh(cube, m);
    a.scale.set(w, h, d);
    a.position.set(x, y, z);
    a.receiveShadow = true;
    a.castShadow = solid;
    if (solid) {
      scene.add(a);
      hitMeshes.push(a);
      obstacles.push({ x, z, w, d, h, b: y - h / 2 });
    } else decor.add(a);
    return a;
  }
  const ground = applyMaterial(paint(0xb6bdc2), 'slab', {
    repeat: [16, 16],
    normal: 0.55,
  });
  const floor = new T.Mesh(new T.PlaneGeometry(86, 86), ground);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);
  hitMeshes.push(floor);
  for (const s of [-1, 1]) {
    box(s * 42, 2, 0, 1, 4, 85, steel, true);
    box(0, s < 0 ? 0.7 : 2, s * 42, 85, s < 0 ? 1.4 : 4, 1, steel, true);
    for (let i = -39; i <= 39; i += 3) {
      box(i, 1.24, -41.45, 2.95, 0.22, 0.09, i % 2 ? ochre : slate);
      box(s * 8, 0.009, i, 0.12, 0.012, 2, ochre);
      box(s * 38, 0.013, i, 0.12, 0.012, 3, cream);
      box(i, 0.012, s * 32, 2.95, 0.012, 0.1, cream);
    }
  }
  for (const [n, o] of info.cover.entries()) {
    const { x, z, w, h, d } = o,
      k = (n + Math.floor(n / 4)) % 4;
    box(x, h / 2, z, w, h, d, o.kind === 'box' ? skins[k] : steel, true);
    if (o.kind !== 'box') continue;
    // Corrugated sides and reinforced locking bars on each short face.
    const along = w > d,
      L = Math.max(w, d),
      W = Math.min(w, d);
    function local(u, y, v, l, t, b, m) {
      box(
        x + (along ? u : v),
        y,
        z + (along ? v : u),
        along ? l : b,
        t,
        along ? b : l,
        m,
      );
    }
    for (let j = 0; j < h - 0.1; j += 2.7)
      for (const s of [-1, 1]) {
        for (let u = -L / 2 + 0.3; u < L / 2; u += 0.41)
          local(u, j + 1.35, s * (W / 2 + 0.016), 0.11, 2.5, 0.065, enamel[k]);
        for (const y of [0.1, 2.6])
          local(0, j + y, (s * W) / 2, L, 0.14, 0.14, slate);
        for (const t of [-1, 1]) {
          local(
            t * (L / 2 - 0.09),
            j + 1.35,
            (s * W) / 2,
            0.16,
            2.68,
            0.16,
            slate,
          );
          for (const a of [0.12, 0.37])
            local(
              s * (L / 2 + 0.055),
              j + 1.35,
              t * a * W,
              0.09,
              2.52,
              0.08,
              cream,
            );
          local(
            s * (L / 2 + 0.08),
            j + 1,
            t * 0.21 * W,
            0.08,
            0.12,
            W * 0.25,
            slate,
          );
        }
      }
  }
  // Sea, cargo vessel, bridge and mast outside the northern boundary.
  const sea = new T.Mesh(
    new T.PlaneGeometry(230, 95),
    paint(0x245867, 0.26, 0.23),
  );
  sea.rotation.x = -Math.PI / 2;
  sea.position.set(0, -1, -90);
  decor.add(sea);
  box(-6, 0.4, -70, 72, 4, 12, slate);
  box(-6, 2.5, -70, 72, 0.6, 12, red);
  for (let j = 0; j < 7; j++)
    for (let k = 0; k < (j % 3) + 2; k++)
      box(
        -37 + j * 8,
        4 + k * 2.46,
        -69,
        7.91,
        2.4,
        6,
        enamel[(j + k * 3) % 4],
      );
  box(20, 8, -70, 11, 11, 8, cream);
  box(20, 13, -70, 15, 2, 9, cream);
  for (let j = -6; j <= 6; j += 1.5)
    box(20 + j, 13, -65.45, 1.25, 1, 0.11, glass);
  box(20, 16, -70, 0.4, 7, 0.4, slate);
  box(20, 18, -70, 6, 0.24, 0.24, slate);
  function beam(x, y, z, X, Y, Z, w, m) {
    const v = new T.Vector3(X - x, Y - y, Z - z);
    box(
      (x + X) / 2,
      (y + Y) / 2,
      (z + Z) / 2,
      w,
      v.length(),
      w,
      m,
    ).quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize());
  }
  for (const [x, z, s] of [
    [-31, -49, 1],
    [34, -54, -1],
    [-37, 49, 1],
  ]) {
    for (const t of [-1, 1]) {
      for (const q of [-1, 1])
        beam(x + t * 6, 0, z + q * 4, x + t * 3, 21, z + q * 2, 1.1, ochre);
      box(x + 8 * s, 20, z + t * 2, 40, 1.5, 1, ochre);
      beam(x - 3 * s, 21, z + t * 2, x, 30, z + t * 2, 0.7, ochre);
      for (const i of [-11, 12, 27])
        beam(x, 30, z + t * 2, x + i * s, 20, z + t * 2, 0.16, slate);
      box(x + 17 * s, 16, z + t, 0.09, 8, 0.09, slate);
    }
    box(x, 30, z, 1, 0.6, 5, ochre);
    box(x - 7 * s, 22, z, 7, 3, 6, slate);
    box(x + 17 * s, 12, z, 7, 0.5, 3, ochre);
    box(x + 4 * s, 18.1, z, 3, 2.6, 4, cream);
    box(x + 4 * s, 18.45, z + 2, 2.8, 1, 0.2, glass);
  }
  for (const s of [-1, 1])
    for (let j = 0; j < 6; j++) {
      const z = -32 + j * 13;
      box(s * 49, 4, z, 11, 8, 12.9, blue);
      box(s * 49, 8, z, 12, 0.4, 13, slate);
      for (let k = -4; k <= 4; k += 2)
        box(s * 43.4, 6, z + k, 0.3, 1.6, 1.7, glass);
    }
  scene.background = new T.Color(0xabc5ce);
  scene.fog = new T.Fog(0xabc5ce, 52, 115);
  scene.add(new T.HemisphereLight(0xdbebff, 0x70716b, 0.7));
  const sun = new T.DirectionalLight(0xffebcb, 3);
  scene.add(sun);
  Object.assign(sun.shadow.camera, {
    left: -55,
    right: 55,
    top: 55,
    bottom: -55,
    near: 0.5,
    far: 145,
  });
  sun.shadow.mapSize.set(2048, 2048);
  sun.castShadow = true;
  return { obstacles, hitMeshes, meshes: hitMeshes, sun, decor };
}
