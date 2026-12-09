# Phase 11 — Kịch bản test trình duyệt (Vũ khí cận chiến ngẫu nhiên)

Chuẩn bị: `TEST_MODE=1 npm start`. Ma trận D/P/A/T như v1. 11.1–11.2 chạy trong phòng riêng **tắt bot** (`POST /api/rooms`, vào bằng `?room=<id>`), có 2 tab: D và tab phụ P dùng để hạ D.

| # | Thiết bị | Bước | Mong đợi |
|---|---|---|---|
| 11.1 | D (+P) | Lặp 10 lần: P cầm súng, teleport sát D, bắn tới khi D chết; chờ D hồi sinh; đọc `__game.me.weapon`, `__game.me.melee`, `__game.hud.weapon` | Cả 10 lần `weapon === melee` ∈ {crowbar, knife}; có cả xà beng lẫn dao; HUD hiện "🔧 Xà beng" hoặc "🔪 Dao" đúng món; ô đạn "—"; chụp ảnh HUD mỗi món |
| 11.2 | D | Nhặt súng lục (teleport tới chỗ súng): HUD hiện tên súng + dòng nhỏ món cận chiến của lượt; bắn hết đạn | Khi cầm súng: `#wmelee` hiện đúng món của lượt. Hết đạn: `__game.me.weapon === __game.me.melee` (không đổi món), HUD về món đó, `#wmelee` ẩn |
| 11.3 | P, A, T | Vào Phòng chung (10 nhân vật): đọc `__game.me.weapon/melee`, HUD, `__game.fps` 3 lần, console | Món cận chiến hợp lệ, HUD đúng và không vỡ bố cục (đo khung `#hud-ammo` không đè nút); FPS so với mốc v1 (120); 0 lỗi console |
