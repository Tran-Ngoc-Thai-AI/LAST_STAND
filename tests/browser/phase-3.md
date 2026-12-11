# Phase 3 — Kịch bản test trình duyệt

Chuẩn bị: `TEST_MODE=1 npm start`. Tab D (PC) và tab P (iPhone 14) cùng vào Phòng chung.

| # | Thiết bị | Bước | Mong đợi |
|---|---|---|---|
| 3.1 | D | `__test.teleport(0,0,9)` đứng lên súng lục ở (0,0,8) | `__game.weapon = 'pistol'`, HUD đạn 17 |
| 3.2 | D, P | P đứng ở (0,0,3); D ngắm P, `__test.fire` đến khi P chết | P: `alive=false`, màn "Bạn bị hạ bởi Dai — hồi sinh sau …" (ảnh) |
| 3.3 | P | Chờ ~5 giây | P sống lại: `alive=true`, HP 100, cầm xà beng, thời gian chết 4.8–5.6 giây |
| 3.4 | P | Đứng lên súng lục ở (10,0,25), chạm giữ nút BẮN 1 giây | Số đạn giảm, có chớp lửa nòng (ảnh khi đang bắn) |
| 3.5 | D, P | D giữ `~` (v4: thay Tab); P chạm 🏆 | Bảng điểm: Dai 1 hạ / 0 chết, Phuong 0 hạ / 1 chết (ảnh) |
| 3.6 | D, P | Đọc console | Không lỗi |
