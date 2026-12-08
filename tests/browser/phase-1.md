# Phase 1 — Kịch bản test trình duyệt (D, P, A, T)

Chuẩn bị: `TEST_MODE=1 npm start`, mở `http://localhost:3000/?name=Tester&test=1` với từng thiết bị ở mục 6.2 (A: CPU chậm 4 lần).
Spawn đầu tiên ở góc (-35, 0, -35), tường biên phía -Z có mặt trong ở z = -39.

| # | Thiết bị | Bước | Mong đợi |
|---|---|---|---|
| 1.1 | D,P,A,T | `__test.look(0)`; `await __test.move(0,1,1000)` | `__game.pos` thay đổi; không nằm trong tường (`collides` = false) |
| 1.2 | D,P,A,T | Tiếp tục `await __test.move(0,1,2000)` thẳng vào tường biên | Dừng sát tường: `pos.z ≥ -38.6` và `< -38.5`, không xuyên |
| 1.3 | P,A,T | Chạm-kéo ở nửa trái màn hình 1 giây (lên trên) | Nhân vật đi (pos đổi) |
| 1.4 | P,A,T | Vuốt ngang ở nửa phải màn hình | `__game.yaw` đổi |
| 1.5 | P | Đổi sang màn hình dọc 390×844 | Hiện "Xoay ngang để chơi" |
| 1.6 | D,P,A,T | Đo `__game.fps` trung bình 5 giây khi đang đi | D ≥ 55, P/T ≥ 30, A ≥ 25 |
| 1.7 | D,P,A,T | Đọc console, chụp màn hình | Không lỗi; ảnh `tests/reports/img/phase-1-<thiết bị>.jpg` |
