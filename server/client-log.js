// POST /api/client-log (v3): máy thật mở ?debug=1 gửi thông tin chẩn đoán + lỗi về đây, ghi logs/client-YYYY-MM-DD.jsonl.
// Chỉ bật ở máy dev (TEST_MODE=1 hoặc DEBUG_LOG=1); trên Azure tắt → 404 (index.js).
import fs from 'node:fs';
import path from 'node:path';

export const LOG_LIMITS = Object.freeze({ maxBody: 16 * 1024, perMin: 60, maxFile: 5 * 1024 * 1024 });
const SECRET_KEY = /^(name|player|password|pass|pwd|token|resume)$/i;

// Bỏ mọi trường tên / mật khẩu / token ở mọi tầng; xóa ?name=… / password=… lọt trong chuỗi (URL, thông báo lỗi).
export function scrub(v, depth = 0) {
  if (typeof v === 'string') return v.replace(/\b(name|password|pass|token)=[^&\s"']*/gi, '$1=…').slice(0, 2000);
  if (depth > 6 || v === null || typeof v !== 'object') return typeof v === 'number' || typeof v === 'boolean' ? v : null;
  if (Array.isArray(v)) return v.slice(0, 100).map((x) => scrub(x, depth + 1));
  const out = {};
  for (const [k, x] of Object.entries(v)) if (!SECRET_KEY.test(k)) out[k] = scrub(x, depth + 1);
  return out;
}

export function createClientLog({ dir, now = Date.now, limits = LOG_LIMITS, version = 'dev' }) {
  const hits = new Map(); // ip → [thời điểm gói trong 1 phút gần nhất]
  return async function handle(req, res, ip, readJson, json) {
    if (Number(req.headers['content-length']) > limits.maxBody) return json(res, 413, { error: 'too_large' });
    const t = now(), recent = (hits.get(ip) ?? []).filter((x) => t - x < 60_000);
    if (recent.length >= limits.perMin) { hits.set(ip, recent); return json(res, 429, { error: 'rate_limited' }); }
    recent.push(t); hits.set(ip, recent);
    const body = await readJson(req, limits.maxBody);
    if (!body || typeof body !== 'object') return json(res, 400, { error: 'bad_request' });
    const file = path.join(dir, `client-${new Date(t).toISOString().slice(0, 10)}.jsonl`);
    try {
      fs.mkdirSync(dir, { recursive: true });
      if ((fs.statSync(file, { throwIfNoEntry: false })?.size ?? 0) > limits.maxFile) return json(res, 507, { error: 'log_full' });
      fs.appendFileSync(file, JSON.stringify({ at: new Date(t).toISOString(), serverVersion: version, ...scrub(body) }) + '\n');
    } catch { return json(res, 500, { error: 'write_failed' }); }
    res.writeHead(204); res.end();
  };
}
