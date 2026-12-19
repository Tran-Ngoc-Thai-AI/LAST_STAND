// Cảm ứng: joystick ảo nửa trái (chạm đâu hiện ở đó); nửa phải: kéo = ngắm, chạm nhanh = bắn 1 phát, giữ yên = bắn liên tục
// (v3: bỏ nút BẮN). Ngón thứ 2 ở nửa phải khi ngón 1 đang ngắm: chỉ bắn. Chạm trúng nút thì không bắn.
import { C } from '/shared/constants.js';
import { startTouch, moveTouch, checkHold, endTouch } from './gesture.js';
import { layoutButtons, BUTTON_IDS } from './touch-layout.js';
export function createTouchInput(root, look, opts) {
  const joy = root.querySelector('#joy'), knob = root.querySelector('#joy-knob');
  const RADIUS = 55;
  let moveId = null, lookId = null, ox = 0, oy = 0, lx = 0, ly = 0, vec = [0, 0];
  const gestures = new Map(); // identifier → cử chỉ của ngón ở nửa phải
  const holding = () => [...gestures.values()].some((g) => g.holding);
  const tapFx = (x, y) => { const d = document.createElement('div'); d.className = 'tap-fx'; d.style.left = x + 'px'; d.style.top = y + 'px'; root.append(d); setTimeout(() => d.remove(), 300); };

  root.addEventListener('touchstart', (e) => {
    e.preventDefault();
    opts.onUse?.('touch');
    for (const t of e.changedTouches) {
      if (t.target.closest('button')) continue;
      if (t.clientX < innerWidth / 2 && moveId === null) {
        moveId = t.identifier; ox = t.clientX; oy = t.clientY;
        joy.style.left = ox + 'px'; joy.style.top = oy + 'px'; joy.classList.add('on');
      } else if (t.clientX >= innerWidth / 2) {
        if (lookId === null) { lookId = t.identifier; lx = t.clientX; ly = t.clientY; }
        const g = startTouch(t.clientX, t.clientY, performance.now());
        gestures.set(t.identifier, g);
        setTimeout(() => { if (gestures.get(t.identifier) === g && checkHold(g, performance.now())) { g.fired = true; look.fire = true; look.fireTap = true; tapFx(g.x0, g.y0); } }, C.TAP_MS); // fireTap: nhả ngay sau khi thành "giữ" (máy chậm, hẹn giờ trễ) vẫn bắn ít nhất 1 phát
      }
    }
  }, { passive: false });

  root.addEventListener('touchmove', (e) => {
    e.preventDefault();
    for (const t of e.changedTouches) {
      const g = gestures.get(t.identifier);
      if (g) moveTouch(g, t.clientX, t.clientY);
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
      const g = gestures.get(t.identifier);
      if (!g) continue;
      gestures.delete(t.identifier);
      const kind = endTouch(g, performance.now());
      if (e.type === 'touchend' && kind !== 'drag' && !g.fired) { look.fireTap = true; tapFx(t.clientX, t.clientY); } // chạm nhanh, hoặc hẹn giờ "giữ" chưa kịp chạy
      look.fire = holding();
    }
  };
  root.addEventListener('touchend', end);
  root.addEventListener('touchcancel', end);

  const button = (id, onDown, onUp) => {
    const el = root.querySelector(id);
    el.addEventListener('touchstart', (e) => { e.preventDefault(); e.stopPropagation(); el.classList.add('active'); onDown(); }, { passive: false });
    const up = (e) => { e.preventDefault(); el.classList.remove('active'); onUp?.(); };
    el.addEventListener('touchend', up); el.addEventListener('touchcancel', up);
    el.addEventListener('click', () => { onDown(); setTimeout(() => onUp?.(), 100); }); // chuột trên màn cảm ứng
    return el;
  };
  button('#btn-jump', () => { look.jumpQueued = true; });
  button('#btn-score', () => { look.score = !look.score; });
  button('#btn-pick', () => { look.pickQueued = true; look.use = true; }, () => { look.use = false; }); // v8: cùng nút, ở nhiệm vụ thì đổi nhãn thành DÙNG (giữ)
  button('#btn-zoom', () => { look.alt = !look.alt; });
  // Nút NGỒI: giữ nút, đồng thời ngón đó vuốt được để ngắm.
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
  holdLook('#btn-crouch', (on) => opts.crouch?.(on));
  const hint = root.querySelector('#fs-hint');
  button('#btn-fs', () => {
    const el = document.documentElement;
    if (document.fullscreenElement) document.exitFullscreen?.();
    else if (el.requestFullscreen) el.requestFullscreen().catch(() => { hint.hidden = !hint.hidden; });
    else hint.hidden = !hint.hidden; // iPhone Safari không có Fullscreen API
  });

  // Đặt cụm nút phải theo visualViewport (thanh địa chỉ Safari co giãn) + safe-area (tai thỏ / thanh home)
  const probe = document.createElement('div');
  probe.style.cssText = 'position:fixed;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)';
  root.append(probe);
  const layout = () => {
    const v = visualViewport ?? { width: innerWidth, height: innerHeight, offsetTop: 0, offsetLeft: 0 }, cs = getComputedStyle(probe);
    const safe = { t: parseFloat(cs.paddingTop) || 0, r: parseFloat(cs.paddingRight) || 0, b: parseFloat(cs.paddingBottom) || 0, l: parseFloat(cs.paddingLeft) || 0 };
    const pos = layoutButtons({ width: v.width, height: v.height, top: v.offsetTop, left: v.offsetLeft, safe, scale: opts.btnScale?.() ?? 1 });
    for (const id of BUTTON_IDS) { const el = root.querySelector('#' + id), p = pos[id]; Object.assign(el.style, { left: p.left + 'px', top: p.top + 'px', width: p.size + 'px', height: p.size + 'px', right: 'auto', bottom: 'auto' }); }
  };
  visualViewport?.addEventListener('resize', layout); visualViewport?.addEventListener('scroll', layout);
  addEventListener('resize', layout); addEventListener('orientationchange', () => setTimeout(layout, 300));
  layout();

  return { move: () => vec, active: () => moveId !== null, layout };
}
