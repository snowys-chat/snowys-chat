import { buildFrame } from './frames.js?v=019';
import { glove as createGlove } from './gloves.js?v=019';
import { batchRigid } from './weapon-batch.mjs?v=019';
import { optic } from './optics.js?v=019';
import * as T from 'three';
import { bevelBox, detailMaterial } from './visuals.js?v=019';
import { sightHeights } from './sight.mjs?v=019';
export const specs = [
  {
    name: 'AR-04 / AUTO',
    capacity: 30,
    reserve: 120,
    interval: 0.1,
    damage: 34,
    reload: 1.55,
    recoil: 0.018,
    spread: 0.012,
    auto: true,
    zoom: 0.68,
  },
  {
    name: 'P-9 / SEMI',
    capacity: 12,
    reserve: 60,
    interval: 0.22,
    damage: 42,
    reload: 1.1,
    recoil: 0.028,
    spread: 0.008,
    auto: false,
    zoom: 0.76,
  },
  {
    name: 'VX-7 / SMG',
    capacity: 32,
    reserve: 128,
    interval: 0.072,
    damage: 24,
    reload: 1.35,
    recoil: 0.012,
    spread: 0.018,
    auto: true,
    zoom: 0.77,
  },
  {
    name: 'MR-12 / DMR',
    capacity: 10,
    reserve: 50,
    interval: 0.34,
    damage: 58,
    reload: 1.8,
    recoil: 0.04,
    spread: 0.004,
    auto: false,
    zoom: 0.49,
    sound: 'heavy',
  },
];
export function weaponModel(index = 0) {
  const pistol = index === 1,
    smg = index === 2,
    dmr = index === 3,
    g = new T.Group();
  const metal = new T.MeshStandardMaterial({
      color: 0x303638,
      metalness: 0.65,
      roughness: 0.45,
    }),
    poly = new T.MeshStandardMaterial({ color: 0x292d2a, roughness: 0.88 }),
    accent = new T.MeshStandardMaterial({
      color: 0x555b58,
      metalness: 0.65,
      roughness: 0.48,
    }),
    rubber = new T.MeshStandardMaterial({ color: 0x1b201d, roughness: 0.95 });
  for (const m of [metal, accent]) {
    detailMaterial(m, 'metal');
    m.map = null;
    m.normalScale.setScalar(0.11);
    m.roughness = 0.55;
  }
  const box = (x, y, z, w, h, d, m = metal, parent = g) => {
    const o = new T.Mesh(bevelBox(w, h, d), m);
    o.position.set(x, y, z);
    parent.add(o);
    return o;
  };
  const tube = (x, y, z, len, r, m = metal, r2 = r) => {
    const o = new T.Mesh(new T.CylinderGeometry(r, r2, len, 16), m);
    o.rotation.x = Math.PI / 2;
    o.position.set(x, y, z);
    g.add(o);
    return o;
  };
  const h = sightHeights[index];
  const { mag, bolt, muzzle } = buildFrame(
    index,
    g,
    box,
    tube,
    metal,
    poly,
    accent,
    rubber,
  );
  const reticle = optic(index, h, g, box, metal, accent, rubber);
  mag.userData.homeY = mag.position.y;
  bolt.userData.homeZ = bolt.position.z;
  const firingHand = createGlove(
    g,
    box,
    0.052,
    -0.155,
    pistol ? -0.088 : -0.027,
    -0.18,
    false,
  );
  const supportHand = createGlove(
    g,
    box,
    pistol ? -0.059 : -0.068,
    pistol ? -0.151 : -0.056,
    pistol ? -0.124 : smg ? -0.44 : dmr ? -0.706 : -0.546,
    pistol ? -0.19 : 0.07,
    true,
  );
  // Small receiver identification in original fictional branding, not a copied firearm asset.
  const label = document.createElement('canvas');
  label.width = 256;
  label.height = 64;
  const ctx = label.getContext('2d');
  ctx.clearRect(0, 0, 256, 64);
  ctx.fillStyle = pistol ? '#252b2d' : '#111619';
  ctx.font = 'bold 30px monospace';
  ctx.fillText(['AR-04', 'P-9', 'VX-7', 'MR-12'][index], 8, 33);
  ctx.font = '13px monospace';
  ctx.fillText('BREACH / FIELD SERIES', 8, 53);
  const labelMap = new T.CanvasTexture(label);
  labelMap.colorSpace = T.SRGBColorSpace;
  const labelMat = new T.MeshBasicMaterial({
    map: labelMap,
    transparent: true,
    depthWrite: false,
    opacity: 0.72,
  });
  const mark = new T.Mesh(new T.PlaneGeometry(0.126, 0.0315), labelMat);
  mark.rotation.y = -Math.PI / 2;
  mark.position.set(
    pistol ? -0.046 : -0.053,
    pistol ? 0.013 : -0.001,
    pistol ? -0.013 : -0.249,
  );
  (pistol ? bolt : g).add(mark);
  const flash = new T.Group();
  flash.position.set(0, pistol ? 0 : 0.005, muzzle);
  const flare = document.createElement('canvas');
  flare.width = flare.height = 128;
  const fc = flare.getContext('2d');
  const gradient = fc.createRadialGradient(64, 64, 0, 64, 64, 62);
  gradient.addColorStop(0, 'rgba(255,255,255,1)');
  gradient.addColorStop(0.16, 'rgba(255,239,170,.95)');
  gradient.addColorStop(0.4, 'rgba(255,156,48,.65)');
  gradient.addColorStop(1, 'rgba(255,80,10,0)');
  fc.fillStyle = gradient;
  fc.fillRect(0, 0, 128, 128);
  const ft = new T.CanvasTexture(flare);
  ft.colorSpace = T.SRGBColorSpace;
  const fm = new T.MeshBasicMaterial({
    map: ft,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    side: T.DoubleSide,
    toneMapped: false,
  });
  for (const rot of [0, Math.PI / 2]) {
    const o = new T.Mesh(new T.PlaneGeometry(0.19, 0.14), fm);
    o.rotation.y = rot;
    o.position.z = -0.05;
    flash.add(o);
  }
  const core = new T.Mesh(new T.PlaneGeometry(0.11, 0.11), fm);
  core.position.z = -0.095;
  flash.add(core);
  flash.visible = false;
  g.add(flash);
  for (const part of [firingHand, supportHand, mag, bolt, reticle])
    batchRigid(part, [part.userData.sleeve]);
  batchRigid(g, [mag, bolt]);
  return { g, firingHand, reticle, flash, mag, bolt, supportHand, sightY: h };
}
