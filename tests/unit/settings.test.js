import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadSettings, saveSettings, DEFAULTS, SETTINGS_KEY } from '../../public/js/settings.js';

// localStorage giả: chỉ lưu chuỗi, như trình duyệt.
const fakeStorage = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), raw: m }; };

test('chưa lưu gì → cài đặt mặc định', () => {
  assert.deepEqual(loadSettings(fakeStorage()), DEFAULTS);
  assert.deepEqual(loadSettings(null), DEFAULTS);
});

test('lưu rồi đọc lại đúng từng giá trị', () => {
  const st = fakeStorage();
  const s = { sens: 1.8, touchSens: 0.6, btn: 1.2, volume: 0.25, fov: 90, quality: 'low', aimAssist: false, crouchMode: 'toggle' }; // v2 Phase 10: thêm crouchMode (người dùng duyệt)
  saveSettings(st, s);
  assert.equal(typeof st.raw.get(SETTINGS_KEY), 'string');
  assert.deepEqual(loadSettings(st), s);
  // đổi 1 giá trị, lưu lại → đọc ra giá trị mới, các giá trị khác giữ nguyên
  saveSettings(st, { ...loadSettings(st), quality: 'high' });
  assert.deepEqual(loadSettings(st), { ...s, quality: 'high' });
});

test('giá trị ngoài khoảng bị kẹp, sai kiểu thì về mặc định, dữ liệu hỏng không làm lỗi', () => {
  const st = fakeStorage();
  st.setItem(SETTINGS_KEY, JSON.stringify({ sens: 99, touchSens: -5, btn: 'abc', volume: 2, fov: 10, quality: 'ultra', aimAssist: 'yes' }));
  assert.deepEqual(loadSettings(st), { ...DEFAULTS, sens: 3, touchSens: 0.2, volume: 1, fov: 60 });
  st.setItem(SETTINGS_KEY, '{hỏng');
  assert.deepEqual(loadSettings(st), DEFAULTS);
  const broken = { getItem: () => { throw new Error('denied'); }, setItem: () => { throw new Error('full'); } };
  assert.deepEqual(loadSettings(broken), DEFAULTS);
  assert.deepEqual(saveSettings(broken, { fov: 80 }), { ...DEFAULTS, fov: 80 });
});
