# Phase 24 — Kịch bản Chrome DevTools MCP (tablet: nút BẮN, NGỒI, 3D)

`TEST_MODE=1 npm start`, mở `/?room=public&name=Test&test=1&debug=1`. Thiết bị và user-agent như `phase-23.md` (T, TP, TA) + D, P, A (CPU ×4).
Cảm ứng giả lập bằng `TouchEvent` (`new Touch({ identifier, target, clientX, clientY })`). Chỉ chụp ảnh ở bước FAIL và bước cuối mỗi thiết bị.

| # | Thiết bị | Làm | Mong đợi |
|---|---|---|---|
| 24.1 | T, TP, TA | Đo nút; chạm NGỒI (chế độ Bấm bật-tắt), kéo joystick nửa trái 2 giây, chạm NGỒI | Không có `#btn-fire` / BẮN. NGỒI ở góc dưới phải trong `visualViewport`, không nút nào ở nửa trái. `__game.me.crouch = true` lúc đi, đi được (≤ 3 m/s, > 0,5 m); chạm lại → đứng |
| 24.2 | T, TP, TA | Nhặt tiểu liên (`__test.teleport` + `__test.pick`); chạm nửa phải 100 ms / 3 px; vuốt 80 px | Chạm: đạn −1. Vuốt: hướng nhìn đổi, đạn không đổi |
| 24.3 | T, TP, TA | Phòng 10 nhân vật, chờ model | 31/31 model, 0 nhân vật vẽ hình khối, FPS ≥ 30 (ảnh mỗi thiết bị) |
| 24.4 | TP | Giả lập Split View: `resize_page` 507×820 và 375×820 | Mọi nút trong màn, không nút nào ở nửa trái, NGỒI góc dưới phải |
| 24.5 | D, P, A | Chạy lại kịch bản Phase 18 (18.1 chạm bắn / vuốt; 18.3 D Ctrl/C ngồi đi; 18.5 FPS) | Không hỏng; FPS P ≥ 30, A ≥ 25, D ≥ 30 |
