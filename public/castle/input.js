// Keyboard, mouse and touch while the visitor is walking the king.
window.makeCastleInput = (canvas, { onLeave, onSit }) => {
const KEYS = { KeyW: [0, 1], ArrowUp: [0, 1], KeyS: [0, -1], ArrowDown: [0, -1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0] };
const STICK = 60; // pixels from rest to a full walk; further is a run
const held = new Set(), turn = { x: 0, y: 0, zoom: 0 };
let on = false, stick = null, look = null, wasLocked = false;

const lock = () => { // not available everywhere; dragging works without it
  try { const p = canvas.requestPointerLock?.(); if (p) p.catch(() => {}); } catch { /* drag instead */ }
};
const down = (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.code === 'Escape') { onLeave(); return; }
  if (e.code === 'KeyE' && !e.repeat) onSit();
  if (KEYS[e.code] || e.code === 'Space') e.preventDefault();
  held.add(e.code);
};
const up = (e) => held.delete(e.code);
const release = () => { held.clear(); stick = look = null; };
const press = (e) => {
  if (e.pointerType === 'mouse') { if (document.pointerLockElement !== canvas) lock(); look = { id: e.pointerId }; return; }
  canvas.setPointerCapture?.(e.pointerId);
  if (e.clientX < innerWidth / 2 && !stick) stick = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0 };
  else look = { id: e.pointerId, x: e.clientX, y: e.clientY };
};
const drag = (e) => {
  if (stick && e.pointerId === stick.id) { stick.dx = (e.clientX - stick.x) / STICK; stick.dy = (e.clientY - stick.y) / STICK; return; }
  if (e.pointerType === 'mouse') {
    if (document.pointerLockElement !== canvas && !look) return;
    turn.x += e.movementX * .0024; turn.y += e.movementY * .002;
  } else if (look && e.pointerId === look.id) {
    turn.x += (e.clientX - look.x) * .006; turn.y += (e.clientY - look.y) * .005; look.x = e.clientX; look.y = e.clientY;
  }
};
const lift = (e) => { if (stick?.id === e.pointerId) stick = null; if (look?.id === e.pointerId) look = null; };
const wheel = (e) => { e.preventDefault(); turn.zoom += Math.sign(e.deltaY) * .08; };
// The browser keeps the first Escape for itself to free the mouse, so that also leaves
const lockChange = () => {
  const locked = document.pointerLockElement === canvas;
  if (wasLocked && !locked && on && document.hasFocus()) onLeave();
  wasLocked = locked;
};
const LISTENERS = [[window, 'keydown', down], [window, 'keyup', up], [window, 'blur', release], [canvas, 'pointerdown', press], [canvas, 'pointermove', drag],
  [canvas, 'pointerup', lift], [canvas, 'pointercancel', lift], [canvas, 'wheel', wheel], [document, 'pointerlockchange', lockChange]];

return {
  setActive: (next) => {
    if (next === on) return;
    on = next; release();
    for (const [target, name, fn] of LISTENERS) on ? target.addEventListener(name, fn, { passive: false }) : target.removeEventListener(name, fn);
    if (on) { if (matchMedia('(pointer: fine)').matches) lock(); }
    else { wasLocked = false; if (document.pointerLockElement === canvas) document.exitPointerLock(); }
  },
  /** Pointer movement since the last call. */
  takeTurn: () => { const t = { ...turn }; turn.x = turn.y = turn.zoom = 0; return t; },
  /** Direction on screen (right, forward) and pace: up to 1 walks, up to 2 runs. */
  steer: () => {
    let right = 0, ahead = 0;
    for (const code of held) if (KEYS[code]) { right += KEYS[code][0]; ahead += KEYS[code][1]; }
    if (right || ahead) return { right, ahead, pace: held.has('ShiftLeft') || held.has('ShiftRight') ? 2 : 1 };
    if (!stick) return { right: 0, ahead: 0, pace: 0 };
    const size = Math.hypot(stick.dx, stick.dy);
    return { right: stick.dx, ahead: -stick.dy, pace: size < .15 ? 0 : size < 1.3 ? Math.min(1, size) : 2 };
  }
};
};
