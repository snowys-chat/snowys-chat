import { harbor } from './harbor.js?v=018';
import * as T from 'three';
import { applyMaterial } from './materials.js?v=018';
// Map texture repeats in world units, preserving the original collision meshes.
function tileBox(g, w, h, d) {
  const uv = g.attributes.uv,
    n = g.attributes.normal;
  for (let i = 0; i < uv.count; i++) {
    const x = Math.abs(n.getX(i)),
      y = Math.abs(n.getY(i));
    uv.setXY(
      i,
      (uv.getX(i) * (x > 0.5 ? d : w)) / 3,
      (uv.getY(i) * (y > 0.5 ? d : h)) / 3,
    );
  }
  uv.needsUpdate = true;
  return g;
}
import { yardDetails } from './environment.mjs?v=018';
import { mapInfo } from './maps.mjs?v=018';
export function arena(scene, id = 'foundry') {
  if (id === 'harbor') return harbor(scene, mapInfo(id));
  if (id !== 'foundry') return alternateArena(scene, mapInfo(id));
  const obstacles = [],
    meshes = [],
    hitMeshes = [],
    decor = new T.Group();
  scene.add(decor);
  const mat = (c, r = 0.85, m = 0.05) =>
    new T.MeshStandardMaterial({ color: c, roughness: r, metalness: m });
  const concrete = applyMaterial(mat(0xa0a39e), 'concrete', { normal: 0.8 }),
    steel = applyMaterial(mat(0x64747a, 0.85, 0.5), 'metal', {
      normal: 0.35,
      roughness: 0.85,
    }),
    crate = applyMaterial(mat(0xa38b65), 'wood', { normal: 0.65 }),
    dark = mat(0x303b40),
    yellow = mat(0xb98b35);
  const floorMat = applyMaterial(mat(0xe2dfda), 'slab', {
    repeat: [14, 14],
    normal: 0.65,
  });
  function box(x, y, z, w, h, d, material, solid = true) {
    const o = new T.Mesh(
      solid
        ? tileBox(new T.BoxGeometry(w, h, d), w, h, d)
        : new T.BoxGeometry(w, h, d),
      material,
    );
    o.position.set(x, y, z);
    o.castShadow = true;
    o.receiveShadow = true;
    if (solid) {
      scene.add(o);
      hitMeshes.push(o);
    } else {
      decor.add(o);
      o.castShadow = false;
    }
    meshes.push(o);
    if (solid) obstacles.push({ x, z, w, d, h, b: y - h / 2 });
    return o;
  }
  const floor = new T.Mesh(new T.PlaneGeometry(100, 100), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);
  meshes.push(floor);
  hitMeshes.push(floor);
  // Concrete floor joints and painted lane markings.
  for (let i = -40; i <= 40; i += 5) {
    box(i, 0.008, 0, 0.025, 0.012, 84, dark, false);
    box(0, 0.009, i, 84, 0.012, 0.025, dark, false);
  }
  for (let i = -36; i < 36; i += 5) {
    box(-5, 0.018, i, 0.13, 0.015, 2.6, yellow, false);
    box(5, 0.018, i, 0.13, 0.015, 2.6, yellow, false);
  }
  for (const x of [-42, 42]) box(x, 3, 0, 1, 6, 85, concrete);
  for (const z of [-42, 42]) box(0, 3, z, 85, 6, 1, concrete);
  for (const x of [-30, -16, 16, 30])
    for (const z of [-26, 0, 26]) {
      box(x, 2.1, z, 7, 4.2, 3.5, steel);
      for (let j = -3; j <= 3; j += 0.65)
        box(x + j, 2.1, z + 1.78, 0.07, 4, 0.08, dark, false);
      box(x, 4.25, z, 7.2, 0.1, 3.7, dark, false);
    }
  for (const [x, z, w, d, h] of [
    [0, -17, 10, 3, 2.6],
    [0, 17, 10, 3, 2.6],
    [-9, -8, 3, 7, 1.8],
    [9, 8, 3, 7, 1.8],
    [-23, 13, 6, 4, 2.5],
    [23, -13, 6, 4, 2.5],
    [-3, 0, 2, 2, 1.2],
    [3, 0, 2, 2, 1.2],
  ]) {
    box(x, h / 2, z, w, h, d, crate);
    box(x, h + 0.04, z, w + 0.12, 0.08, d + 0.12, dark, false);
    for (const s of [-1, 1])
      box(
        x + s * w * 0.38,
        h / 2,
        z + d / 2 + 0.025,
        0.13,
        h,
        0.06,
        dark,
        false,
      );
  }
  // Decorative structural details remain identical in all graphics presets.
  for (const z of [-26, 0, 26])
    for (const x of [-30, -16, 16, 30]) {
      for (const side of [-1, 1]) {
        box(x + side * 3.38, 2.1, z, 0.12, 4.2, 3.62, dark, false);
        box(x + side * 2.2, 2.1, z - 1.79, 0.09, 3.8, 0.08, dark, false);
      }
      box(x, 0.42, z - 1.79, 6.8, 0.12, 0.08, yellow, false);
    }
  for (const x of [-41.4, 41.4])
    for (let z = -30; z <= 30; z += 15) {
      box(x, 2.2, z, 0.12, 4.4, 0.75, dark, false);
      box(x, 4.7, z, 0.18, 0.18, 1.1, yellow, false);
    }
  for (const x of [-39, 39])
    for (let z = -36; z <= 36; z += 12) {
      box(x, 3.5, z, 0.45, 7, 0.45, dark, false);
      box(x, 6.9, z, 2, 0.2, 0.4, steel, false);
    }
  // Loading bays, barricades, utility structures and painted markings.
  const pale = mat(0xb6b8ae),
    red = mat(0x87513e),
    glass = mat(0x334b54, 0.25, 0.3);
  for (const x of [-33, 33])
    for (const z of [-12, 12]) {
      box(x, 1.15, z, 3.6, 2.3, 2.5, concrete);
      box(x, 2.34, z, 3.8, 0.08, 2.7, pale, false);
      for (let i = 0; i < 4; i++)
        box(
          x - 1.35 + i * 0.9,
          0.35,
          z + 1.26,
          0.4,
          0.12,
          0.015,
          yellow,
          false,
        );
    }
  for (const x of [-13, 13])
    for (const z of [-36, 36]) {
      box(x, 0.65, z, 2.6, 1.3, 2, crate);
      box(x, 0.65, z, 2.65, 0.11, 2.06, dark, false);
    }
  for (const x of [-30, -16, 16, 30])
    for (const z of [-26, 0, 26]) {
      box(x, 3.3, z + 1.8, 3.4, 0.65, 0.035, glass, false);
      box(x, 1.25, z - 1.8, 1.25, 2.4, 0.035, red, false);
      box(x, 2.65, z - 1.81, 1.6, 0.18, 0.05, pale, false);
    }
  for (const x of [-7, 7])
    for (const z of [-32, 32]) {
      box(x, 0.015, z, 1.8, 0.015, 0.12, pale, false);
      box(x, 0.015, z + 1.4, 1.8, 0.015, 0.12, pale, false);
    }
  // Non-colliding wall-mounted industrial fixtures.
  const lamp = mat(0xc1b7a0, 0.35, 0.15);
  lamp.emissive.setHex(0xe9cf9b);
  lamp.emissiveIntensity = 0.65;
  for (const x of [-41.25, 41.25])
    for (let z = -30; z <= 30; z += 15) {
      box(x, 4.2, z, 0.32, 0.35, 0.95, dark, false);
      box(x * 0.995, 4.12, z, 0.14, 0.16, 0.68, lamp, false);
    }
  // Architectural trim and utilities are cosmetic only; never change the cover layout.
  const rust = applyMaterial(mat(0x80674e, 0.95, 0.2), 'metal', {
      normal: 0.5,
    }),
    pipe = applyMaterial(mat(0x65706b, 0.8, 0.55), 'metal', { normal: 0.4 }),
    door = applyMaterial(mat(0x454f4d, 0.9, 0.3), 'metal', { normal: 0.4 }),
    mark = mat(0x97977a, 0.95);
  for (const x of [-30, -16, 16, 30])
    for (const z of [-26, 0, 26]) {
      for (const side of [-1, 1]) {
        box(x + side * 3.26, 2.1, z - 0.3, 0.13, 4.14, 0.13, pipe, false);
        box(x + side * 3.26, 3.4, z - 0.3, 0.22, 0.13, 0.22, rust, false);
      }
      box(x, 3.72, z + 1.8, 6.8, 0.12, 0.15, pipe, false);
      box(x, 1.26, z - 1.825, 1.2, 2.38, 0.04, door, false);
      for (let j = 0; j < 6; j++)
        box(x, 1.92 - j * 0.24, z - 1.855, 1.12, 0.023, 0.015, steel, false);
      box(x + 0.45, 1.15, z - 1.88, 0.12, 0.09, 0.06, mark, false);
    }
  for (const x of [-41.12, 41.12]) {
    box(x, 5.2, 0, 0.18, 0.18, 79, pipe, false);
    box(x, 5.48, 0, 0.1, 0.1, 79, rust, false);
    for (let z = -36; z <= 36; z += 6)
      box(x, 5.2, z, 0.32, 0.28, 0.14, dark, false);
  }
  for (const x of [-13, 13])
    for (const z of [-36, 36]) {
      for (let j = 0; j < 3; j++)
        box(x, 0.31 + j * 0.31, z + 1.015, 2.53, 0.035, 0.035, dark, false);
      for (const sign of [-1, 1])
        box(x + sign * 1.15, 0.65, z + 1.03, 0.1, 1.22, 0.045, mark, false);
    }
  // Distant rooflines above the perimeter give the yard an industrial skyline.
  for (const x of [-34, -12, 16, 36]) {
    box(x, 5.0, -48, 12, 10, 7, steel, false);
    box(x, 10.1, -48, 12.5, 0.2, 7.5, dark, false);
  }
  // Industrial facade detailing: non-solid and outside the playable lanes.
  for (const x of [-34, -12, 16, 36]) {
    for (let j = -4; j <= 4; j += 2) {
      box(x + j, 7.1, -44.45, 1.4, 1.8, 0.06, glass, false);
      box(x + j, 7.1, -44.4, 0.06, 1.8, 0.04, dark, false);
    }
    box(x, 8.3, -44.4, 11.8, 0.13, 0.08, dark, false);
  }
  for (const x of [-41.0, 41.0])
    for (let z = -30; z <= 30; z += 15) {
      for (let j = 0; j < 5; j++)
        box(x, 1.5 + j * 0.12, z, 0.08, 0.05, 0.62, steel, false);
    }
  // Additional industrial facade and skyline, no gameplay collision changes.
  const palette = {
    trim: dark,
    vent: steel,
    sign: yellow,
    building: concrete,
    window: glass,
    stack: rust,
  };
  for (const a of yardDetails())
    box(a.x, a.y, a.z, a.w, a.h, a.d, palette[a.kind], false);
  // Unique painted sector identifiers, shared atlas texture, flush against existing walls.
  const atlas = document.createElement('canvas');
  atlas.width = 512;
  atlas.height = 512;
  const ctx = atlas.getContext('2d');
  ctx.fillStyle = '#d6d3bd';
  ctx.fillRect(0, 0, 512, 512);
  ctx.fillStyle = '#303832';
  ctx.fillRect(12, 12, 488, 488);
  ctx.fillStyle = '#d6d3bd';
  ctx.font = 'bold 94px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SECTOR', 256, 145);
  ctx.font = 'bold 220px sans-serif';
  ctx.fillText('04', 256, 373);
  ctx.fillStyle = '#ba924a';
  ctx.fillRect(32, 421, 448, 36);
  const signTex = new T.CanvasTexture(atlas);
  signTex.colorSpace = T.SRGBColorSpace;
  const signMat = new T.MeshStandardMaterial({ map: signTex, roughness: 0.85 });
  for (const x of [-30, 30])
    for (const z of [-26, 26]) {
      const sign = new T.Mesh(new T.PlaneGeometry(0.78, 0.78), signMat);
      sign.position.set(x + 2.1, 2.4, z + 1.81);
      decor.add(sign);
    }
  // Batch decorative boxes by material; all use the same unit-box topology.
  const batches = new Map();
  for (const o of [...decor.children]) {
    if (!o.isMesh || o.geometry.type !== 'BoxGeometry') continue;
    let b = batches.get(o.material);
    if (!b) batches.set(o.material, (b = []));
    b.push(o);
  }
  for (const [material, objects] of batches) {
    if (objects.length < 2) continue;
    const instance = new T.InstancedMesh(
      new T.BoxGeometry(1, 1, 1),
      material,
      objects.length,
    );
    const dummy = new T.Object3D();
    objects.forEach((o, i) => {
      dummy.position.copy(o.position);
      dummy.rotation.copy(o.rotation);
      const q = o.geometry.parameters;
      dummy.scale.set(q.width, q.height, q.depth);
      dummy.updateMatrix();
      instance.setMatrixAt(i, dummy.matrix);
      decor.remove(o);
      o.geometry.dispose();
    });
    instance.instanceMatrix.needsUpdate = true;
    instance.receiveShadow = true;
    instance.computeBoundingSphere();
    decor.add(instance);
  }
  scene.background = new T.Color(0xa5b5c1);
  scene.fog = new T.Fog(0xa5b5c1, 52, 115);
  scene.add(new T.HemisphereLight(0xdce9f5, 0x777568, 1.35));
  const sun = new T.DirectionalLight(0xffe9d3, 3.0);
  sun.position.set(-30, 50, 20);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, {
    left: -48,
    right: 48,
    top: 48,
    bottom: -48,
    near: 1,
    far: 130,
  });
  sun.shadow.bias = -0.00025;
  sun.shadow.normalBias = 0.025;
  scene.add(sun);
  return { obstacles, meshes, hitMeshes, sun, decor };
}
export function blocked(x, z, r, obstacles, y = 0) {
  return obstacles.some(
    (o) =>
      y < o.b + o.h &&
      y + 1.7 > o.b &&
      Math.abs(x - o.x) < o.w / 2 + r &&
      Math.abs(z - o.z) < o.d / 2 + r,
  );
}

function alternateArena(scene, info) {
  const obstacles = [],
    meshes = [],
    hitMeshes = [],
    decor = new T.Group();
  scene.add(decor);
  const mat = (c) => new T.MeshStandardMaterial({ color: c, roughness: 0.88 });
  const wall = mat(info.wall),
    metal = mat(info.metal),
    ground = mat(info.name === 'Dust Outpost' ? 0xffedd2 : 0xd1d5dc),
    trim = mat(0x393e40),
    glass = mat(0x354b59),
    mark = mat(0xc8b78f);
  const desert = info.name === 'Dust Outpost';
  applyMaterial(wall, desert ? 'plaster' : 'concrete', { normal: 0.8 });
  applyMaterial(metal, 'metal', { normal: 0.4, roughness: 0.9 });
  applyMaterial(ground, desert ? 'dust' : 'road', {
    repeat: [16, 16],
    normal: 0.8,
  });
  function box(x, y, z, w, h, d, m, solid = false) {
    const o = new T.Mesh(
      solid
        ? tileBox(new T.BoxGeometry(w, h, d), w, h, d)
        : new T.BoxGeometry(w, h, d),
      m,
    );
    o.position.set(x, y, z);
    o.receiveShadow = true;
    o.castShadow = solid;
    (solid ? scene : decor).add(o);
    if (solid) {
      obstacles.push({ x, z, w, h, d, b: y - h / 2 });
      hitMeshes.push(o);
      meshes.push(o);
    }
    return o;
  }
  const floor = new T.Mesh(new T.PlaneGeometry(100, 100), ground);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);
  meshes.push(floor);
  hitMeshes.push(floor);
  for (const x of [-42, 42]) box(x, 3, 0, 1, 6, 85, wall, true);
  for (const z of [-42, 42]) box(0, 3, z, 85, 6, 1, wall, true);
  for (const o of info.cover) {
    const { x, z, w, d, h } = o;
    box(x, h / 2, z, w, h, d, o.kind === 'crate' ? metal : wall, true);
    box(x, h + 0.035, z, w + 0.08, 0.07, d + 0.08, trim);
    if (h > 3) {
      for (const side of [-1, 1]) {
        box(
          x,
          h * 0.28,
          z + side * (d / 2 + 0.015),
          1.4,
          h * 0.52,
          0.03,
          metal,
        );
        for (let j = -w / 2 + 1; j < w / 2 - 0.7; j += 2) {
          box(
            x + j,
            h * 0.72,
            z + side * (d / 2 + 0.02),
            0.9,
            0.8,
            0.035,
            glass,
          );
          if (h > 6)
            box(
              x + j,
              h * 0.45,
              z + side * (d / 2 + 0.02),
              0.9,
              0.8,
              0.035,
              glass,
            );
        }
      }
    } else {
      for (const side of [-1, 1])
        box(x + side * w * 0.36, h / 2, z + d / 2 + 0.015, 0.08, h, 0.03, trim);
    }
  }
  for (let i = -36; i <= 36; i += 6) {
    box(0, 0.012, i, 0.13, 0.01, 2, mark);
    if (info.name === 'Metro Lockdown') {
      box(i, 0.012, 0, 2, 0.01, 0.13, mark);
      box(-4, 0.012, i, 0.1, 0.01, 4, mark);
      box(4, 0.012, i, 0.1, 0.01, 4, mark);
    }
  }
  for (const x of [-34, -12, 12, 34]) {
    const h = info.name === 'Metro Lockdown' ? 15 : 5;
    box(x, h / 2, -49, 13, h, 8, wall);
    box(x, h + 0.1, -49, 13.3, 0.2, 8.3, trim);
    for (let i = -4; i <= 4; i += 2)
      box(x + i, h * 0.7, -44.95, 1, 1, 0.05, glass);
  }
  scene.background = new T.Color(info.sky);
  scene.fog = new T.Fog(info.sky, 52, 115);
  const hemi = new T.HemisphereLight(0xe5ebf5, info.ground, 1.35);
  scene.add(hemi);
  const sun = new T.DirectionalLight(0xffe9d3, 3);
  sun.position.set(-30, 50, 20);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, {
    left: -48,
    right: 48,
    top: 48,
    bottom: -48,
    near: 1,
    far: 130,
  });
  sun.shadow.bias = -0.00025;
  sun.shadow.normalBias = 0.025;
  scene.add(sun);
  return { obstacles, meshes, hitMeshes, sun, decor };
}
