# Báo cáo Phase 1 — 2026-12-08

Công cụ: **Chrome DevTools MCP** (emulate: kích thước/dpr/cảm ứng/CPU chậm; resize_page; evaluate_script gọi `window.__test`, đọc `window.__game`; list_console_messages; take_screenshot), Chrome có GPU thật trên máy Windows của chủ dự án. Server `TEST_MODE=1 npm start`, trang `http://localhost:3000/?name=Tester&test=1&room=public` (vào thẳng Phòng chung). Kịch bản: `tests/browser/phase-1.md`.

Thiết bị: D 1920×1080 dpr 1 không cảm ứng; P 844×390 dpr 3 cảm ứng; A 915×412 dpr 2.625 cảm ứng, CPU chậm 4 lần; T 1180×820 dpr 2 cảm ứng.

Cách làm:
- Điểm spawn là ngẫu nhiên trong 13 điểm, nên trước bước 1.1 đưa nhân vật về góc (-35, 0, -35) bằng `__test.teleport` (chỉ có khi TEST_MODE=1) cho đúng điều kiện đầu của kịch bản. Trên D lần chạy này spawn sẵn ở (35, 0, -35), cũng sát tường -Z.
- 1.3/1.4: Chrome DevTools MCP không có lệnh chạm, nên gửi sự kiện `touchstart/touchmove/touchend` (đối tượng `Touch` thật của trình duyệt) bằng evaluate_script vào đúng phần tử dưới điểm chạm. Chạy trước 1.1, ngay sau khi vào trận.
- 1.6: lấy `__game.fps` mỗi giây trong 5 giây khi đang đi (2 giây đi vào tường + 3 giây đi dọc tường).

| # | D | P | A | T |
|---|---|---|---|---|
| 1.1 | PASS z -35.00 → -38.60, collides = false | PASS z -35.00 → -38.60, collides = false | PASS z -35.00 → -38.60, collides = false | PASS z -35.00 → -38.60, collides = false |
| 1.2 | PASS z = -38.5999 | PASS z = -38.5999 | PASS z = -38.5999 | PASS z = -38.5999 |
| 1.3 | — | PASS đi 3.37 m | PASS đi 4.31 m | PASS đi 4.47 m |
| 1.4 | — | PASS yaw 2.356 → 1.756 | PASS yaw -0.785 → -1.385 | PASS yaw 0.785 → 0.185 |
| 1.5 | — | PASS hiện "Xoay ngang để chơi" (390×844), ảnh `phase-1-P-doc.jpg` | — | — |
| 1.6 | PASS 120 FPS (≥ 55) | PASS 119 FPS (≥ 30) | PASS 119 FPS (≥ 25) | PASS 120 FPS (≥ 30) |
| 1.7 | PASS 0 lỗi console | PASS 0 lỗi | PASS 0 lỗi | PASS 0 lỗi |

FPS trung bình đo được (tỉ lệ điểm ảnh 1 trên cả 4, không bị tự hạ): D 120, P 119, A 119, T 120. Màn hình máy đo chạy 120 Hz nên FPS chạm trần 120; CPU chậm 4 lần (A) gần như không ảnh hưởng vì phần vẽ nằm trên GPU.

Ghi chú: lần chụp đầu, ảnh D bị lặp 4 ô vì cửa sổ Chrome nhỏ hơn khung giả lập 1920×1080 (lỗi chụp, không phải lỗi game: `innerWidth`/canvas vẫn đúng 1920×1080). Đã gọi `resize_page` đúng kích thước thiết bị rồi chạy lại cả bộ cho D/P/A/T.

## Ảnh chụp

![phase-1-D.jpg](img/phase-1-D.jpg)
![phase-1-P.jpg](img/phase-1-P.jpg)
![phase-1-A.jpg](img/phase-1-A.jpg)
![phase-1-T.jpg](img/phase-1-T.jpg)
![phase-1-P-doc.jpg](img/phase-1-P-doc.jpg)

Kết luận: **PASS toàn bộ** (23 bước).
