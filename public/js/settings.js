// Cài đặt người chơi, lưu trong localStorage. Không dùng DOM để chạy được trong npm test (truyền storage giả).
export const SETTINGS_KEY = 'ls.settings';
export const QUALITIES = ['low', 'medium', 'high', 'auto'];
export const CROUCH_MODES = ['hold', 'toggle']; // NGỒI: giữ nút / bấm bật-tắt
export const DEFAULTS = Object.freeze({ sens: 1, touchSens: 1, btn: 1, volume: 0.7, fov: 75, quality: 'auto', aimAssist: true, crouchMode: 'hold' });
export const LIMITS = Object.freeze({ sens: [0.2, 3], touchSens: [0.2, 3], btn: [0.8, 1.3], volume: [0, 1], fov: [60, 100] });

// Giá trị lạ (sai kiểu, ngoài khoảng, dữ liệu hỏng) → kẹp vào khoảng hoặc về mặc định.
export function cleanSettings(raw) {
  const r = raw && typeof raw === 'object' ? raw : {};
  const out = { ...DEFAULTS };
  for (const [k, [lo, hi]] of Object.entries(LIMITS)) {
    const v = Number(r[k]);
    if (r[k] !== undefined && r[k] !== null && r[k] !== '' && Number.isFinite(v)) out[k] = Math.min(hi, Math.max(lo, v));
  }
  if (QUALITIES.includes(r.quality)) out.quality = r.quality;
  if (typeof r.aimAssist === 'boolean') out.aimAssist = r.aimAssist;
  if (CROUCH_MODES.includes(r.crouchMode)) out.crouchMode = r.crouchMode;
  return out;
}

export function loadSettings(storage) {
  try { return cleanSettings(JSON.parse(storage?.getItem(SETTINGS_KEY) ?? '{}')); } catch { return { ...DEFAULTS }; }
}

export function saveSettings(storage, s) {
  const c = cleanSettings(s);
  try { storage?.setItem(SETTINGS_KEY, JSON.stringify(c)); } catch { /* chế độ riêng tư / đầy bộ nhớ: vẫn dùng được trong phiên */ }
  return c;
}

// Model 3D người chơi theo chất lượng: high = mọi người trong tầm nhìn, medium = trong MODEL_RANGE.medium m, low = hình khối.
// Tự động: máy mạnh bắt đầu ở high, máy yếu ở medium; FPS thấp thì hạ dần high → medium → low (main.js).
export const MODEL_RANGE = Object.freeze({ high: Infinity, medium: 30, low: -1 });
export const startTier = (quality, weak) => (quality === 'auto' ? (weak ? 'medium' : 'high') : quality);
export const lowerTier = (tier) => ({ high: 'medium', medium: 'low' })[tier] ?? null;
