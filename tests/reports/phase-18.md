# Phase 18 — Báo cáo (chạm để bắn, nút NGỒI, vừa ngồi vừa đi)

## Nguyên nhân gốc
- **Không ngồi-đi được (PC):** vật lý / server không lỗi (`__test.crouch` + `__test.move` đi đúng 3 m/s). Lỗi ở phím: giữ Ctrl rồi bấm W / S / D là phím tắt của trình duyệt — Ctrl+W đóng tab, Ctrl+S / Ctrl+D mở hộp thoại → trang mất focus → `blur` thả hết phím và đứng dậy. Sửa: chặn mặc định Ctrl+phím khi đang khóa chuột; Ctrl+W trình duyệt giữ (chỉ chặn được khi toàn màn hình) → phím C là cách chính, ghi rõ trong cài đặt. Ctrl / C luôn là "giữ".
- **Không ngồi-đi được (mobile) + nút NGỒI lệch:** cụm nút đặt cứng `bottom: 24px` theo *layout viewport*. Trên Safari / Chrome điện thoại, thanh địa chỉ co giãn làm vùng nhìn thật (`visualViewport`) thấp hơn → nút NGỒI (thấp nhất, ngay dưới BẮN) bị thanh trình duyệt / thanh home che một phần, ngón cái bấm trượt; NGỒI còn lệch 8px×cỡ nút để canh giữa dưới nút BẮN to hơn. Sửa: bỏ nút BẮN, `touch-layout.js` tính vị trí theo `visualViewport` + safe-area thật (đọc `env(safe-area-inset-*)`), cập nhật khi đổi cỡ / xoay / thanh địa chỉ co giãn.
- Q2 (mặc định): nút NGỒI cảm ứng mặc định "Bấm bật-tắt".

## Kết quả DevTools MCP
| # | Thiết bị | Kết quả |
|---|---|---|
| 18.1 | P | **PASS.** Không có nút BẮN. Chạm −1 viên; vuốt: hướng nhìn −0,4 rad, 0 viên; giữ 1 giây: −8 viên; chạm NHẢY: 0 viên |
| 18.1 | A (CPU ×4) | **FAIL → sửa → PASS.** Lần 1: chạm nhanh 0 viên. Nguyên nhân: máy chậm làm hẹn giờ "giữ" chạy trễ / nhả ngay sau khi thành "giữ" trước khi có khung gửi input → không phát nào. Sửa: "giữ" luôn bắn ít nhất 1 phát (`fireTap`), chạm nhả trước khi hẹn giờ chạy cũng bắn. Lần chạy sau: chạm −1, vuốt 0, giữ −8, NHẢY 0 (kịch bản vuốt sửa cho giống vuốt thật: ngón lướt ngay khung đầu) |
| 18.1 | T | **PASS.** −1 / 0 (hướng nhìn đổi) / −8 / 0 |
| 18.2 | P, A, T | **PASS.** Xoay dọc → ngang rồi đo: NHẢY, NGỒI trong vùng an toàn, không đè nhau (P NGỒI 752,298–828,374). Giả lập safe-area 47/21px: cụm nút dịch vào trong (P NGỒI 705,277–781,353), không đè. (⛶ báo "ngoài vùng" chỉ vì giả lập ghi đè hộp đo chứ không đổi `env()` của CSS; trên máy thật ⛶ dùng `env()`) Ảnh `img/phase-18-{P,A,T}.jpeg` |
| 18.3 | D | **PASS.** Ctrl+W: ngồi, đi 3,0 m/giây; C+W: ngồi, 3,1 m; thả phím → đứng. `Control+w` thật: tab vẫn mở. Ảnh `img/phase-18-D.jpeg` |
| 18.4 | P + D2 | **PASS.** Bấm bật-tắt: ngồi suốt 6/6 mẫu, đi 6,4 m / 3,3 giây (≤ 3 m/s), chạm NGỒI lần 2 → đứng. Tab D2 thấy `crouch: true` + `walk` (7 mẫu liền). Chế độ Giữ: giữ NGỒI + joystick đi 3,0 m / 1 giây |
| 18.5 | P, A, T, D | **PASS.** FPS **P 119,9 · A 26,8 · T 120 · D 120** (mốc Phase 16: P 120, A 62, T 120; A thấp hơn vì từ Phase 17 vẽ model 3D thay hình khối, vẫn ≥ 25) |
