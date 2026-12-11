// v4: tab cũ (mở trước khi deploy, khôi phục từ bfcache, ghim màn hình chính) tự tải lại khi server đã lên bản khác.
// Chống vòng lặp: tối đa 1 lần / 30 giây (sessionStorage).
export const RELOAD_KEY = 'ls-reload-at', RELOAD_GAP_MS = 30000;
export const needReload = (client, server, lastAt, now) => !!server && server !== client && !(now - lastAt < RELOAD_GAP_MS);

// Trả true nếu đã gọi reload (người gọi dừng việc đang làm).
export function checkVersion(client, server, store, now, reload) {
  let lastAt = 0;
  try { lastAt = Number(store.getItem(RELOAD_KEY)) || 0; } catch {}
  if (!needReload(client, server, lastAt, now)) return false;
  try { store.setItem(RELOAD_KEY, String(now)); } catch { return false; } // không ghi được mốc → không chặn được vòng lặp → thôi
  reload();
  return true;
}
