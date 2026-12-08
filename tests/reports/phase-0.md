# Báo cáo Phase 0 — 2026-12-08

Công cụ: **Chrome DevTools MCP** (emulate thiết bị, evaluate_script đọc `window.__game`, list_console_messages, take_screenshot), Chrome trên máy Windows của chủ dự án. Server `TEST_MODE=1 npm start`, trang `http://localhost:3000/?name=Tester&test=1`. Kịch bản: `tests/browser/phase-0.md`.

Thiết bị: D 1920×1080 dpr 1 không cảm ứng; P 844×390 dpr 3 cảm ứng; T 1180×820 dpr 2 cảm ứng.

| # | D | P | T |
|---|---|---|---|
| 0.1 | PASS tiêu đề "LAST STAND", chữ hiện | PASS | PASS |
| 0.2 | PASS 0 lỗi (sau khi sửa, xem dưới) | PASS 0 lỗi | PASS 0 lỗi |
| 0.3 | PASS `phase-0-D.jpg` | PASS `phase-0-P.jpg` | PASS `phase-0-T.jpg` |

Lần chạy đầu trên D, console có 1 lỗi: `GET /favicon.ico 404`. Sửa: thêm `<link rel="icon" href="data:,">` vào `public/index.html` (trang không còn xin favicon). Chạy lại: 0 lỗi trên cả D/P/T.

## Ảnh chụp

![phase-0-D.jpg](img/phase-0-D.jpg)
![phase-0-P.jpg](img/phase-0-P.jpg)
![phase-0-T.jpg](img/phase-0-T.jpg)

Kết luận: **PASS toàn bộ** (9 bước).
