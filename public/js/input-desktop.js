// Bàn phím + chuột (khóa con trỏ). Ghi hướng nhìn vào `look`, trả vector di chuyển qua move().
const CROUCH_KEYS = ['ControlLeft', 'ControlRight', 'KeyC']; // ngồi: Ctrl (plan v2) hoặc C (vì Ctrl+W đóng tab)
export const SCORE_KEY = 'Backquote'; // giữ ~ (phím vật lý dưới Esc, không đổi theo kiểu bàn phím / bộ gõ) xem bảng điểm (v4, thay Tab)
export function createDesktopInput(canvas, look, opts) {
  const keys = new Set();
  addEventListener('keydown', (e) => {
    if (e.target.closest?.('input, textarea, select')) return; // đang gõ ô nhập (tên phòng, mật khẩu): không chặn Space/Tab
    // Tab trong trận: chặn cả sự kiện lặp phím — không chặn thì focus rời trang → mất khóa chuột → menu bật (lỗi v3)
    if (e.code === 'Tab' && opts.inGame?.()) e.preventDefault();
    if (e.repeat) return;
    keys.add(e.code);
    if (e.code === 'Space') { look.jumpQueued = true; e.preventDefault(); }
    if (e.code === SCORE_KEY) look.score = true;
    if (e.code === 'KeyE') { look.pickQueued = true; look.use = true; } // v8: giữ E = thao tác nhiệm vụ
    if (CROUCH_KEYS.includes(e.code)) opts.crouch?.(true, true);
    // Ctrl + S / D / A mở hộp thoại lưu / dấu trang → mất focus → thả hết phím (nguyên nhân không ngồi-đi được bằng Ctrl). Ctrl+W thì trình duyệt giữ, chỉ chặn được khi toàn màn hình.
    if (e.ctrlKey && document.pointerLockElement === canvas) e.preventDefault();
    opts.onUse?.('desktop');
  });
  addEventListener('keyup', (e) => {
    keys.delete(e.code);
    if (e.code === SCORE_KEY) look.score = false;
    if (e.code === 'KeyE') look.use = false;
    if (e.code === 'Tab' && opts.inGame?.()) e.preventDefault();
    if (CROUCH_KEYS.includes(e.code) && !CROUCH_KEYS.some((c) => keys.has(c))) opts.crouch?.(false, true);
  });
  addEventListener('blur', () => { keys.clear(); look.fire = false; look.use = false; look.score = false; look.alt = false; opts.crouch?.(false, true); });
  // Ctrl+W đóng tab: Chrome chỉ cho trang giữ các phím này khi đang toàn màn hình (Keyboard Lock).
  document.addEventListener('fullscreenchange', () => { if (document.fullscreenElement) navigator.keyboard?.lock?.(['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ControlLeft', 'ControlRight']).catch(() => {}); });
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
