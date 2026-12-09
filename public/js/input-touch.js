// Cảm ứng: joystick ảo nửa trái (chạm đâu hiện ở đó), vuốt nửa phải để nhìn, nút NHẢY.
export function createTouchInput(root, look, opts) {
  const joy = root.querySelector('#joy'), knob = root.querySelector('#joy-knob');
  const RADIUS = 55;
  let moveId = null, lookId = null, ox = 0, oy = 0, lx = 0, ly = 0, vec = [0, 0];

  root.addEventListener('touchstart', (e) => {
    e.preventDefault();
    opts.onUse?.('touch');
    for (const t of e.changedTouches) {
      if (t.target.closest('button')) continue;
      if (t.clientX < innerWidth / 2 && moveId === null) {
        moveId = t.identifier; ox = t.clientX; oy = t.clientY;
        joy.style.left = ox + 'px'; joy.style.top = oy + 'px'; joy.classList.add('on');
      } else if (t.clientX >= innerWidth / 2 && lookId === null) {
        lookId = t.identifier; lx = t.clientX; ly = t.clientY;
      }
    }
  }, { passive: false });

  root.addEventListener('touchmove', (e) => {
    e.preventDefault();
    for (const t of e.changedTouches) {
      if (t.identifier === moveId) {
        let dx = t.clientX - ox, dy = t.clientY - oy;
        const len = Math.hypot(dx, dy);
        if (len > RADIUS) { dx *= RADIUS / len; dy *= RADIUS / len; }
        vec = [dx / RADIUS, -dy / RADIUS];
        knob.style.transform = `translate(${dx}px, ${dy}px)`;
      } else if (t.identifier === lookId) {
        const s = 0.005 * (opts.touchSensitivity ?? opts.sensitivity)() * (opts.slowAim?.() ? 0.45 : 1); // trợ ngắm: chậm lại khi tâm lướt qua địch
        look.yaw -= (t.clientX - lx) * s;
        look.pitch = Math.max(-opts.maxPitch, Math.min(opts.maxPitch, look.pitch - (t.clientY - ly) * s));
        lx = t.clientX; ly = t.clientY;
      }
    }
  }, { passive: false });

  const end = (e) => {
    for (const t of e.changedTouches) {
      if (t.identifier === moveId) { moveId = null; vec = [0, 0]; joy.classList.remove('on'); knob.style.transform = ''; }
      if (t.identifier === lookId) lookId = null;
    }
  };
  root.addEventListener('touchend', end);
  root.addEventListener('touchcancel', end);

  const button = (id, onDown, onUp) => {
    const el = root.querySelector(id);
    el.addEventListener('touchstart', (e) => { e.preventDefault(); e.stopPropagation(); el.classList.add('active'); onDown(); }, { passive: false });
    const up = (e) => { e.preventDefault(); el.classList.remove('active'); onUp?.(); };
    el.addEventListener('touchend', up); el.addEventListener('touchcancel', up);
    el.addEventListener('click', onDown); // chuột trên màn cảm ứng
    return el;
  };
  button('#btn-jump', () => { look.jumpQueued = true; });
  button('#btn-score', () => { look.score = !look.score; });
  button('#btn-pick', () => { look.pickQueued = true; });
  button('#btn-zoom', () => { look.alt = !look.alt; });
  // Nút BẮN / NGỒI: giữ nút, đồng thời ngón đó vuốt được để ngắm.
  const holdLook = (id, set) => {
    const el = root.querySelector(id);
    el.addEventListener('touchstart', (e) => {
      e.preventDefault(); e.stopPropagation();
      el.classList.add('active'); set(true); opts.onUse?.('touch');
      const t = e.changedTouches[0];
      if (lookId === null) { lookId = t.identifier; lx = t.clientX; ly = t.clientY; }
    }, { passive: false });
    const up = (e) => { e.preventDefault(); el.classList.remove('active'); set(false); for (const t of e.changedTouches) if (t.identifier === lookId) lookId = null; };
    el.addEventListener('touchend', up); el.addEventListener('touchcancel', up);
  };
  holdLook('#btn-fire', (on) => { look.fire = on; });
  holdLook('#btn-crouch', (on) => opts.crouch?.(on));
  const hint = root.querySelector('#fs-hint');
  button('#btn-fs', () => {
    const el = document.documentElement;
    if (document.fullscreenElement) document.exitFullscreen?.();
    else if (el.requestFullscreen) el.requestFullscreen().catch(() => { hint.hidden = !hint.hidden; });
    else hint.hidden = !hint.hidden; // iPhone Safari không có Fullscreen API
  });

  return { move: () => vec, active: () => moveId !== null };
}
