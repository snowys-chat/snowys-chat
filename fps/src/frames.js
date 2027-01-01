import * as T from 'three';
import { applyMaterial } from './materials.js?v=019';

// Side profiles use distance along the viewmodel and height above the receiver.
export function buildFrame(
  index,
  root,
  box,
  tube,
  metal,
  poly,
  accent,
  rubber,
) {
  const pistol = index === 1,
    smg = index === 2,
    dmr = index === 3;
  const finish = applyMaterial(
    new T.MeshStandardMaterial({
      color: [0xc5a878, 0x9ba7b2, 0x759e9c, 0x97865e][index],
      metalness: 0.37,
    }),
    'alloy',
    { normal: 0.18, roughness: 0.68 },
  );
  // Blend a restrained amount of the plate albedo into the enamel, keeping the chosen finish.
  finish.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <map_fragment>',
      `
   #ifdef USE_MAP
    vec3 pattern=texture2D(map,vMapUv).rgb;
    diffuseColor.rgb*=clamp(.50+1.5*pattern,vec3(.53),vec3(1.2));
   #endif
  `,
    );
  };
  const pin = new T.MeshStandardMaterial({
    color: 0xa0a6a7,
    roughness: 0.31,
    metalness: 0.72,
  });
  const dark = new T.MeshStandardMaterial({ color: 0x0f1315, roughness: 0.86 });
  function profile(points, w, mat, parent = root, r = 0.003) {
    const path = new T.Shape(points.map(([l, y]) => new T.Vector2(l, y)));
    path.closePath();
    const geometry = new T.ExtrudeGeometry(path, {
      depth: w - 2 * r,
      bevelEnabled: true,
      bevelThickness: r,
      bevelSize: r,
      bevelSegments: 3,
      steps: 1,
    });
    geometry.translate(0, 0, r - w / 2);
    geometry.rotateY(Math.PI / 2);
    const pos = geometry.attributes.position,
      uv = geometry.attributes.uv,
      norm = geometry.attributes.normal;
    for (let j = 0; j < pos.count; j++) {
      const x = pos.getX(j),
        y = pos.getY(j),
        z = pos.getZ(j);
      uv.setXY(
        j,
        (Math.abs(norm.getZ(j)) > 0.65 ? x : -z) * 1.68 + 0.17,
        (Math.abs(norm.getY(j)) > 0.65 ? x : y) * 1.68 + 0.33,
      );
    }
    const o = new T.Mesh(geometry, mat);
    parent.add(o);
    return o;
  }
  function rivet(x, y, z, size, parent = root) {
    const o = new T.Mesh(new T.CylinderGeometry(size, size, 0.005, 12), accent);
    o.rotation.z = Math.PI / 2;
    o.position.set(x, y, z);
    parent.add(o);
    const head = box(
      x + Math.sign(x) * 0.003,
      y,
      z,
      0.0015,
      size * 0.38,
      size * 1.39,
      dark,
      parent,
    );
    head.rotation.x = 0.75;
  }
  function cord(coords, thick, mat, parent = root) {
    const curve = new T.CatmullRomCurve3(
      coords.map((p) => new T.Vector3(...p)),
    );
    const o = new T.Mesh(new T.TubeGeometry(curve, 20, thick, 10), mat);
    parent.add(o);
  }
  const guard = pistol ? 0.18 : 0.145;
  cord(
    [
      [0, -0.04, -guard + 0.061],
      [0, -0.119, -guard + 0.064],
      [0, -0.126, -guard - 0.048],
      [0, -0.06, -guard - 0.062],
    ],
    0.009,
    poly,
  );
  cord(
    [
      [0, -0.066, -guard],
      [0, -0.093, -guard + 0.01],
      [0, -0.113, -guard - 0.004],
    ],
    0.006,
    accent,
  );
  if (pistol) {
    profile(
      [
        [0.014, -0.017],
        [0.354, -0.017],
        [0.352, -0.063],
        [0.164, -0.067],
        [0.136, -0.119],
        [0.109, -0.237],
        [0.029, -0.237],
        [0.062, -0.09],
        [0.052, -0.051],
        [0.009, -0.046],
      ],
      0.08,
      poly,
    );
    const bolt = new T.Group();
    root.add(bolt);
    bolt.position.z = -0.18;
    profile(
      [
        [-0.165, -0.015],
        [-0.165, 0.029],
        [-0.148, 0.047],
        [0.163, 0.047],
        [0.177, 0.033],
        [0.177, -0.016],
      ],
      0.084,
      finish,
      bolt,
    );
    box(0, 0.019, 0.168, 0.064, 0.043, 0.009, metal, bolt);
    for (let i = 0; i < 6; i++)
      box(0, 0.007 + i * 0.005, 0.174, 0.046, 0.002, 0.004, accent, bolt);
    for (const side of [-1, 1]) {
      for (let j = 0; j < 17; j++)
        box(
          side * 0.044,
          0.014,
          (j < 10 ? 0.147 : -0.013) - j * 0.008,
          0.005,
          0.049,
          0.004,
          metal,
          bolt,
        ).rotation.x = -0.24;
      for (let j = 0; j < 9; j++)
        box(
          side * 0.041,
          -0.115 - j * 0.012,
          -0.104 + j * 0.002,
          0.007,
          0.007,
          0.058,
          rubber,
        ).rotation.x = 0.11;
      rivet(side * 0.041, -0.04, -0.115, 0.01);
      box(side * 0.044, -0.023, -0.133, 0.008, 0.014, 0.057, accent);
    }
    box(0, 0.046, -0.04, 0.051, 0.006, 0.098, metal, bolt);
    tube(0, 0.01, -0.364, 0.038, 0.021);
    const mag = box(0, -0.244, -0.068, 0.085, 0.023, 0.096, accent);
    box(0, 0.082, -0.016, 0.059, 0.145, 0.057, metal, mag).rotation.x = -0.19;
    return { mag, bolt, muzzle: -0.39 };
  }
  const L = smg ? 0.64 : dmr ? 1.07 : 0.845;
  const reach = L - 0.089;
  // Chamfered alloy upper, flared lower, pistol grip and sculpted comb.
  profile(
    [
      [0.026, -0.017],
      [0.026, 0.031],
      [0.061, 0.059],
      [0.37, 0.059],
      [0.426, 0.032],
      [0.426, -0.038],
      [0.226, -0.044],
      [0.196, -0.06],
      [0.079, -0.06],
    ],
    0.101,
    finish,
  );
  profile(
    [
      [0.035, -0.027],
      [0.387, -0.027],
      [0.336, -0.101],
      [0.232, -0.092],
      [0.215, -0.064],
      [0.091, -0.061],
      [0.071, -0.109],
      [0.031, -0.105],
    ],
    0.095,
    metal,
  );
  profile(
    [
      [0.02, -0.054],
      [0.094, -0.058],
      [0.051, -0.222],
      [-0.029, -0.215],
      [-0.009, -0.169],
    ],
    0.068,
    poly,
  );
  for (let j = 0; j < 7; j++)
    box(0, -0.108 - j * 0.014, -0.039 + j * 0.004, 0.073, 0.007, 0.075, rubber);
  tube(0, 0.005, 0.088, 0.257, 0.032, metal);
  if (smg) {
    for (const s of [-1, 1])
      box(s * 0.041, 0, 0.076, 0.018, 0.025, 0.243, accent);
  } else {
    profile(
      [
        [-0.256, 0.026],
        [-0.021, 0.026],
        [0.006, 0.011],
        [-0.012, -0.031],
        [-0.096, -0.045],
        [-0.235, -0.113],
        [-0.26, -0.106],
      ],
      0.089,
      poly,
    );
    profile(
      [
        [-0.247, 0.035],
        [-0.062, 0.035],
        [-0.035, 0.013],
        [-0.245, 0.006],
      ],
      0.101,
      rubber,
    );
    for (const s of [-1, 1]) {
      box(s * 0.046, -0.028, 0.186, 0.006, 0.018, 0.085, accent).rotation.x =
        -0.29;
      rivet(s * 0.045, -0.009, 0.091, 0.009);
    }
  }
  box(0, -0.038, 0.25, 0.104, 0.162, 0.029, rubber);
  // Octagonal shroud, vents and scalloped rails.
  const shroud = new T.Mesh(
    new T.CylinderGeometry(0.068, 0.071, reach - 0.368, 8),
    smg ? finish : poly,
  );
  shroud.rotation.set(Math.PI / 2, Math.PI / 8, 0);
  shroud.position.z = -(reach + 0.368) / 2;
  root.add(shroud);
  tube(0, 0.004, -reach, 0.043, 0.069, metal);
  for (let j = 0.043; j < reach; j += 0.024)
    box(0, 0.068, -j, 0.078, 0.012, 0.014, accent);
  for (const s of [-1, 1]) {
    box(s * 0.051, 0.031, -0.211, 0.008, 0.021, 0.285, metal);
    box(s * 0.056, 0.033, -0.182, 0.007, 0.008, 0.167, dark);
    for (let j = 0.416; j < reach - 0.016; j += 0.049) {
      box(s * 0.066, 0.004, -j, 0.006, 0.018, 0.035, dark);
      box(s * 0.063, -0.024, -j, 0.008, 0.008, 0.03, accent);
    }
    box(s * 0.052, -0.015, -0.281, 0.006, 0.021, 0.109, poly);
    for (let j = 0; j < 8; j++)
      box(s * 0.056, -0.015, -0.245 - j * 0.01, 0.003, 0.013, 0.003, accent);
    box(s * 0.052, -0.017, -0.132, 0.009, 0.017, 0.048, accent).rotation.x =
      -0.28;
    rivet(s * 0.058, -0.017, -0.119, 0.01);
    for (const z of [-0.082, -0.189, -0.329, -0.384])
      rivet(s * 0.051, 0.001, z, 0.008);
    for (let j = 0; j < 6; j++)
      box(
        s * 0.05,
        -0.049,
        -0.245 - j * 0.014,
        0.008,
        0.022,
        0.006,
        accent,
      ).rotation.x = 0.17;
    box(s * 0.038, 0.018, -0.023, 0.042, 0.02, 0.029, metal);
    for (let j = 0; j < 4; j++)
      box(s * (0.026 + j * 0.008), 0.018, -0.007, 0.004, 0.017, 0.004, pin);
  }
  box(0, 0.022, -0.028, 0.056, 0.05, 0.015, metal);
  tube(0, 0.018, -0.015, 0.016, 0.014, accent);
  tube(0, 0.018, -0.005, 0.005, 0.008, dark);
  tube(0, 0, -L, 0.2, 0.02, metal);
  const brake = smg ? 0.15 : dmr ? 0.183 : 0.082;
  tube(0, 0, -L - 0.065 - brake / 2, brake, smg ? 0.043 : 0.032, accent);
  for (let j = 0; j < 5; j++)
    tube(0, 0, -L - 0.078 - j * 0.014, 0.006, smg ? 0.045 : 0.034, metal);
  if (!smg) {
    const offset = dmr ? -0.74 : -0.562;
    tube(-0.073, 0.027, offset, 0.18, 0.023, metal);
    tube(-0.073, 0.027, offset + 0.085, 0.027, 0.026, accent);
    tube(-0.073, 0.027, offset + 0.104, 0.013, 0.018, rubber);
    cord(
      [
        [-0.073, 0.027, offset + 0.108],
        [-0.088, 0.039, offset + 0.156],
        [-0.076, 0.06, offset + 0.17],
        [-0.036, 0.072, offset + 0.146],
      ],
      0.004,
      rubber,
    );
  }
  const mag = new T.Group();
  mag.position.set(0, -0.159, -0.272);
  root.add(mag);
  const w = smg ? 0.052 : 0.076,
    depth = smg ? 0.073 : 0.105,
    drop = dmr ? 0.073 : smg ? 0.148 : 0.12,
    curve = smg ? -0.009 : dmr ? 0.003 : 0.028;
  const d = depth / 2;
  profile(
    [
      [-d, 0.108],
      [d, 0.108],
      [d, -0.024],
      [d + curve, -drop],
      [-d + curve, -drop],
      [-d, -0.032],
    ],
    w,
    poly,
    mag,
  );
  box(0, -drop, -curve, w + 0.01, 0.016, depth + 0.014, rubber, mag);
  for (const s of [-1, 1])
    for (let j = -1; j < 2; j++) {
      const z = j * depth * 0.3;
      cord(
        [
          [(s * w) / 2, 0.062, z],
          [(s * w) / 2, -0.02, z],
          [(s * w) / 2, -drop + 0.01, z - curve],
        ],
        0.004,
        accent,
        mag,
      );
    }
  const bolt = box(0.057, 0.03, -0.196, 0.013, 0.026, 0.102, pin);
  return { mag, bolt, muzzle: -L - 0.065 - brake };
}
