// Bộ nạp tài nguyên (v2): tải nền các model trong /assets/manifest.json sau khi sảnh đã hiện.
// File thiếu hoặc hỏng → null: nơi vẽ dùng lại hình khối của v1, game không hỏng.
const KINDS = ['characters', 'weapons'], OPTIONAL = ['animations']; // animations: file hoạt ảnh dùng chung (v2 Phase 12)
const str = (v) => typeof v === 'string' && v.trim() !== '';

// Trả danh sách lỗi cấu trúc ([] = hợp lệ). Mọi mục bắt buộc có nguồn + giấy phép.
export function manifestErrors(m) {
  if (!m || typeof m !== 'object') return ['manifest không phải object'];
  const errs = [], ids = new Set();
  for (const k of [...KINDS, ...OPTIONAL]) {
    if (!Array.isArray(m[k] ?? (OPTIONAL.includes(k) ? [] : null))) { errs.push(`thiếu mảng ${k}`); continue; }
    for (const a of m[k] ?? []) {
      const at = `${k}/${a?.id}`;
      for (const f of ['id', 'file', 'source', 'license']) if (!str(a?.[f])) errs.push(`${at}: thiếu ${f}`);
      if (!Number.isFinite(a?.bytes) || a.bytes <= 0) errs.push(`${at}: bytes sai`);
      if (ids.has(a?.id)) errs.push(`${at}: trùng id`);
      ids.add(a?.id);
    }
  }
  return errs;
}

// Nạp GLTFLoader lúc cần, để không làm chậm lúc hiện sảnh.
const gltf = async (url) => {
  const { GLTFLoader } = await import('/vendor/addons/loaders/GLTFLoader.js');
  return new GLTFLoader().loadAsync(url);
};

// Không bao giờ ném lỗi. Trả Map id → model (hoặc null nếu file đó thiếu / hỏng).
// onItem(id, 'loading' | 'loaded' | 'error', lý do): cho màn hình chẩn đoán ?debug=1 — lỗi không bị nuốt im lặng.
export async function loadAssets({ fetchJson = (u) => fetch(u).then((r) => r.json()), load = gltf, onProgress = () => {}, onItem = () => {} } = {}) {
  const out = new Map();
  let m;
  try { m = await fetchJson('/assets/manifest.json'); } catch (e) { onItem('manifest', 'error', String(e?.message ?? e)); return out; }
  const errs = manifestErrors(m);
  if (errs.length) { onItem('manifest', 'error', errs.slice(0, 3).join('; ')); return out; }
  out.manifest = m; // nơi vẽ cần thêm thông tin (vật liệu áo, tên hoạt ảnh)
  const list = [...KINDS, ...OPTIONAL].flatMap((k) => m[k] ?? []);
  let done = 0;
  onProgress(0, list.length);
  await Promise.all(list.map(async (a) => {
    onItem(a.id, 'loading');
    try { out.set(a.id, await load(`/assets/${a.file}` + (a.v ? `?v=${a.v}` : ''))); onItem(a.id, 'loaded'); } catch (e) { out.set(a.id, null); onItem(a.id, 'error', `${a.file}: ${e?.message ?? e}`); console.warn(`Không nạp được ${a.file}, dùng hình khối:`, e?.message ?? e); }
    onProgress(++done, list.length);
  }));
  return out;
}
