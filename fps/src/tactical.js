import * as T from 'three';
import { names, hold, radius } from './relay.mjs?v=018';

export function tactical(scene, map) {
  const $ = (id) => document.getElementById(id);
  const radar = $('radar'),
    ctx = radar.getContext('2d');
  const base = document.createElement('canvas');
  base.width = base.height = 300;
  const b = base.getContext('2d');
  b.fillStyle = 'rgba(9,18,24,.83)';
  b.fillRect(0, 0, 300, 300);
  b.fillStyle = '#ffffff1c';
  for (let i = 0; i < 300; i += 30) {
    b.fillRect(i, 0, 1, 300);
    b.fillRect(0, i, 300, 1);
  }
  b.fillStyle = '#708087';
  for (const o of map.obstacles)
    b.fillRect(
      150 + (o.x - o.w / 2) * 3.4,
      150 + (o.z - o.d / 2) * 3.4,
      o.w * 3.4,
      o.d * 3.4,
    );
  const circle = new T.Group();
  scene.add(circle);
  circle.visible = false;
  const paint = new T.MeshBasicMaterial({
    color: 0xffbb49,
    transparent: true,
    opacity: 0.96,
    depthWrite: false,
    side: T.DoubleSide,
    toneMapped: false,
  });
  const ring = new T.Mesh(new T.RingGeometry(radius - 0.16, radius, 80), paint);
  ring.rotation.x = -Math.PI / 2;
  circle.add(ring);
  const fill = paint.clone();
  fill.opacity = 0.095;
  const disc = new T.Mesh(new T.CircleGeometry(radius, 64), fill);
  disc.rotation.x = -Math.PI / 2;
  circle.add(disc);
  for (let i = 0; i < 12; i++) {
    const a = (Math.PI * i) / 6,
      post = new T.Mesh(new T.BoxGeometry(0.075, 0.55, 0.075), paint);
    post.position.set(Math.cos(a) * radius, 0.275, Math.sin(a) * radius);
    circle.add(post);
  }
  function update(player, yaw, relay, show) {
    circle.visible = !!relay && !relay.done;
    $('objective').hidden = !circle.visible;
    radar.hidden = !show;
    if (show) {
      ctx.clearRect(0, 0, 300, 300);
      ctx.drawImage(base, 0, 0);
    }
    if (circle.visible) {
      const [x, z] = relay.points[relay.index],
        d = Math.hypot(x - player.x, z - player.z);
      circle.position.set(x, 0.043, z);
      const color =
        relay.status === 'CONTESTED'
          ? '#ff7251'
          : relay.inside
            ? '#5ce1c1'
            : '#ffbb49';
      paint.color.set(color);
      fill.color.copy(paint.color);
      $('objective').style.setProperty('--signal', color);
      $('pointName').textContent =
        names[relay.index] + '  /  ' + Math.ceil(d) + ' m';
      $('pointState').textContent = relay.status;
      $('progress').style.width = (100 * relay.progress) / hold + '%';
      $('bearing').style.transform =
        'rotate(' + (Math.atan2(x - player.x, player.z - z) + yaw) + 'rad)';
      $('bearing').style.visibility = relay.inside ? 'hidden' : 'visible';
      if (show)
        relay.points.forEach(([px, pz], i) => {
          ctx.fillStyle =
            i === relay.index ? color : i < relay.index ? '#5ce1c1' : '#afbac4';
          ctx.beginPath();
          ctx.arc(150 + px * 3.4, 150 + pz * 3.4, 15, 0, 7);
          ctx.fill();
          ctx.font = 'bold 22px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillStyle = '#111a20';
          ctx.fillText('ABC'[i], 150 + px * 3.4, 158 + pz * 3.4);
        });
    }
    if (show) {
      ctx.save();
      ctx.translate(150 + player.x * 3.4, 150 + player.z * 3.4);
      ctx.rotate(-yaw);
      ctx.fillStyle = '#fff';
      ctx.strokeStyle = '#13202a';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, -16);
      ctx.lineTo(11, 11);
      ctx.lineTo(0, 6);
      ctx.lineTo(-11, 11);
      ctx.closePath();
      ctx.stroke();
      ctx.fill();
      ctx.restore();
    }
  }
  return { update };
}
