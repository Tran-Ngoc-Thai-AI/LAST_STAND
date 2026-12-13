# Phase V7-3 — Kịch bản Chrome DevTools MCP (súng rải khắp map)

`TEST_MODE=1 node server/index.js`. Phòng tắt bot (`POST /api/rooms` `bots: false`), mở `/?name=<tên>&test=1&room=<id>`.
Thiết bị: D (1280×800), P (844×390 cảm ứng), T (1024×768 cảm ứng), A (915×412 cảm ứng, CPU ×4).
Cảm ứng ở P / T dùng `TouchEvent` thật (joystick nửa trái, nút NHẶT `#btn-pick`), không dùng `click` (click chuột làm game chuyển sang chế độ PC — ghi chú Phase 2).
Chỉ chụp ảnh ở bước FAIL và bước cuối mỗi thiết bị.

| # | Thiết bị | Làm | Mong đợi |
|---|---|---|---|
| V7-3.1 | D | `__test.teleport` tới từng chỗ hồi sinh ở hành lang vòng ngoài (8 chỗ), quay về súng gần nhất | `__game.items` có súng (đang hiện) trong 8 m; ảnh 1 chỗ thấy súng trên sàn |
| V7-3.2 | P | Cầm dao, đứng (-36, 0, -35) nhìn +Z, giữ joystick chạy dọc hành lang tây | Đi qua tiểu liên gọn (-37, -32) → tự nhặt; tới shotgun cưa nòng (-36, -26) → nút NHẶT hiện; chạm NHẶT → cầm shotgun cưa nòng |
| V7-3.3 | T | Như V7-3.2 ở hành lang đông: đứng (36, 0, 35) nhìn −Z, chạy qua tiểu liên gọn (37, 32), chạm NHẶT ở súng lục (36, 26) | Cầm súng lục |
| V7-3.4 | D/P/T/A | Ghi FPS | Không giảm so với V7-2 (120 / 120 / 120 / 119–120) |
