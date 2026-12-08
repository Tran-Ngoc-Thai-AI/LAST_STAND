# Phase 6 — Kịch bản test trình duyệt

Chuẩn bị: `TEST_MODE=1 npm start`. Mỗi thiết bị mở `http://localhost:3000/?name=Tester&test=1&room=public` (Phòng chung, đủ 10 nhân vật nhờ bot).

| # | Thiết bị | Bước | Mong đợi |
|---|---|---|---|
| 6.1 | D, P, A, T | So HUD với `__game`; teleport lên súng lục (0,0,8) rồi bắn 1 phát | `#hp`, `#armor`, `#ammo` khớp `__game.hp/armor/ammo`; bắn 1 phát → đạn giảm đúng 1 (17 → 16) |
| 6.2 | P | Chụp sảnh và trận; đo khung của mọi nút/khối HUD đang hiện, ở cỡ nút mặc định và cỡ lớn nhất (1.3) | Không nút nào đè lên nút khác, không khối nào lọt ra ngoài màn hình; nút cách mép ≥ khoảng an toàn (safe-area) (ảnh) |
| 6.3 | D | Mở menu Esc → Cài đặt: đổi FOV 90, chất lượng "Thấp", âm lượng 0.3; tải lại trang | Áp dụng ngay (`__game.fov = 90`); sau khi tải lại vẫn giữ (`__game.settings`) |
| 6.4 | D | Bấm vào trang (mở khóa âm thanh), bắn vài phát | `__game.audio.state = 'running'`, số âm thanh đã phát tăng |
| 6.5 | D | Nhìn map và người chơi | Có texture bê tông/thép/gỗ, đường ống, đèn, quạt; nhân vật có tay chân (ảnh) |
| 6.6 | D, P, A, T | Đo `__game.fps` 3 giây trong phòng đủ 10 nhân vật; đọc console | D ≥ 55, P/T ≥ 30, A ≥ 25; không lỗi |
