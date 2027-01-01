import * as T from 'three';
// Original local texture library; shared by material and repeat scale.
const kinds = new Set([
  'weave',
  'hide',
  'alloy',
  'road',
  'dust',
  'slab',
  'concrete',
  'asphalt',
  'metal',
  'cloth',
  'wood',
  'plaster',
]);
const cache = new Map(),
  loader = new T.TextureLoader(),
  materials = new Set();
let anisotropy = 4,
  detail = true;
function load(kind, channel, sx, sy) {
  const key = [kind, channel, sx, sy].join(':');
  if (cache.has(key)) return cache.get(key);
  const t = loader.load(
    new URL(`../assets/materials/${kind}-${channel}.jpg`, import.meta.url).href,
    undefined,
    undefined,
    () => console.warn('BREACH texture unavailable:', kind, channel),
  );
  t.name = key;
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.repeat.set(sx, sy);
  t.anisotropy = anisotropy;
  t.colorSpace = channel === 'color' ? T.SRGBColorSpace : T.NoColorSpace;
  cache.set(key, t);
  return t;
}
export function applyMaterial(
  m,
  kind,
  { repeat = [1, 1], normal = 0.65, roughness = 1 } = {},
) {
  if (!kinds.has(kind)) throw new Error('Unknown material ' + kind);
  const [sx, sy] = repeat;
  m.map = load(kind, 'color', sx, sy);
  m.normalMap = load(kind, 'normal', sx, sy);
  m.roughnessMap = load(kind, 'rough', sx, sy);
  m.bumpMap = null;
  m.normalScale.set(normal, normal);
  m.roughness = roughness;
  materials.add({ m, normalMap: m.normalMap, roughnessMap: m.roughnessMap });
  if (!detail) {
    m.normalMap = null;
    m.roughnessMap = null;
  }
  m.needsUpdate = true;
  return m;
}
export function setMaterialQuality({
  normalMaps = true,
  anisotropy: level = 4,
} = {}) {
  anisotropy = level;
  detail = normalMaps;
  for (const t of cache.values()) {
    if (t.anisotropy !== level) {
      t.anisotropy = level;
      if (t.image) t.needsUpdate = true;
    }
  }
  for (const entry of materials) {
    const n = detail ? entry.normalMap : null,
      r = detail ? entry.roughnessMap : null;
    if (entry.m.normalMap !== n || entry.m.roughnessMap !== r) {
      entry.m.normalMap = n;
      entry.m.roughnessMap = r;
      entry.m.needsUpdate = true;
    }
  }
}
