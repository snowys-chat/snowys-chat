import * as T from '../vendor/three.module.min.js';

export function district(map, id) {
  const group = map.decor;
  const material = (color, roughness = 0.78, metalness = 0.13) =>
    new T.MeshStandardMaterial({ color, roughness, metalness });
  const steel = material(0x344048),
    paint = material(0xcf7929),
    red = material(0x9c402c);
  const white = material(0xded7bc),
    glass = material(0x354553, 0.25, 0.45),
    sand = material(0xb89068);
  const light = material(0xffdda2);
  light.emissive.setHex(0xffba69);
  light.emissiveIntensity = 1.7;
  const unit = new T.BoxGeometry();
  function part(x, y, z, w, h, d, m, r = 0) {
    const a = new T.Mesh(unit, m);
    a.position.set(x, y, z);
    a.scale.set(w, h, d);
    a.rotation.z = r;
    group.add(a);
    return a;
  }
  function beam(x, y, z, X, Y, Z, t, m) {
    const v = new T.Vector3(X - x, Y - y, Z - z);
    const a = part((x + X) / 2, (y + Y) / 2, (z + Z) / 2, t, v.length(), t, m);
    a.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize());
  }
  function crane(x, z, h, sign) {
    for (const dx of [-1, 1])
      for (const dz of [-1, 1])
        part(x + dx, h / 2, z + dz, 0.24, h, 0.24, paint);
    for (let i = 0; i < h - 2; i += 2)
      for (const s of [-1, 1]) {
        const a = i % 4 ? 1 : -1;
        beam(x - a, i, z + s, x + a, i + 2, z + s, 0.17, paint);
        beam(x + s, i, z - a, x + s, i + 2, z + a, 0.17, paint);
      }
    for (let j = -8; j < 26; j += 2) {
      const u = x + j * sign;
      beam(u, h, z, u + sign, h + 1.45, z, 0.14, paint);
      beam(u + sign, h + 1.45, z, u + 2 * sign, h, z, 0.14, paint);
    }
    part(x + 9 * sign, h, z, 34, 0.35, 1.6, paint);
    part(x + 9 * sign, h + 1.5, z, 34, 0.2, 0.25, paint);
    part(x - 6 * sign, h - 1, z, 4, 2, 2, steel);
    part(x + 2 * sign, h - 1, z, 2, 2, 1.6, white);
    part(x + 2 * sign, h - 0.7, z + 1, 1.8, 1, 0.5, glass);
    for (const s of [-1, 1]) beam(x + s, h, z, x, h + 5, z, 0.24, paint);
    for (const n of [-7, 12, 24])
      beam(x, h + 5, z, x + n * sign, h + 1.45, z, 0.09, steel);
    part(x, h + 5, z, 0.35, 0.35, 0.35, light);
    part(x + 18 * sign, h - 3, z, 0.085, 6, 0.085, steel);
    part(x + 18 * sign, h - 6, z, 0.7, 0.8, 0.6, paint);
  }
  if (id === 'foundry') {
    crane(-25, -51, 24, 1);
    crane(29, 52, 22, -1);
    for (const x of [-30, -5, 20]) {
      for (const y of [14, 17, 19]) part(x, y, -49, 1.56, 1, 1.56, red);
      part(x, 20.3, -49, 0.3, 0.4, 0.3, light);
    }
    for (const z of [-47, 48])
      for (let x = -38; x < 40; x += 4) {
        part(x, 8, z, 0.25, 16, 0.25, steel);
        beam(x, 12, z, x + 4, 15, z, 0.21, steel);
        for (const y of [12, 15]) part(x + 2, y, z, 4, 0.22, 0.3, steel);
      }
  } else if (id === 'metro') {
    for (const sign of [-1, 1])
      for (let i = 0; i < 10; i++) {
        const h = 14 + ((i * 13 + 7 * sign + 31) % 24),
          x = i * 12 - 54,
          z = sign * (58 + (i % 3) * 4);
        part(x, h / 2, z, 11, h, 11, i % 2 ? steel : glass);
        part(x, h + 1, z, 6, 2, 6, steel);
        for (let y = 8; y < h; y += 3) {
          part(x, y, z, 11.2, 0.5, 11.2, white);
          if ((i + y) % 4 === 0)
            part(x - 2, y + 1, z - sign * 5.54, 3, 0.68, 0.05, light);
        }
        for (let j = -4; j <= 4; j += 2)
          part(x + j, h / 2, z - sign * 5.55, 0.16, h, 0.24, steel);
      }
  } else if (id === 'outpost') {
    for (const s of [-1, 1])
      for (let i = 0; i < 14; i++) {
        const h = 10 + ((i * 17) % 13);
        const ridge = new T.Mesh(new T.DodecahedronGeometry(1, 0), sand);
        ridge.position.set(i * 11 - 70, 0, s * (70 + (i % 2) * 6));
        ridge.scale.set(17, h, 16);
        ridge.rotation.y = i;
        group.add(ridge);
      }
    for (const x of [-28, 16]) {
      for (const a of [-1, 1]) beam(x + 2 * a, 0, -46, x, 24, -46, 0.22, red);
      for (let y = 4; y <= 23; y += 2) {
        const w = (24 - y) / 12;
        beam(x - w, y, -46, x + w - 0.16, y + 2, -46, 0.11, white);
        part(x, y, -46, w * 2, 0.12, 0.15, red);
      }
      for (const y of [18, 21]) part(x + 0.5, y, -46, 0.45, 1.5, 0.4, white);
      part(x, 24, -46, 0.26, 0.35, 0.26, light);
    }
  }
  // Hardware and placards are flush with cover, outside the hit-test list.
  const placards = new Map();
  function signFor(letter) {
    if (placards.has(letter)) return placards.get(letter);
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 256;
    const g = c.getContext('2d');
    g.fillStyle = '#202c32';
    g.fillRect(0, 0, 512, 256);
    g.fillStyle = '#faa834';
    g.fillRect(0, 0, 18, 256);
    g.font = 'bold 32px monospace';
    g.fillText('SECTOR  /  ' + id.toUpperCase(), 44, 52);
    g.fillStyle = '#efeee0';
    g.font = '900 168px sans-serif';
    g.fillText(letter, 36, 213);
    for (let j = 0; j < 4; j++) {
      g.fillStyle = '#eaaa46';
      g.fillRect(380 + j * 24, 108, 12, 102);
    }
    const tex = new T.CanvasTexture(c);
    tex.colorSpace = T.SRGBColorSpace;
    tex.anisotropy = 4;
    const m = new T.MeshStandardMaterial({ map: tex });
    placards.set(letter, m);
    return m;
  }
  for (const { x, z, w, d, h } of map.obstacles) {
    if (w > 30 || d > 30 || w < 3 || (id === 'harbor' && h > 2)) continue;
    const zone =
      (x < -5 ? 'A' : x > 5 ? 'C' : 'B') + (z < -5 ? '1' : z > 5 ? '3' : '2');
    for (const s of [-1, 1]) {
      const f = z + s * (d / 2 + 0.047);
      if (h < 3) {
        for (const y of [0.11, h - 0.11]) part(x, y, f, w, 0.15, 0.055, steel);
        for (let i = 0; i <= Math.round(w / 2); i++) {
          const u = x + (i / Math.round(w / 2) - 0.5) * (w - 0.16);
          part(u, h / 2, f, 0.14, h, 0.07, steel);
          for (const y of [0.12, h - 0.12])
            part(u, y, f + s * 0.05, 0.06, 0.06, 0.03, white);
        }
        for (const dx of [-1, 1])
          for (let j = 0; j < 4; j++)
            part(
              x + dx * (w / 2 - 0.28 - j * 0.16),
              h - 0.12,
              f + s * 0.059,
              0.09,
              0.15,
              0.015,
              paint,
              -0.36,
            );
      } else {
        part(x, h - 0.12, f, w, 0.22, 0.14, steel);
        for (const dx of [-1, 1]) {
          const u = x + dx * (w / 2 - 0.22);
          part(u, h / 2, f, 0.18, h, 0.16, steel);
          part(u, h * 0.74, f + s * 0.12, 0.27, 0.55, 0.1, light);
        }
        if (id !== 'foundry')
          for (let j = 0; j < 8; j++)
            part(x, 0.21 + j * 0.18, f, 1.36, 0.055, 0.06, steel);
      }
      const width = Math.min(w * 0.32, h * 0.72, 1.85);
      const label = new T.Mesh(
        new T.PlaneGeometry(width, width / 2),
        signFor(zone),
      );
      label.position.set(x + (h > 3 ? w * 0.27 : 0), h * 0.56, f + s * 0.08);
      if (s < 0) label.rotation.y = Math.PI;
      group.add(label);
    }
  }
  batchBoxes(group);
}

// Static, untextured boxes share unit geometry. Keep all collision objects separate.
export function batchBoxes(group) {
  const buckets = new Map(),
    unit = new T.BoxGeometry();
  for (const obj of [...group.children]) {
    if (obj.geometry?.type !== 'BoxGeometry' || obj.material.map) continue;
    const m = obj.material,
      p = obj.geometry.parameters;
    if (!buckets.has(m)) buckets.set(m, []);
    obj.updateMatrix();
    buckets
      .get(m)
      .push(
        obj.matrix.clone().scale(new T.Vector3(p.width, p.height, p.depth)),
      );
    group.remove(obj);
  }
  for (const [m, matrices] of buckets) {
    const batch = new T.InstancedMesh(unit, m, matrices.length);
    matrices.forEach((matrix, i) => batch.setMatrixAt(i, matrix));
    batch.receiveShadow = true;
    group.add(batch);
  }
}
