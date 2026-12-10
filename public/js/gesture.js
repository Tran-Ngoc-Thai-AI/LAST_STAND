// Phân biệt cử chỉ một ngón ở nửa phải màn hình (ngưỡng ở shared/constants.js, mục 2 plan v3).
import { C } from '../../shared/constants.js'; // tương đối: chạy cả trong trình duyệt (/js → /shared) lẫn node --test

export const startTouch = (x, y, t) => ({ x0: x, y0: y, t0: t, moved: false, holding: false });
// lệch ≥ TAP_PX trước khi thành "giữ" → kéo ngắm (không bắn). Đã "giữ" rồi thì kéo vẫn bắn tiếp (vừa xả vừa ngắm).
export function moveTouch(g, x, y) { if (!g.holding && Math.hypot(x - g.x0, y - g.y0) >= C.TAP_PX) g.moved = true; return g; }
// gọi khi hết TAP_MS: chưa kéo → giữ = bắn liên tục
export function checkHold(g, t) { if (!g.moved && t - g.t0 >= C.TAP_MS) g.holding = true; return g.holding; }
// 'tap' = bắn 1 phát, 'drag' = chỉ ngắm, 'hold' = đã bắn liên tục
export const endTouch = (g, t) => (g.holding || checkHold(g, t) ? 'hold' : g.moved ? 'drag' : 'tap');
