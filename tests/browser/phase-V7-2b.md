# Phase V7-2b — Kịch bản Chrome DevTools MCP (bỏ tay, súng sát camera, FOV 60)

`TEST_MODE=1 node server/index.js`, phòng tắt bot (`POST /api/rooms` `bots: false`), mở `/?name=<tên>&test=1&room=<id>`.
Lấy súng bằng `__test.teleport` + `__test.pick()`. Đứng (0, 0, 4) nhìn -Z, cúi nhẹ (pitch −0.1).
Thiết bị: D (1280×800), P (844×390 cảm ứng), T (1024×768 cảm ứng), A (915×412 cảm ứng, CPU ×4). Ảnh: bước cuối mỗi thiết bị.

| # | Thiết bị | Làm | Mong đợi |
|---|---|---|---|
| V7-2b.1 | D | Cầm súng lục, súng trường, shotgun; chụp ảnh | Không thấy tay; báng cầm / băng đạn nằm ngoài khung hình; súng to thấp hơn súng lục, lệch phải; tâm ngắm trống |
| V7-2b.2 | D/P/T/A | Đọc `__game.fps` 4 giây | FPS không thấp hơn V7-3 (D/P/T 120, A ≥ 115) |
| V7-2b.3 | D/P/T/A | Xem console | Không có lỗi / cảnh báo |
