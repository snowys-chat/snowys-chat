// Independent implementation of projection-limited acceleration and stop-speed friction.
// Reference concepts: Quake III PM_Accelerate / PM_Friction and Source AirAccelerate.
// BREACH-specific tuning, not CS2 engine code. Units: metres, seconds.
export const tuning = Object.freeze({
  walk: 6,
  sprint: 8.5,
  crouch: 3,
  ads: 3.8,
  maxAir: 17,
  gravity: 25,
  jump: 6.8,
  groundAccel: 18,
  groundFriction: 11,
  stopSpeed: 6,
  airProjection: 1.5,
  airAccel: 22,
  slideDuration: 1.05,
  slideCooldown: 0.8,
});
export function movementState() {
  return {
    vx: 0,
    vz: 0,
    vy: 0,
    slide: 0,
    slideHeld: false,
    jumpHeld: false,
    jumpBuffer: 0,
    cooldown: 0,
    slideReady: true,
    hops: 0,
    peak: 0,
  };
}
export function clearMovementInput(s) {
  s.jumpHeld = false;
  s.jumpBuffer = 0;
  s.slideHeld = false;
}
export const speed = (s) => Math.hypot(s.vx, s.vz);
function scale(s, k) {
  s.vx *= k;
  s.vz *= k;
}
function friction(s, dt, rate, stop) {
  const v = speed(s);
  if (v > 0) scale(s, Math.max(0, v - Math.max(v, stop) * rate * dt) / v);
}
function accelerate(s, x, z, cap, budget) {
  const add = Math.min(cap - (s.vx * x + s.vz * z), budget);
  if (add > 0) {
    s.vx += x * add;
    s.vz += z * add;
  }
}
export function stepMovement(s, input, grounded, dt) {
  const t = tuning;
  let x = input.x,
    z = input.z;
  const n = Math.hypot(x, z);
  if (n) {
    x /= n;
    z /= n;
  }
  const press = input.slidePressed || (input.crouch && !s.slideHeld);
  s.slideHeld = !!input.crouch;
  if (input.jumpPressed || (input.jump && !s.jumpHeld)) s.jumpBuffer = 0.09;
  s.jumpHeld = !!input.jump;
  s.cooldown = Math.max(0, s.cooldown - dt);
  const v = speed(s);
  if (grounded && !s.slide && s.cooldown === 0 && v <= t.sprint + 0.15)
    s.slideReady = true;
  if (
    grounded &&
    press &&
    v >= 5.7 &&
    !input.ads &&
    !s.slide &&
    s.cooldown === 0 &&
    s.slideReady
  ) {
    s.slide = t.slideDuration;
    s.slideReady = false;
    scale(s, Math.max(v, Math.min(11, v + 2.5)) / v);
  }
  if (s.slide && input.ads) {
    s.slide = 0;
    s.cooldown = t.slideCooldown;
  }
  const jumping =
    grounded &&
    (s.jumpBuffer > 0 || (input.autoHop !== false && input.jump)) &&
    (!input.crouch || s.slide > 0);
  if (jumping) {
    s.vy = t.jump;
    s.jumpBuffer = 0;
    if (s.slide > 0) s.cooldown = t.slideCooldown;
    s.slide = 0;
    s.hops++;
  }
  if (!grounded || jumping) {
    // Turning alone never accelerates; only a requested direction with available projection does.
    if (n) {
      const assist = 0.8; // Shared across all loadouts and graphics settings.
      // Keep the strafe impulse, then turn horizontal momentum toward the requested heading.
      const dot = s.vx * x + s.vz * z;
      if (v > 0.01 && dot < -0.92 * v) {
        // Opposite input brakes through zero instead of picking an arbitrary turning side.
        scale(s, Math.max(0, 1 - ((33 + assist * 32) * dt) / v));
      } else {
        accelerate(s, x, z, t.airProjection, t.airAccel * t.airProjection * dt);
        {
          const current = speed(s);
          const remaining = Math.atan2(
            s.vx * z - s.vz * x,
            s.vx * x + s.vz * z,
          );
          const limit = assist * 9.6 * dt;
          const turn = Math.max(-limit, Math.min(limit, remaining));
          const c = Math.cos(turn),
            q = Math.sin(turn),
            oldX = s.vx;
          s.vx = c * oldX - q * s.vz;
          s.vz = q * oldX + c * s.vz;
          // Build usable speed from a standing jump or wall stop, without boosting a sprint.
          const target = input.ads ? t.ads : input.sprint ? t.sprint : t.walk;
          if (current > 0 && current < target)
            scale(s, Math.min(target, current + assist * 26 * dt) / current);
        }
      }
    }
  } else if (s.slide > 0) {
    friction(s, dt, 0.85, 0);
    // Steer by rotating the existing velocity, without injecting additional kinetic energy.
    const sv = speed(s);
    if (n && sv > 0) {
      const a = Math.atan2(s.vz, s.vx),
        b = Math.atan2(z, x),
        delta = Math.atan2(Math.sin(b - a), Math.cos(b - a));
      const turn = Math.max(-1.25 * dt, Math.min(1.25 * dt, delta));
      s.vx = Math.cos(a + turn) * sv;
      s.vz = Math.sin(a + turn) * sv;
    }
    s.slide = Math.max(0, s.slide - dt);
    if (speed(s) < 4) s.slide = 0;
    if (!s.slide) s.cooldown = t.slideCooldown;
    s.hops = 0;
  } else {
    s.hops = 0;
    const target = input.crouch
      ? t.crouch
      : input.ads
        ? t.ads
        : input.sprint
          ? t.sprint
          : t.walk;
    friction(s, dt, t.groundFriction, t.stopSpeed);
    if (n) {
      accelerate(s, x, z, target, t.groundAccel * target * dt);
      const current = speed(s);
      if (current > target) scale(s, target / current);
    }
  }
  const v2 = speed(s);
  if (v2 > t.maxAir) scale(s, t.maxAir / v2);
  s.peak = Math.max(s.peak, speed(s));
  s.jumpBuffer = Math.max(0, s.jumpBuffer - dt);
  s.vy -= t.gravity * dt;
}
export function integratePosition(s, p, dt, blocked) {
  p.y = Math.max(0, p.y + s.vy * dt);
  if (!p.y && s.vy < 0) s.vy = 0;
  const x = p.x + s.vx * dt,
    z = p.z + s.vz * dt;
  if (Math.abs(x) <= 41 && !blocked(x, p.z, p.y)) p.x = x;
  else s.vx = 0;
  if (Math.abs(z) <= 41 && !blocked(p.x, z, p.y)) p.z = z;
  else s.vz = 0;
}
