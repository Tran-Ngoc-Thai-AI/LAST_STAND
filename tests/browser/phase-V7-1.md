# Phase V7-1 — Kịch bản Chrome DevTools MCP (nới hitbox cho người bắn cảm ứng)

`TEST_MODE=1 node server/index.js`. Tạo phòng riêng tắt bot (`POST /api/rooms` với `bots: false`), mở `/?name=<tên>&test=1&room=<id>`.
Hai tab: **Bắn** (đổi thiết bị bằng `emulate`, tải lại trang sau mỗi lần đổi để `device` đọc lại) và **Bạn** (D 1280×800).
Thiết bị: D (PC 1280×800, chuột), P (844×390, cảm ứng), T (1024×768, cảm ứng).
Bắn tỉa ngắm zoom (độ lệch 0) để tia đi đúng chỗ ngắm: lấy Bắn tỉa bằng `__test.teleport(20, 3, 21)`.
Chỗ đứng: Bắn (0, 0, -14) nhìn thẳng -Z (`__test.look(0, atan2(1.0 − 1.65, 5))`), Bạn (0.45, 0, -19) → tia đi lệch tâm Bạn **0.45 m** theo chiều ngang, ở độ cao thân.
Đọc máu Bạn bằng `__game.players` ở tab Bắn. Chỉ chụp ảnh ở bước FAIL và bước cuối mỗi thiết bị. Chạy liền một lượt (tab nền ~6 FPS, đứng yên 60 giây bị về sảnh).

| # | Thiết bị Bắn | Làm | Mong đợi |
|---|---|---|---|
| V7-1.1 | P (cảm ứng) | `__game.device === 'touch'`; đứng yên, zoom, bắn 1 phát lệch 0.45 m | Bạn mất 90 máu (`__game`); sự kiện trúng |
| V7-1.2 | D (chuột) | `__game.device === 'desktop'`; cùng chỗ, cùng góc, bắn 1 phát | Bạn không mất máu |
| V7-1.3 | T (cảm ứng) | Như V7-1.1 | Bạn mất 90 máu |
| V7-1.4 | mọi thiết bị | Ghi FPS (`__game.fps`) | Không giảm so với v6 (D/P/T 120 trên màn 120 Hz) |
