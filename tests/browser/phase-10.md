# Phase 10 — Kịch bản test trình duyệt (Ngồi)

Chuẩn bị: `TEST_MODE=1 npm start`. Ma trận D/P/A/T như v1. Phòng thử: tạo phòng riêng **tắt bot** (bot không bắn xen vào) bằng `POST /api/rooms`, cả 2 tab vào bằng `?room=<id>`.

Thùng thấp dùng để test: thùng 1.1 m ở kho giữa `(-4, 0, 1)`, kích thước 0.8 × 1.1 × 2 (x ∈ [-4.4, -3.6], z ∈ [0, 2]).

| # | Thiết bị | Bước | Mong đợi |
|---|---|---|---|
| 10.1 | D | Bấm giữ Ctrl (`press_key` giữ: gửi keydown `ControlLeft` qua script), đọc `__game.me` và `__game.fov`/camera; thả Ctrl | Giữ: `__game.me.crouch = true`, `__game.me.eye` ≈ 0.95 (camera thấp); thả: `crouch = false`, `eye` ≈ 1.65. Phím C cũng ngồi được |
| 10.2 | P, T | Chạm giữ nút NGỒI (TouchEvent) rồi kéo chính ngón đó sang phải 100px, sau đó nhấc ngón | Trong lúc giữ: `crouch = true` và `__game.yaw` đổi (vừa ngồi vừa ngắm); nhấc: `crouch = false`. Ảnh chụp vị trí nút: NGỒI ngay dưới BẮN, không đè nút nào, không bị tai thỏ che (đo khung nút, giả lập safe-area 47px) |
| 10.3 | D + P | D đứng `(-5, 0, 1)` (sau thùng, phía -x) và ngồi (`__test.crouch(true)`). P cầm súng lục đứng `(-14, 0, 1)` nhìn về D (+x), bắn 5 phát nhắm vào D. Sau đó D đứng dậy, P bắn lại | D ngồi: HP của D không giảm. D đứng: HP giảm |
| 10.4 | D | Menu → Cài đặt → "Ngồi: Bấm bật-tắt". Nhấn Ctrl rồi thả | Sau lần nhấn 1: ngồi (thả phím vẫn ngồi); nhấn lần 2: đứng. Trả cài đặt về "Giữ" |
| 10.5 | D, P, A, T | Phòng chung đủ 10 nhân vật: đọc `__game.fps` 3 lần; xem console | FPS: D ≥ 55, P/T ≥ 30, A ≥ 25 và không thấp hơn mốc v1 (120) quá 15%; 0 lỗi console |
