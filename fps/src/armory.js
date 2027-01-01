import * as T from 'three';

// Same meshes and materials as the live weapon. No second renderer or repeated texture uploads.
export function createArmory(models, specs, world) {
  const $ = (id) => document.getElementById(id),
    stage = new T.Scene();
  const camera = new T.PerspectiveCamera(26, 1, 0.01, 24);
  const pivot = new T.Group();
  stage.add(pivot);
  const light = (x, y, z, color, intensity) => {
    const l = new T.DirectionalLight(color, intensity);
    l.position.set(x, y, z);
    stage.add(l);
  };
  light(-2, 4, 2, 0xffebd2, 3.1);
  light(1, 2, -2, 0xcae7ff, 3.7);
  light(2, -2, 3, 0xaccdee, 1);
  stage.add(new T.HemisphereLight(0xf7faff, 0x938474, 1.1));
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 768;
  const ctx = canvas.getContext('2d'),
    grad = ctx.createRadialGradient(530, 369, 15, 530, 369, 455);
  grad.addColorStop(0, '#53636b');
  grad.addColorStop(0.62, '#26343d');
  grad.addColorStop(1, '#0e171e');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 768, 768);
  ctx.fillStyle = 'rgba(209,238,252,.048)';
  for (let j = 0; j < 768; j += 32) {
    ctx.fillRect(0, j, 768, 1);
    ctx.fillRect(j, 0, 1, 768);
  }
  stage.background = new T.CanvasTexture(canvas);
  stage.background.colorSpace = T.SRGBColorSpace;
  const items = models.map((m) => {
    const group = new T.Group();
    for (const child of m.g.children) {
      if ([m.supportHand, m.firingHand, m.reticle, m.flash].includes(child))
        continue;
      const copy = child.clone();
      copy.traverse((o) => o.layers.set(0));
      group.add(copy);
    }
    const bounds = new T.Box3().setFromObject(group, true);
    group.position.copy(bounds.getCenter(new T.Vector3())).negate();
    group.visible = false;
    pivot.add(group);
    return { group, size: bounds.getSize(new T.Vector3()) };
  });
  let current = 0,
    spin = 0,
    tilt = 0,
    zoom = 1,
    drag = null;
  const pad = $('turntable'),
    list = $('armory');
  function reset() {
    spin = 1.24;
    tilt = 0.23;
    zoom = 1;
  }
  function show(i) {
    current = i;
    reset();
    $('loadout').value = String(i);
    items.forEach(({ group }, j) => {
      group.visible = i === j;
      $('frame' + j).setAttribute('aria-pressed', String(i === j));
    });
    $('gunName').textContent = specs[i].name.split(' /')[0];
    $('gunInfo').textContent = [
      'Rifle • Ring sight',
      'Pistol • Three-dot sights',
      'SMG • Reflex sight',
      'Marksman rifle • Scope',
    ][i];
    $('gunStats').textContent =
      specs[i].capacity +
      ' RDS    /    ' +
      specs[i].damage +
      ' DMG    /    ' +
      specs[i].reload +
      ' S RELOAD';
  }
  specs.forEach((s, i) => {
    const btn = document.createElement('button');
    btn.id = 'frame' + i;
    btn.textContent = $('loadout').options[i].text;
    btn.onclick = () => show(i);
    list.append(btn);
  });
  pad.onpointerdown = (e) => {
    pad.setPointerCapture(e.pointerId);
    drag = [e.clientX, e.clientY];
  };
  pad.onpointermove = (e) => {
    if (!drag) return;
    spin += (e.clientX - drag[0]) * 0.011;
    tilt = T.MathUtils.clamp(tilt + (e.clientY - drag[1]) * 0.009, -1.53, 1.53);
    drag = [e.clientX, e.clientY];
  };
  pad.onlostpointercapture = () => {
    drag = null;
  };
  pad.onwheel = (e) => {
    e.preventDefault();
    zoom = T.MathUtils.clamp(zoom * Math.exp(-e.deltaY * 0.001), 0.73, 2.1);
  };
  pad.ondblclick = reset;
  pad.onkeydown = (e) => {
    if (e.key === 'ArrowLeft') spin -= 0.16;
    else if (e.key === 'ArrowRight') spin += 0.16;
    else if (e.key === 'ArrowUp') tilt += 0.12;
    else if (e.key === 'ArrowDown') tilt -= 0.12;
    else if (e.key === 'Home') reset();
    else return;
    e.preventDefault();
  };
  $('restoreView').onclick = reset;
  return {
    set(open) {
      $('studio').hidden = !open;
      document.querySelector('.location').hidden = open;
      $('menu').classList.toggle('studioMode', open);
      drag = null;
      if (open) show(Number($('loadout').value));
    },
    render(renderer) {
      const rect = pad.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const { size } = items[current];
      const half =
        Math.max((size.z * 1.22 * rect.height) / rect.width, size.y * 1.78) / 2;
      camera.position.z = half / Math.tan((13 * Math.PI) / 180) / zoom + 0.08;
      camera.aspect = innerWidth / innerHeight;
      camera.setViewOffset(
        rect.width,
        rect.height,
        -rect.left,
        -rect.top,
        innerWidth,
        innerHeight,
      );
      pivot.rotation.set(tilt, spin, -0.05, 'XYZ');
      stage.environment = world.environment;
      stage.environmentIntensity = 0.85;
      renderer.autoClear = true;
      renderer.render(stage, camera);
    },
  };
}
