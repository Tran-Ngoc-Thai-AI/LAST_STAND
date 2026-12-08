// Bàn phím + chuột (khóa con trỏ). Ghi hướng nhìn vào `look`, trả vector di chuyển qua move().
export function createDesktopInput(canvas, look, opts) {
  const keys = new Set();
  addEventListener('keydown', (e) => {
    if (e.repeat) return;
    keys.add(e.code);
    if (e.code === 'Space') { look.jumpQueued = true; e.preventDefault(); }
    opts.onUse?.('desktop');
  });
  addEventListener('keyup', (e) => keys.delete(e.code));
  addEventListener('blur', () => keys.clear());
  canvas.addEventListener('mousedown', (e) => {
    if (e.pointerType === 'touch' || document.body.classList.contains('touch')) return;
    if (document.pointerLockElement !== canvas) Promise.resolve(canvas.requestPointerLock?.()).catch(() => {});
  });
  document.addEventListener('mousemove', (e) => {
    if (document.pointerLockElement !== canvas) return;
    const s = 0.0022 * opts.sensitivity();
    look.yaw -= e.movementX * s;
    look.pitch = Math.max(-opts.maxPitch, Math.min(opts.maxPitch, look.pitch - e.movementY * s));
  });
  const k = (c) => (keys.has(c) ? 1 : 0);
  return { move: () => [k('KeyD') - k('KeyA'), k('KeyW') - k('KeyS')] };
}
