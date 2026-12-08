# Báo cáo Phase 4 — 2026-12-08

Công cụ: **Chrome DevTools MCP** (trang D "PC" 1920×1080 không cảm ứng; trang thứ 2 ở isolatedContext riêng, lần lượt giả lập P 844×390 dpr 3, T 1180×820 dpr 2, A 915×412 dpr 2.625 + CPU chậm 4 lần; emulate, resize_page, evaluate_script đọc `window.__game` / gọi `window.__test`, `TouchEvent` cho nút NHẶT/ZOOM, press_key "e" cho D, list_console_messages, take_screenshot). Server `TEST_MODE=1 npm start`, tất cả vào `?room=public`. Kịch bản: `tests/browser/phase-4.md`. `npm test` 61/61.

| # | Thiết bị | Kết quả |
|---|---|---|
| 4.1 | D | PASS teleport (0,0,-8) → `weapon = 'shotgun'`, 8 đạn, HUD "Shotgun" |
| 4.2 | D | PASS bắn: đạn 7…1, tới 1 thì `#ammo.low` (nhấp nháy đỏ); hết đạn → `crowbar`, HUD "Xà beng", hết nhấp nháy |
| 4.3 | D | PASS nhặt shotgun thứ 2 (-10,0,25), đứng (3,0,-8): gợi ý "E: Nhặt Tiểu liên", vẫn cầm shotgun |
| 4.4 | D | PASS phím E → cầm tiểu liên 50 đạn; `__game.items` có shotgun `drop = true` ở (3,0,-8); gợi ý đổi thành "E: Nhặt Shotgun" |
| 4.5 | P, T (thêm A) | PASS cả 3: đang cầm shotgun, xa tiểu liên thì không có NHẶT; tới (3,0,-8) nút NHẶT hiện; chạm NHẶT → tiểu liên 50 đạn, shotgun nằm lại trên đất |
| 4.6 | P, T | PASS cả 2: lên (-20,3,-21), chạm NHẶT lấy súng bắn tỉa (5 đạn, HUD "Súng bắn tỉa"); nút ZOOM hiện; chạm ZOOM → `__game.zoomed = true` (ống ngắm hẹp, nút ZOOM sáng) |
| 4.7 | P | PASS P bắn hạ D bằng súng bắn tỉa: kill feed "Phone [Súng bắn tỉa · đầu] PC" ở top 58–85px, 3 nút 🏆 ☰ ⛶ ở top 10–50px → không đè (lỗi thấy ở Phase 3 đã sửa) |
| 4.8 | D, P, A, T | PASS 0 lỗi/cảnh báo console trên cả 4 |

FPS trong trận (3 lần đo, mỗi giây 1 lần): D 120/120/120, P 120/120/120, A 119/120/120 (CPU chậm 4 lần), T 120/120/120. Máy có GPU thật, màn 120 Hz.

## Ghi chú

- Lần chụp kill feed đầu tiên bị muộn (kill feed đã tắt). Tôi chụp lại ngay sau phát bắn, ảnh `phase-4-killfeed-P.jpg` có kill feed.
- Trong ảnh 4.6, sau khi bắn súng bắn tỉa lại tự nhặt thêm đạn từ chỗ đặt súng hiện lại (cùng loại, đạn < 2 băng). Đây đúng luật mục 1.

## Ảnh chụp

![phase-4-sap-het-dan-D.jpg](img/phase-4-sap-het-dan-D.jpg)
![phase-4-het-dan-D.jpg](img/phase-4-het-dan-D.jpg)
![phase-4-goi-y-nhat-D.jpg](img/phase-4-goi-y-nhat-D.jpg)
![phase-4-doi-sung-D.jpg](img/phase-4-doi-sung-D.jpg)
![phase-4-nhat-P.jpg](img/phase-4-nhat-P.jpg)
![phase-4-zoom-P.jpg](img/phase-4-zoom-P.jpg)
![phase-4-killfeed-P.jpg](img/phase-4-killfeed-P.jpg)
![phase-4-nhat-T.jpg](img/phase-4-nhat-T.jpg)
![phase-4-zoom-T.jpg](img/phase-4-zoom-T.jpg)
![phase-4-A.jpg](img/phase-4-A.jpg)

Kết luận: **PASS toàn bộ** (8 bước, không phải sửa vòng nào trong test trình duyệt).
