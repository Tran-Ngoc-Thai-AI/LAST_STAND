// Cài đặt người chơi, lưu trong localStorage. Không dùng DOM để chạy được trong npm test (truyền storage giả).
export const SETTINGS_KEY = 'ls.settings';
export const QUALITIES = ['low', 'medium', 'high', 'auto'];
export const CROUCH_MODES = ['hold', 'toggle']; // NGỒI: giữ nút / bấm bật-tắt
export const DEFAULTS = Object.freeze({ sens: 1, touchSens: 1, btn: 1, volume: 0.7, fov: 75, quality: 'auto', aimAssist: true, crouchMode: 'toggle' }); // crouchMode chỉ cho nút NGỒI cảm ứng (v3: mặc định Bấm bật-tắt); Ctrl / C luôn là giữ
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

// Model 3D người chơi theo chất lượng (v3): mọi mức đều vẽ model 3D khi có file. MODEL_RANGE = tầm vẽ bản đầy đủ
// (hoạt ảnh mỗi khung); xa hơn là bản nhẹ (hoạt ảnh mỗi LOD_ANIM_EVERY khung). high = đầy đủ cho mọi người,
// medium = đầy đủ trong 30 m, low = bản nhẹ cho mọi người. Tự động: máy mạnh bắt đầu ở high, máy yếu ở medium;
// FPS thấp thì hạ dần high → medium → low (main.js). Hình khối chỉ còn khi file model thiếu / lỗi.
export const MODEL_RANGE = Object.freeze({ high: Infinity, medium: 30, low: -1 });
export const LOD_ANIM_EVERY = 3;
// 'full' | 'lod' | 'hidden' (ngoài khung nhìn: không vẽ, không tính xương; mức high vẫn tính) | 'box' (thiếu model)
export function modelLevel(tier, hasModel, dist, inView) {
  if (!hasModel) return 'box';
  if (!inView && tier !== 'high') return 'hidden';
  return dist < MODEL_RANGE[tier] ? 'full' : 'lod';
}
export const startTier = (quality, weak) => (quality === 'auto' ? (weak ? 'medium' : 'high') : quality);
export const lowerTier = (tier) => ({ high: 'medium', medium: 'low' })[tier] ?? null;
