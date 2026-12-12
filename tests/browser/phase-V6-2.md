# Phase V6-2 — Kịch bản Chrome DevTools MCP (tốc độ đi theo vũ khí)

`TEST_MODE=1 node server/index.js`, mở `/?name=<tên>&test=1&room=<id>` (phòng riêng, tắt bot). Thiết bị: D (PC 1280×800), P (844×390, cảm ứng), A (915×412, cảm ứng, CPU ×4).
Đo vị trí bằng `__game.pos` mỗi khung hình (`requestAnimationFrame`). "Giật" = một khung hình nhân vật bị kéo lùi, hoặc nhảy > 0.3 m (tiêu chí phase 7).
Chỉ chụp ảnh ở bước FAIL và bước cuối mỗi thiết bị.

| # | Thiết bị | Làm | Mong đợi |
|---|---|---|---|
| V6-2.1 | D | Cầm dao chạy thẳng 2 giây (`__test.move(0, 1, 2000)`), rồi lấy Bắn tỉa (20, 3, 21) chạy 2 giây cùng hướng | Quãng đường bắn tỉa / dao ≈ 0.78 (± 3%); server (`__game.players`) khớp vị trí client |
| V6-2.2 | D | Cầm dao chạy về phía chỗ đặt súng (tự nhặt khi đi qua), và đổi súng bằng Nhặt khi đang chạy | Mỗi khung hình: không lùi, không nhảy > 0.3 m; tốc độ đổi ngay sau khi nhặt |
| V6-2.3 | P, A (CPU ×4) | Cầm Bắn tỉa, chạy bằng cần điều khiển cảm ứng (chạm-kéo nửa trái màn hình) 2 giây | Tốc độ ≈ 7 × 0.78 = 5.46 m/s (± 5%), không giật; FPS ghi vào báo cáo |
