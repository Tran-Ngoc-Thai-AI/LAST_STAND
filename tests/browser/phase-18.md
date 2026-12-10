# Phase 18 — Kịch bản Chrome DevTools MCP (chạm để bắn, nút NGỒI, vừa ngồi vừa đi)

`TEST_MODE=1 npm start`, mở `/?room=public&name=Test&test=1`. Thiết bị P, A (CPU ×4), T, D. Cảm ứng giả lập bằng `TouchEvent` nhiều ngón.
Chỉ chụp ảnh ở bước FAIL và bước cuối mỗi thiết bị.

| # | Thiết bị | Làm | Mong đợi |
|---|---|---|---|
| 18.1 | P, A, T | Nhặt tiểu liên (`__test.teleport` tới chỗ đặt smg + `__test.pick`). Chạm nửa phải 100ms/3px; vuốt 80px; giữ yên 1 giây; chạm nút NHẢY | Không có `#btn-fire`. Chạm: đạn −1. Vuốt: hướng nhìn đổi, đạn không giảm. Giữ: đạn giảm liên tục. Chạm NHẢY: đạn không giảm |
| 18.2 | P, A, T | Xoay dọc → ngang; đo các nút khi không có và khi giả lập safe-area (trái/phải 47px, dưới 21px) | NHẢY, NGỒI nằm trong vùng an toàn của `visualViewport`, không đè nhau, không đè 🏆 ☰ ⛶ |
| 18.3 | D | Giữ Ctrl + W; giữ C + W (1 giây mỗi lần); rồi `Control+w` thật | `__game.me.crouch = true`, đi ~3 m; thả phím → đứng; tab vẫn mở |
| 18.4 | P + tab xem (D2) | Chế độ "Bấm bật-tắt": chạm NGỒI, kéo joystick 3 giây, chạm NGỒI | Ngồi suốt lúc đi, ≤ 3 m/s; tab kia thấy `crouch: true` + hoạt ảnh `walk` |
| 18.5 | P, A, T, D | Phòng 10 nhân vật, nhắm + bắn 15 giây | FPS P/T ≥ 30, A ≥ 25 |
