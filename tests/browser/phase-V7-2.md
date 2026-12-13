# Phase V7-2 — Kịch bản Chrome DevTools MCP (tay cầm súng góc nhìn thứ nhất)

`TEST_MODE=1 node server/index.js` (v7, cổng 3000) và bản `v6.0` (worktree `../LAST STAND v6`, `PORT=3001`) để so FPS / lệnh vẽ cùng phiên.
Phòng tắt bot (`POST /api/rooms` `bots: false`), mở `/?name=<tên>&test=1&room=<id>` (`&debug=1` để đọc số lệnh vẽ).
Lấy súng bằng `__test.teleport` lên chỗ đặt súng (+ `__test.pick()` khi đang cầm súng khác). Đứng (0, 0, -14) nhìn -Z.
Thiết bị: D (1280×800), P (844×390 cảm ứng), T (1024×768 cảm ứng), A (915×412 cảm ứng, CPU ×4).
Ảnh: từng súng ở D; P / T / A chỉ ảnh cuối.

| # | Thiết bị | Làm | Mong đợi |
|---|---|---|---|
| V7-2.1 | D | Lần lượt cầm dao, súng lục, tiểu liên, shotgun, súng trường, bắn tỉa; chụp ảnh | Tay phải nắm báng / cán; súng dài có tay trái ở ốp nòng; súng lục hai tay; dao một tay (`__game.hands.left`) |
| V7-2.2 | D | Nhìn ảnh | Tay không xuyên qua súng, không thấy đầu cụt hình trụ, không che tâm ngắm |
| V7-2.3 | P | Ở sảnh chọn màu áo khác, vào phòng | `__game.hands.sleeve` = màu áo đã chọn; ống tay đúng màu trong ảnh |
| V7-2.4 | D | Bắn tỉa, bật zoom | Tay / súng ẩn như cũ |
| V7-2.5 | D/P/T/A | FPS v7 vs v6 cùng phiên; số lệnh vẽ (D, `?debug=1`) cùng chỗ, cùng súng | FPS không giảm; lệnh vẽ tăng ≤ 6 |
