import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

// input-desktop.js gắn listener vào window / document: giả lập bằng EventTarget của Node
const win = new EventTarget();
let typing = false; // sự kiện đang gõ trong ô nhập (target.closest('input…') có kết quả)
win.closest = () => (typing ? {} : null);
globalThis.addEventListener = win.addEventListener.bind(win);
globalThis.document = { addEventListener() {}, pointerLockElement: null, body: { classList: { contains: () => false } } };
const { createDesktopInput, SCORE_KEY } = await import('../../public/js/input-desktop.js');

let inGame = true;
const look = { score: false, jumpQueued: false, pickQueued: false, fire: false, alt: false };
createDesktopInput({ addEventListener() {} }, look, { inGame: () => inGame, sensitivity: () => 1, maxPitch: 1.5 });
const key = (type, code, repeat = false) => { const e = Object.assign(new Event(type, { cancelable: true }), { code, repeat }); win.dispatchEvent(e); return e.defaultPrevented; };

test('phím bảng điểm là Backquote (~, phím vật lý dưới Esc), không còn Tab', () => {
  assert.equal(SCORE_KEY, 'Backquote');
  const src = fs.readFileSync('public/js/input-desktop.js', 'utf8');
  assert.ok(!/code === 'Tab'\) \{ look\.score/.test(src), 'Tab không còn bật bảng điểm');
});

test('giữ Backquote → look.score = true (cả khi lặp phím); thả → false; mất focus → false', () => {
  inGame = true; typing = false;
  key('keydown', 'Backquote');
  assert.equal(look.score, true);
  key('keydown', 'Backquote', true);
  assert.equal(look.score, true);
  key('keyup', 'Backquote');
  assert.equal(look.score, false);
  key('keydown', 'Backquote');
  win.dispatchEvent(new Event('blur'));
  assert.equal(look.score, false);
  key('keyup', 'Backquote');
});

test('Tab trong trận (cả repeat: true) → bị chặn mặc định, look.score không đổi; Tab ở sảnh / menu / ô nhập → không bị chặn', () => {
  inGame = true; typing = false;
  for (const repeat of [false, true, true, true]) {
    assert.equal(key('keydown', 'Tab', repeat), true, `keydown Tab repeat=${repeat} phải bị chặn`);
    assert.equal(look.score, false);
  }
  assert.equal(key('keyup', 'Tab'), true);
  assert.equal(look.score, false);

  inGame = false; // sảnh hoặc đang mở menu
  assert.equal(key('keydown', 'Tab'), false, 'sảnh / menu: Tab chuyển ô như bình thường');
  assert.equal(key('keydown', 'Tab', true), false);

  inGame = true; typing = true; // đang gõ ô nhập
  assert.equal(key('keydown', 'Tab'), false, 'ô nhập: không chặn Tab');
  assert.equal(key('keydown', 'Backquote'), false);
  assert.equal(look.score, false, 'gõ ~ trong ô nhập không bật bảng điểm');
  typing = false;
});

test('chữ hướng dẫn phím: màn "bấm để chơi", menu, README ghi ~ cho bảng điểm, không còn Tab', () => {
  const html = fs.readFileSync('public/index.html', 'utf8'), readme = fs.readFileSync('README.md', 'utf8');
  assert.match(html, /id="click-hint"[^<]*Bảng điểm: giữ ~/);
  assert.match(html, /id="menu"[\s\S]*giữ ~ xem bảng điểm/);
  assert.match(readme, /giữ `~`/);
  assert.ok(!/(giữ|bấm) Tab/i.test(html + readme));
});
