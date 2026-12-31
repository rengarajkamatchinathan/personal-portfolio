// The camera. In the story it follows a composed route; in play it hangs behind the king like a third-person game.
window.makeCastleCamera = ({ THREE, camera, cameraBlocked }) => {
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const mix = (a, b, k) => a + (b - a) * k;
const smooth = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const ease = (rate, dt) => 1 - Math.exp(-rate * dt);
const pose = () => ({ at: new THREE.Vector3(), look: new THREE.Vector3(), fov: 45, shift: 0 });
const copy = (to, from) => { to.at.copy(from.at); to.look.copy(from.look); to.fov = from.fov; to.shift = from.shift; };

const now = pose(), goal = pose(), from = pose();
const pivot = new THREE.Vector3(), eye = new THREE.Vector3();
let blend = 1, yaw = 0, pitch = .1, zoom = 7.4, arm = 7.4, idle = 9;

// Glide from the current view to the next kind of view
const change = () => { copy(from, now); blend = 0; };

const story = (dt, { at, look, shift, fov }, snap) => {
  const k = snap ? 1 : ease(3.6, dt);
  goal.at.lerp(at, k); goal.look.lerp(look, k);
  goal.fov = fov; goal.shift = mix(goal.shift, shift, k);
  if (snap) blend = 1;
};

const startPlay = (king, height) => {
  change();
  yaw = king.yaw + Math.PI; pitch = .1; zoom = arm = 7.4; idle = 9;
  pivot.set(king.x, height + 2.75, king.z);
};

/** turn: pointer movement since the last frame, already in radians. */
const play = (dt, { king, height, turn, wide, gait }) => {
  idle = turn.x || turn.y ? 0 : idle + dt;
  yaw -= turn.x; pitch = clamp(pitch + turn.y, -.42, 1.05); zoom = clamp(zoom * (1 + turn.zoom), 4, 13);
  const pace = clamp(king.speed / 6.6);
  // Left alone, it swings round behind him; walking towards the camera does not spin it
  if (idle > .9) {
    const off = king.yaw + Math.PI - yaw, k = smooth(.9, 2, idle);
    yaw += Math.sin(off) * dt * k * (.35 + pace) * (king.speed > .4 ? 1.5 : 0);
    if (king.speed > .4) pitch += ((king.rise < -.2 ? .24 : .1) - pitch) * ease(.8 * k, dt);
  }
  // It trails him a little, more softly over steps
  pivot.x += (king.x - pivot.x) * ease(9, dt); pivot.z += (king.z - pivot.z) * ease(9, dt);
  pivot.y += (height + mix(2.75, 2.3, king.sit) - pivot.y) * ease(6, dt);

  const bx = Math.sin(yaw), bz = Math.cos(yaw), rx = bz, rz = -bx, flat = Math.cos(pitch), up = Math.sin(pitch), shoulder = .85 * (1 - king.sit);
  // Shorten the arm where something is in the way: quickly in, slowly out
  const want = zoom * wide * (1 + pace * .14);
  let free = want;
  for (let d = .6; d <= want + .3; d += .3) {
    const s = shoulder * Math.min(1, d / 2);
    if (cameraBlocked(pivot.x + bx * flat * d + rx * s, pivot.y + up * d, pivot.z + bz * flat * d + rz * s)) { free = Math.max(1.4, d - .5); break; }
  }
  arm += (Math.min(want, free) - arm) * ease(free < arm ? 16 : 2.6, dt);
  const s = shoulder * Math.min(1, arm / 2), bob = Math.cos(gait * Math.PI * 4) * .018 * smooth(.3, 1, pace * 2);
  eye.set(pivot.x + rx * s, pivot.y + bob, pivot.z + rz * s);
  goal.at.set(eye.x + bx * flat * arm, eye.y + up * arm, eye.z + bz * flat * arm);
  goal.look.set(eye.x - bx * flat * 12, eye.y - up * 12, eye.z - bz * flat * 12);
  goal.fov = mix(goal.fov, mix(50, 58, smooth(.45, 1, pace)), ease(3, dt)); goal.shift = 0;
};

const apply = (dt, W, H, lift) => {
  blend = Math.min(1, blend + dt / 1.5);
  const k = smooth(0, 1, blend);
  now.at.lerpVectors(from.at, goal.at, k); now.look.lerpVectors(from.look, goal.look, k);
  now.fov = mix(from.fov, goal.fov, k); now.shift = mix(from.shift, goal.shift, k);
  camera.fov = now.fov; camera.position.copy(now.at); camera.lookAt(now.look);
  camera.setViewOffset(W, H, -now.shift * W, lift * H, W, H);
  camera.updateMatrixWorld();
};

return { story, startPlay, play, change, apply, yaw: () => yaw };
};
