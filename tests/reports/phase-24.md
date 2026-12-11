# Phase 24 — Báo cáo (tablet: nút BẮN, NGỒI, 3D)

## Nguyên nhân gốc
- **Lỗi #1–#3 (nút NGỒI lệch, còn nút BẮN, không thấy 3D):** H1 — tab Chrome trên tablet Samsung giữ bản cũ (Phase 23). Đã sửa ở Phase 23 (tự tải lại khi lệch phiên bản + ETag). Người dùng thử lại trên tablet thật: hết cả 3 lỗi. Code v3 không có lỗi nào trong 3 lỗi này.
- **Lỗi mới do test Phase 24 phát hiện (H3):** ở Split View hẹp (507×820 có safe-area trái/phải và cỡ nút 1,3; 375×820 cỡ 1,3), nút NHẢY lấn vào nửa trái màn, là vùng joystick. `layoutButtons` chỉ giới hạn cỡ nút theo chiều cao màn. Sửa: thêm giới hạn để 2 cột nút vừa nửa phải (`public/js/touch-layout.js`). Điện thoại ngang và tablet thường không đổi (vẫn 76 px).
- H2 (WebGL 2) loại trừ: tablet thật thấy 3D. H4 (nhận dạng sai) không áp dụng: `main.js` nhận dạng cảm ứng bằng `pointer: coarse` / `maxTouchPoints`, không dùng user-agent (đã thêm test giữ điều này).

## Test tự động
`npm test`: **163/163 xanh** (160 + 3 mới trong `tests/unit/phase24-tablet.test.js`).
- Lần chạy đầu: `phase7-load` trượt vì tick lâu nhất 17,09 ms > 15 ms. Đây là Windows tạm dừng tiến trình, đã ghi ở Phase 7; Phase 24 không sửa server.
- Chạy lại một mình (không có server / trình duyệt chạy song song): xanh.

## Chrome DevTools MCP
| # | Thiết bị | Kết quả |
|---|---|---|
| 24.1 | T | **PASS.** Không BẮN. NGỒI (1088,728)–(1164,804) góc dưới phải, không nút nào ở nửa trái. Bấm bật-tắt: ngồi suốt lúc đi, 5,05 m ≈ 2,5 m/s, chạm lại → đứng |
| 24.1 | TP | **PASS.** NGỒI (728,1088)–(804,1164); ngồi đi 5 m ≈ 2,5 m/s, đứng lại |
| 24.1 | TA | **PASS.** NGỒI (1188,708)–(1264,784); ngồi đi 3,1 m, đứng lại |
| 24.2 | T, TP, TA | **PASS.** Chạm: −1 viên (T súng trường 10→9, TP tiểu liên 100→99, TA 50→49). Vuốt 80 px: hướng nhìn đổi, đạn không đổi. Có lần bị bot hạ giữa bước (`deaths: 1`) → không tính, chạy lại |
| 24.3 | T, TP, TA | **PASS.** 31/31 model, 10 nhân vật, 0 hình khối, chất lượng auto → model medium. FPS **T 120 · TP 120 · TA 120** |
| 24.4 | TP | **PASS.** Split View 507×820 và 375×820: mọi nút trong màn, 0 chồng nhau, NHẢY / NGỒI ở nửa phải (375: NHẢY x = 192 ≥ 187,5), NGỒI góc dưới phải |
| 24.5 | P | **PASS.** Nút như Phase 18 (NGỒI 752,298–828,374). Chạm −1, vuốt 0, giữ 1 giây −4 (súng lục), NHẢY 0. Ngồi đi 2,5 m/s. FPS 120 |
| 24.5 | A (CPU ×4) | **PASS.** Chạm −1, vuốt 0, giữ −4, NHẢY 0. Ngồi đi: đo mỗi 250 ms là 2,1–3,0 m/s. FPS lúc bắn 43–54 (≥ 25) |
| 24.5 | D | **PASS.** Ctrl+W: ngồi, 3,04 m/s; C+W: ngồi, 2,32 m/s; thả phím → đứng. 31/31 model. FPS 120 |

Lần chạy đầu ở A ra 3,23 m/s, nhưng không phải lỗi: script chia quãng đường cho 2 giây cố định, trong khi CPU ×4 làm hẹn giờ trễ nên thời gian thật là 2,2 s trở lên. Đã sửa script để đo bằng `performance.now()`.

FPS so với mốc cuối v3 (D 120 · P 120 · A 62,8 · T 120):
- D, P, T: 120, như mốc. TP, TA: 120.
- A: 43–54 lúc đang bắn với 10 nhân vật. Mốc 62,8 của v3 Phase 19 đo không bắn; Phase 18 đo lúc bắn được 26,8. Vẫn ≥ 25.

Ảnh: `phase-24-{T,TP,TA,P,A,D}.jpeg`.
