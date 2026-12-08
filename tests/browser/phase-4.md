# Phase 4 — Kịch bản test trình duyệt

Chuẩn bị: `TEST_MODE=1 npm start`, mở `http://localhost:3000/?name=Tester&test=1&room=public` trên từng thiết bị (mục 6.2).
Điểm đặt đồ (map Khu Thí Nghiệm): shotgun (0,0,-8), tiểu liên (3,0,-8), súng bắn tỉa (-20,3,-21) và (20,3,21).

| # | Thiết bị | Bước | Mong đợi |
|---|---|---|---|
| 4.1 | D | `__test.teleport(0,0,-8)` (đứng lên shotgun) | `__game.weapon = 'shotgun'`, HUD "Shotgun" + 8 đạn (`__game.hud`) |
| 4.2 | D | Bắn hết đạn (`__test.fire` nhiều lần) | Đạn ≤ 1 (≤ 20%) thì số đạn nhấp nháy đỏ (`#ammo.low`); hết đạn → HUD "Xà beng", `__game.weapon = 'crowbar'` (ảnh) |
| 4.3 | D | Nhặt lại shotgun (chờ hoặc vào phòng mới), đứng ở (3,0,-8) cạnh tiểu liên | Hiện gợi ý "E: Nhặt Tiểu liên"; vẫn cầm shotgun |
| 4.4 | D | Bấm phím E | Cầm tiểu liên; `__game.items` có shotgun nằm ở chỗ vừa đứng (`drop = true`) (ảnh) |
| 4.5 | P, T | Teleport lên shotgun, rồi tới (3,0,-8) | Nút NHẶT hiện ra; chạm NHẶT → cầm tiểu liên (ảnh) |
| 4.6 | P, T | Teleport lên súng bắn tỉa (-20,3,-21) | Cầm "Súng bắn tỉa", nút ZOOM hiện ra; chạm ZOOM → `__game.zoomed = true` (ảnh) |
| 4.7 | P | Nhìn góc trên phải khi có kill feed | Kill feed nằm dưới 3 nút 🏆 ☰ ⛶, không đè lên |
| 4.8 | D, P, A, T | Đọc console; đo `__game.fps` 3 giây trong trận | Không lỗi; D ≥ 55, P/T ≥ 30, A ≥ 25 |
