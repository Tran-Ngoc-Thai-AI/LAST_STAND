// Bố cục cụm nút bên phải theo vùng nhìn thật (visualViewport) và safe-area, không đặt cứng pixel trong CSS.
// Hàng dưới: NHẢY | NGỒI (góc phải); hàng trên: NHẶT trên NHẢY, ZOOM trên NGỒI. Trả {id: {left, top, size}} theo px.
export const BUTTON_IDS = ['btn-jump', 'btn-crouch', 'btn-pick', 'btn-zoom'];
export function layoutButtons({ width, height, top = 0, left = 0, safe = {}, scale = 1 }) {
  const s = { t: 0, r: 0, b: 0, l: 0, ...safe };
  const pad = 16;
  // nút to nhất vừa 2 hàng trong chiều cao còn lại (chừa 56px cho 3 nút nhỏ góc trên)
  // và 2 cột (cách nhau 0.2 cỡ nút) vừa nửa phải — màn hẹp (tablet dọc, Split View) không lấn vùng joystick
  const size = Math.floor(Math.min(76 * scale, (height - s.t - s.b - 56 - 3 * 12) / 2, (width / 2 - s.r - pad) / 2.2));
  const gap = Math.round(size * 0.2);
  const right = left + width - s.r - pad, bottom = top + height - s.b - pad;
  const col = (i) => right - size - i * (size + gap), row = (j) => bottom - size - j * (size + gap);
  return {
    'btn-crouch': { left: col(0), top: row(0), size },
    'btn-jump': { left: col(1), top: row(0), size },
    'btn-zoom': { left: col(0), top: row(1), size },
    'btn-pick': { left: col(1), top: row(1), size },
  };
}
