// Bàn phím + chuột (khóa con trỏ). Ghi hướng nhìn vào `look`, trả vector di chuyển qua move().
export function createDesktopInput(canvas, look, opts) {
  const keys = new Set();
  addEventListener('keydown', (e) => {
    if (e.repeat || e.target.closest?.('input, textarea, select')) return; // đang gõ ô nhập (tên phòng, mật khẩu): không chặn Space/Tab
    keys.add(e.code);
    if (e.code === 'Space') { look.jumpQueued = true; e.preventDefault(); }
    if (e.code === 'Tab') { look.score = true; e.preventDefault(); }
    if (e.code === 'KeyE') look.pickQueued = true;
    opts.onUse?.('desktop');
  });
  addEventListener('keyup', (e) => { keys.delete(e.code); if (e.code === 'Tab') { look.score = false; e.preventDefault(); } });
  addEventListener('blur', () => { keys.clear(); look.fire = false; look.score = false; look.alt = false; });
  addEventListener('mouseup', (e) => { if (e.button === 0) look.fire = false; if (e.button === 2) look.alt = false; });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  canvas.addEventListener('mousedown', (e) => {
    if (e.pointerType === 'touch' || document.body.classList.contains('touch')) return;
    if (document.pointerLockElement !== canvas) Promise.resolve(canvas.requestPointerLock?.()).catch(() => {});
    else if (e.button === 0) look.fire = true;
    else if (e.button === 2) look.alt = true; // chuột phải: ngắm zoom
  });
  document.addEventListener('pointerlockchange', () => { if (document.pointerLockElement !== canvas) look.fire = false; });
  document.addEventListener('mousemove', (e) => {
    if (document.pointerLockElement !== canvas) return;
    const s = 0.0022 * opts.sensitivity();
    look.yaw -= e.movementX * s;
    look.pitch = Math.max(-opts.maxPitch, Math.min(opts.maxPitch, look.pitch - e.movementY * s));
  });
  const k = (c) => (keys.has(c) ? 1 : 0);
  return { move: () => [k('KeyD') - k('KeyA'), k('KeyW') - k('KeyS')] };
}
