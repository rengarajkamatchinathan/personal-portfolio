// How the king moves through the castle: weight, turning, stairs, walls and the throne.
// Story scrolling and the keyboard both steer him through update(), so he always moves the same way.
window.makeCastlePlayer = ({ blocked, stepHeight, FIELD }) => {
const WALK = 2.9, RUN = 6.6, SPEED_UP = 4.6, SLOW_DOWN = 8;
const SPOT = { x: 0, z: -79.1 }; // where he stands before sitting down
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const mix = (a, b, k) => a + (b - a) * k;
const smooth = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const angle = (a) => Math.atan2(Math.sin(a), Math.cos(a)); // shortest way round
const ease = (rate, dt) => 1 - Math.exp(-rate * dt);

// yaw 0 looks away from the throne (+z); PI looks towards it
const king = { x: 0, z: 0, yaw: Math.PI, speed: 0, turnRate: 0, accel: 0, rise: 0, sit: 0, wake: 0, align: 0 };
let sitting = 0, seatedFor = 0;

const place = (x, z, yaw = Math.PI, seated = false) => {
  sitting = seated ? 1 : 0; seatedFor = seated ? 9 : 0;
  Object.assign(king, { x, z, yaw: seated ? 0 : yaw, speed: 0, turnRate: 0, accel: 0, sit: sitting, wake: sitting, align: sitting });
  if (seated) Object.assign(king, SPOT);
};

const turnTo = (yaw, dt, most) => {
  const rate = clamp(angle(yaw - king.yaw) * 6.5, -most, most);
  king.turnRate += (rate - king.turnRate) * ease(11, dt);
  king.yaw = angle(king.yaw + king.turnRate * dt);
};

// Slides along walls instead of stopping dead
const move = (dx, dz, doorOpen) => {
  const free = (x, z) => !blocked(x, z, doorOpen) && Math.abs(stepHeight(z, x) - stepHeight(king.z, king.x)) < .8;
  const { x, z } = king;
  if (free(x + dx, z + dz)) { king.x += dx; king.z += dz; }
  else if (Math.abs(dx) > 1e-5 && free(x + dx, z)) king.x += dx;
  else if (Math.abs(dz) > 1e-5 && free(x, z + dz)) king.z += dz;
  return Math.hypot(king.x - x, king.z - z);
};

/** steer: x and z give the direction, pace is 0 to 1 for walking and up to 2 for running; face: which way to stand. */
const update = (dt, { x: sx = 0, z: sz = 0, pace = 0, sit = false, face = null }, doorOpen) => {
  const fromSpot = Math.hypot(SPOT.x - king.x, SPOT.z - king.z);
  let heading = pace > 0 ? Math.atan2(sx, sz) : face;
  king.align += ((sit && fromSpot < .4 ? smooth(1.2, .1, Math.abs(king.yaw)) : 0) - king.align) * ease(8, dt);

  if (sit || sitting > 0) {
    pace = 0;
    if (sit && sitting === 0 && fromSpot > .3) { // go to the throne
      heading = Math.atan2(SPOT.x - king.x, SPOT.z - king.z);
      pace = clamp(fromSpot * .5, .3, 1);
    } else {
      heading = 0; // face the hall
      if (sitting === 0) { const k = ease(5, dt); king.x += (SPOT.x - king.x) * k; king.z += (SPOT.z - king.z) * k; }
      const settled = Math.abs(king.yaw) < .04 && king.speed < .1;
      if (sit && (sitting > 0 || settled)) sitting = Math.min(1, sitting + dt / 1.7);
      if (!sit) sitting = Math.max(0, sitting - dt / 1.3);
    }
  }
  seatedFor = sitting === 1 ? seatedFor + dt : 0;
  king.sit = smooth(0, 1, sitting);
  king.wake += ((seatedFor > .9 ? 1 : 0) - king.wake) * ease(seatedFor ? 1.8 : 6, dt);

  // Stairs shorten his stride, so they slow him down
  const fx = Math.sin(king.yaw), fz = Math.cos(king.yaw);
  const rise = (stepHeight(king.z + fz * 1.2, king.x + fx * 1.2) - stepHeight(king.z - fz * 1.2, king.x - fx * 1.2)) / .86;
  king.rise += (clamp(rise * (king.z > FIELD ? .3 : 1), -1, 1) - king.rise) * ease(7, dt);
  let goal = pace <= 1 ? WALK * pace : mix(WALK, RUN, clamp(pace - 1));
  goal *= mix(1, .72, Math.abs(king.rise));

  if (heading === null) king.turnRate *= 1 - ease(12, dt);
  if (heading !== null) {
    goal *= mix(1, .1, smooth(.8, 2.1, Math.abs(angle(heading - king.yaw)))); // slows to turn sharply
    turnTo(heading, dt, mix(3.6, 2.7, clamp(king.speed / RUN)));
  } else king.yaw = angle(king.yaw + king.turnRate * dt);

  const before = king.speed;
  king.speed += clamp(goal - king.speed, -SLOW_DOWN * dt, SPEED_UP * dt * mix(.75, 1, clamp(king.speed / WALK)));
  if (king.speed > 1e-3) {
    const step = king.speed * dt, moved = move(Math.sin(king.yaw) * step, Math.cos(king.yaw) * step, doorOpen);
    if (moved < step * .98) king.speed = Math.min(king.speed, mix(king.speed, moved / Math.max(dt, 1e-4), ease(14, dt)));
  }
  king.accel += ((dt ? (king.speed - before) / dt : 0) - king.accel) * ease(7, dt);
  return king;
};

return { king, place, update, canSit: () => sitting === 0 && Math.hypot(SPOT.x - king.x, SPOT.z - king.z) < 5, isSeated: () => sitting > 0 };
};
