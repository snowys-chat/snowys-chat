const ramp = (p, a, b) => {
  const x = Math.min(1, Math.max(0, (p - a) / (b - a)));
  return x * x * (3 - 2 * x);
};
export function handling(progress, index) {
  const grip = ramp(progress, 0.02, 0.18) * (1 - ramp(progress, 0.69, 0.88));
  const turn = ramp(progress, 0, 0.2) * (1 - ramp(progress, 0.73, 1));
  const pull = ramp(progress, 0.18, 0.37) * (1 - ramp(progress, 0.46, 0.69));
  return {
    grip,
    turn,
    pull,
    travel: [0.285, 0.19, 0.305, 0.26][index],
    angle: [0.65, 0.45, 0.78, 0.57][index],
  };
}

// Distance-based gait, transient landing compression and eased transitions. None alter ballistics.
export function motionState() {
  return { phase: 0, walk: 0, run: 0, slide: 0, lift: 0, land: 0, air: false };
}
export function advanceMotion(s, dt, speed, sprinting, sliding, grounded, vy) {
  const damp = (a, b, k) => a + (b - a) * (1 - Math.exp(-k * dt));
  if (grounded && s.air) s.land = 1;
  s.air = !grounded;
  s.land = damp(s.land, 0, 12);
  s.walk = damp(s.walk, grounded && !sliding ? Math.min(speed / 5, 1) : 0, 13);
  s.run = damp(
    s.run,
    sprinting && grounded && !sliding ? Math.min(speed / 8, 1) : 0,
    14,
  );
  s.slide = damp(s.slide, sliding ? 1 : 0, 16);
  s.lift = damp(s.lift, grounded ? 0 : Math.max(-1, Math.min(1, vy / 7)), 11);
  s.phase = (s.phase + speed * dt * 3.15) % (2 * Math.PI);
}
export function handlingOffsets(s, index, aim, reload, inspect, swap, kick) {
  const u = 1 - aim,
    c = 1 - inspect,
    r = s.run * u * (1 - reload) * c;
  const weight = u * (1 - reload) * c,
    step = Math.sin(s.phase),
    bounce = Math.cos(s.phase * 2);
  const move = s.walk * weight,
    dip = s.slide * weight;
  const check = ramp(inspect, 0.0, 0.33) * (1 - ramp(inspect, 0.77, 1));
  const rotate = check * (0.78 + 0.22 * Math.sin(inspect * 6));
  const equip = ramp(swap, 0, 0.22),
    drive = [1, 0.72, 0.88, 1.12][index];
  return {
    x:
      move * step * 0.009 -
      r * 0.085 +
      dip * 0.024 -
      rotate * 0.08 +
      equip * 0.08,
    y:
      move * bounce * 0.006 -
      r * 0.055 -
      dip * 0.04 -
      (s.land * 0.039 + s.lift * 0.018) * weight +
      check * 0.11 -
      equip * 0.33,
    z: r * 0.015 + dip * 0.034 - check * 0.16 - equip * 0.05,
    pitch:
      weight * (-s.lift * 0.087 - s.land * 0.095 + kick * drive * 0.9) -
      r * 0.21 +
      check * 0.14 -
      equip * 0.46,
    yaw: r * 0.5 + rotate * 0.94 + move * 0.012 * step + dip * 0.085,
    roll:
      -r * 0.37 +
      move * step * 0.028 -
      dip * 0.43 -
      check * (0.27 + Math.sin(inspect * 8) * 0.39) +
      equip * 0.42,
  };
}
export function fingerPose(p, kick) {
  const reach = ramp(p, 0.01, 0.085) * (1 - ramp(p, 0.1, 0.18));
  const release = ramp(p, 0.69, 0.75) * (1 - ramp(p, 0.78, 0.9));
  const seat = ramp(p, 0.6, 0.69) * (1 - ramp(p, 0.69, 0.76));
  return { open: reach + release, seat, trigger: Math.min(1, kick * 40) };
}
