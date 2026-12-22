import { test } from 'node:test';
import assert from 'node:assert/strict';

const win = new EventTarget(), canvas = new EventTarget();
globalThis.addEventListener = win.addEventListener.bind(win);
globalThis.document = Object.assign(new EventTarget(), { pointerLockElement: canvas, body: { classList: { contains: () => false } } });
const { createDesktopInput } = await import('../../public/js/input-desktop.js');
const look = { fire: false, alt: false };
createDesktopInput(canvas, look, { sensitivity: () => 1, maxPitch: 1.5 });
const down = (button) => canvas.dispatchEvent(Object.assign(new Event('mousedown'), { button }));
const up = (button) => win.dispatchEvent(Object.assign(new Event('mouseup'), { button }));

test('v8.4: nhấn chuột phải một lần → nhắm, buông vẫn nhắm; bắn không tắt nhắm; nhấn lần nữa → tắt', () => {
  down(2); up(2);
  assert.equal(look.alt, true);
  down(0); assert.equal(look.fire, true);
  up(0); assert.equal(look.fire, false);
  assert.equal(look.alt, true);
  down(2); up(2);
  assert.equal(look.alt, false);
});

test('v8.4: mở menu (mất khóa chuột) hoặc chuyển cửa sổ → tắt nhắm', () => {
  down(2); up(2);
  document.pointerLockElement = null;
  document.dispatchEvent(new Event('pointerlockchange'));
  assert.equal(look.alt, false);
  down(2); up(2);
  assert.equal(look.alt, false, 'chưa khóa chuột thì chuột phải chưa nhắm');
  document.pointerLockElement = canvas;
  down(2); up(2);
  win.dispatchEvent(new Event('blur'));
  assert.equal(look.alt, false);
});
