# Báo cáo Phase 3 — 2026-12-08

Công cụ: **Chrome DevTools MCP** (2 trang, P ở isolatedContext riêng; emulate, resize_page, evaluate_script đọc `window.__game` / gọi `window.__test`, sự kiện chạm `TouchEvent` cho nút BẮN và 🏆, sự kiện phím Tab cho D, list_console_messages, take_screenshot). Server `TEST_MODE=1 npm start`; D "Dai" 1920×1080 không cảm ứng, P "Phuong" 844×390 dpr 3 cảm ứng, cả hai vào `?room=public`. Kịch bản: `tests/browser/phase-3.md`. Nhánh `wip-phase-3` đã merge vào main; `npm test` 48/48 (47 cũ + 1 test tick mới).

| # | Thiết bị | Kết quả |
|---|---|---|
| 3.1 | D | PASS teleport (0,0,9) → `weapon = 'pistol'`, `ammo = 17`, HUD "Súng lục 9mm · 17" |
| 3.2 | D, P | PASS P ở (0,0,3), D nhìn thẳng (yaw 0) bắn 4 viên → P `alive = false`, HP 0; màn "Bạn bị hạ bởi Dai / Hồi sinh sau 5…"; kill feed "Dai [Súng lục 9mm · đầu] Phuong" |
| 3.3 | P | PASS sống lại sau **5.00 giây** (đo phía P, trong khoảng 4.8–5.6): `alive = true`, HP 100, cầm xà beng |
| 3.4 | P | PASS đứng lên súng lục (10,0,25) → giữ nút BẮN 1.01 giây: đạn 17 → 12, 5 lần chớp lửa nòng (`__game.flashes`); ảnh chụp lúc đang bắn có chớp lửa |
| 3.5 | D, P | PASS D giữ Tab, P chạm 🏆: cả hai thấy bảng "Dai 1 hạ / 0 chết, Phuong 0 hạ / 1 chết"; D nhả Tab → bảng tắt |
| 3.6 | D, P | PASS 0 lỗi console |

FPS trong trận (trung bình 3 giây): D 120, P 120.

## Vòng 1 FAIL → sửa → vòng 2 PASS

Vòng 1, bước 3.3: P chết **5.82 giây** (vượt 5.6). Nguyên nhân: server đếm giờ trận bằng số tick (`time = tick × 33.3ms`), nhưng `setInterval(33.3ms)` trên Windows thực tế chạy ~37–39ms một lần (đo riêng: 150 tick mất 5.58 giây). Nên mọi bộ đếm giờ trong trận (hồi sinh 5 giây, bất tử sau hồi sinh, súng hồi lại) chậm hơn giờ thật, và server mô phỏng di chuyển chậm hơn client dự đoán.

Sửa `server/index.js`: vòng lặp tick so với `performance.now()` và chạy bù tick còn thiếu (máy bị treo quá 1 giây thì bỏ phần nợ, không chạy dồn). Thêm `tests/integration/tick-rate.test.js`: 2 giây phải ra ~60 tick (±3). Code cũ: 54 tick → FAIL; code mới: PASS. Vòng 2 chạy lại toàn bộ 3.1–3.6 với server mới: PASS.

## Ghi chú

- Lệnh `click` của MCP là chuột, sẽ làm game chuyển P sang chế độ PC. Vì vậy ở P, nút BẮN và 🏆 được bấm bằng `TouchEvent` (touchstart/touchend) như ngón tay thật.
- Ảnh chớp lửa: chớp lửa chỉ hiện 60ms mỗi phát (súng lục bắn 220ms/phát). Đã chụp 3 ảnh lúc đang giữ BẮN và giữ ảnh có chớp lửa.
- Thấy thêm, chưa sửa (ngoài kịch bản): trên P (844×390) dòng kill feed nằm đè lên 3 nút 🏆 ☰ ⛶ ở góc trên phải (xem ảnh `phase-3-chet-P.jpg`).

## Ảnh chụp

![phase-3-chet-P.jpg](img/phase-3-chet-P.jpg)
![phase-3-ban-P.jpg](img/phase-3-ban-P.jpg)
![phase-3-bang-diem-D.jpg](img/phase-3-bang-diem-D.jpg)
![phase-3-bang-diem-P.jpg](img/phase-3-bang-diem-P.jpg)

Kết luận: **PASS toàn bộ** (9 bước, sau 1 vòng sửa).
