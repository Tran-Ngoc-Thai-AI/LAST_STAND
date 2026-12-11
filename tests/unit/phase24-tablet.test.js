import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { layoutButtons, BUTTON_IDS } from '../../public/js/touch-layout.js';
import { modelLevel, startTier, lowerTier, QUALITIES, LIMITS } from '../../public/js/settings.js';

// kích thước tablet (ngang + dọc), Split View 1/2 · 2/3 · 1/3, và vùng nhìn bị thanh địa chỉ / thanh tab Safari iPad thu nhỏ
const SIZES = [[768, 1024], [1024, 768], [820, 1180], [1180, 820], [1024, 1366], [1366, 1024], [800, 1280], [1280, 800],
  [507, 820], [678, 820], [375, 820], [1180, 746], [820, 1106]];
const SAFE = [{}, { t: 24, b: 20 }, { t: 0, r: 20, b: 20, l: 20 }];

test('layoutButtons trên tablet: mọi nút trong màn, không chồng nhau, NGỒI góc dưới phải, không nút nào ở nửa trái (joystick), chừa hàng nút nhỏ trên cùng', () => {
  for (const [width, height] of SIZES) for (const safe of SAFE) for (const scale of [LIMITS.btn[0], 1, LIMITS.btn[1]]) {
    const s = { t: 0, r: 0, b: 0, l: 0, ...safe }, pos = layoutButtons({ width, height, safe, scale });
    const tag = `${width}x${height} safe=${JSON.stringify(safe)} ×${scale}`;
    const rects = BUTTON_IDS.map((id) => ({ id, l: pos[id].left, t: pos[id].top, r: pos[id].left + pos[id].size, b: pos[id].top + pos[id].size }));
    for (const x of rects) {
      assert.ok(x.l >= s.l && x.t >= s.t && x.r <= width - s.r && x.b <= height - s.b, `${tag}: ${x.id} ra ngoài vùng an toàn`);
      assert.ok(x.l >= width / 2, `${tag}: ${x.id} nằm ở nửa trái (${x.l})`);
      assert.ok(x.t >= s.t + 56, `${tag}: ${x.id} đè hàng nút 🏆 ☰ ⛶`);
    }
    for (let i = 0; i < rects.length; i++) for (let j = i + 1; j < rects.length; j++) {
      const a = rects[i], b = rects[j];
      assert.ok(a.r <= b.l || b.r <= a.l || a.b <= b.t || b.b <= a.t, `${tag}: ${a.id} chồng ${b.id}`);
    }
    const c = rects.find((x) => x.id === 'btn-crouch');
    assert.ok(rects.every((x) => x.r <= c.r && x.b <= c.b), `${tag}: NGỒI không ở góc dưới phải`);
    assert.ok(width - s.r - c.r <= 24 && height - s.b - c.b <= 24, `${tag}: NGỒI cách góc quá xa`);
    assert.ok(pos['btn-crouch'].size >= 60, `${tag}: nút bé (${pos['btn-crouch'].size}px) trên màn lớn`);
  }
});

test('không có #btn-fire / nhãn BẮN trong mọi file HTML / JS / CSS của client', () => {
  const files = [];
  const walk = (d) => { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); if (f.isDirectory()) { if (f.name !== 'vendor' && f.name !== 'assets') walk(p); } else if (/\.(html|js|css)$/.test(f.name)) files.push(p); } };
  walk('public');
  assert.ok(files.length > 10);
  // debug.js chỉ đọc id 'btn-fire' để báo "không có" trong chẩn đoán tablet → không tính
  for (const f of files) {
    const src = fs.readFileSync(f, 'utf8');
    assert.ok(!/BẮN/.test(src.replace(/nút BẮN( cũ)?/g, '')), `${f}: còn nhãn BẮN`);
    if (!f.endsWith('debug.js')) assert.ok(!/btn-fire/.test(src), `${f}: còn btn-fire`);
  }
});

test('máy cảm ứng màn lớn (tablet = máy yếu): mọi mức chất lượng, kể cả sau khi Tự động hạ, đều vẽ model 3D trong cả tầm nhìn (55 m)', () => {
  for (const q of QUALITIES) for (let t = startTier(q, true); t; t = q === 'auto' ? lowerTier(t) : null) {
    for (let d = 0; d <= 55; d += 5) {
      const lv = modelLevel(t, true, d, true);
      assert.ok(lv === 'full' || lv === 'lod', `${q} → ${t}, ${d} m: ${lv}`);
    }
  }
  assert.equal(startTier('auto', true), 'medium', 'tablet bắt đầu ở medium: đầy đủ trong 30 m, bản nhẹ xa hơn');
  // nhận dạng cảm ứng không dựa user-agent (H4): main.js dùng pointer: coarse / maxTouchPoints
  const main = fs.readFileSync('public/js/main.js', 'utf8');
  assert.match(main, /matchMedia\('\(pointer: coarse\)'\)\.matches \|\| navigator\.maxTouchPoints > 0/);
  assert.ok(!/userAgent/.test(main.replace(/ua: navigator\.userAgent/g, '')), 'main.js không dùng userAgent để chọn thiết bị');
});
