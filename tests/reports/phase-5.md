# Báo cáo Phase 5 — 2026-12-08

Công cụ: **Chrome DevTools MCP**. Server `TEST_MODE=1 npm start` khởi động lại (Phòng chung trống).
- D "PC" 1920×1080 không cảm ứng.
- Trang sảnh L ở isolatedContext riêng.
- P/A/T ở isolatedContext riêng, giả lập lần lượt P 844×390 dpr 3, A 915×412 dpr 2.625 với CPU chậm 4 lần, T 1180×820 dpr 2.

Thao tác: evaluate_script đọc `window.__game`, click/fill form tạo phòng, press_key Escape mở menu, list_console_messages, take_screenshot. Kịch bản: `tests/browser/phase-5.md`. `npm test` 73/73.

| # | Thiết bị | Kết quả |
|---|---|---|
| 5.1 | D | PASS 10 nhân vật: người "PC" + 9 bot `[BOT] Hổ, Nhím, Báo, Gấu, Ưng, Sấm, Bão, Sói, Rắn` |
| 5.2 | L | PASS sảnh: "Phòng chung · 👤 1 🤖 9 · Bot bật · 10/10" |
| 5.3 | P | PASS P vào: P và D đều thấy 10 (PC, Phone + 8 bot); sảnh 👤 2 🤖 8 |
| 5.4 | P | PASS đóng trang P: D thấy PC + 9 bot; sảnh 👤 1 🤖 9 |
| 5.5 | L | PASS tạo phòng "Khong bot", bỏ chọn bot → vào chỉ có 1 nhân vật; phòng trống ở sảnh hiện 👤 0 🤖 0 |
| 5.6 | L | PASS chủ phòng Esc → bật "Cho phép bot" → 10 nhân vật (1 + 9 bot), dòng trên cùng "👤 1 🤖 9" |
| 5.7 | D | PASS theo dõi 60 giây: cả 9 bot di chuyển > 3m; bot cầm pistol, smg, sniper, revolver; kill feed có bot hạ bot (xà beng, súng lục, súng bắn tỉa) và bot hạ người ("[BOT] Hổ [Xà beng · đầu] PC") |
| 5.8 | D, P, A, T | PASS 0 lỗi/cảnh báo console |

FPS trong Phòng chung có 8–9 bot (3 lần đo):
- D: 120/120/120
- P: 120/120/120
- A (CPU chậm 4 lần): 120/120/119
- T: 120/120/120

## Lỗi tìm thấy khi test và đã sửa

1. **Không gõ được dấu cách ở ô nhập.** Lỗi có từ Phase 1. Tạo phòng tên "Khong bot" thì server nhận "Khongbot". Nguyên nhân: `input-desktop.js` chặn phím Space (nhảy) và Tab (bảng điểm) trên toàn trang, kể cả khi đang gõ tên phòng hay mật khẩu. Sửa: bỏ qua phím khi đang gõ trong ô input/textarea/select. Tạo lại phòng: tên đúng "Khong bot".
2. **Dòng trên cùng trong trận đếm bot là người.** Dòng này hiện "👤 10" khi có 1 người + 9 bot. Sửa: hiện "👤 1 🤖 9", giống sảnh.

Sau 2 bản sửa, D chạy lại 5.5–5.8 với mã mới: PASS. Bước 5.3 (P) chạy trước 2 bản sửa. Hai bản sửa không đụng phần cảm ứng.

## Ghi chú

- Dòng "Bấm vào màn hình để chơi · Esc: menu" nằm đè lên đáy bảng điểm (ảnh `phase-5-bang-diem-D.jpg`). Đây là lỗi giao diện có từ trước. Tôi để Phase 6 (HUD) xử lý.
- Bot thường hạ nhau bằng xà beng vì mới hồi sinh là lao vào đánh gần. Đây là mức "Thường"; thông số nằm trong `shared/constants.js` (BOT_*).

## Ảnh chụp

![phase-5-tran-D.jpg](img/phase-5-tran-D.jpg)
![phase-5-bang-diem-D.jpg](img/phase-5-bang-diem-D.jpg)
![phase-5-bat-bot-D.jpg](img/phase-5-bat-bot-D.jpg)
![phase-5-bot-P.jpg](img/phase-5-bot-P.jpg)
![phase-5-A.jpg](img/phase-5-A.jpg)
![phase-5-T.jpg](img/phase-5-T.jpg)

Kết luận: **PASS toàn bộ** (8 bước; sửa 2 lỗi giao diện tìm thấy khi test).
