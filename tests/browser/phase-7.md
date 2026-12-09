# Phase 7 — Kịch bản test trình duyệt

Chuẩn bị: `TEST_MODE=1 npm start`. D mở `http://localhost:3000/?name=PC&test=1&room=public` (Phòng chung, đủ 10 nhân vật nhờ bot).

Giả lập mạng 4G cho P: giả lập mạng của Chrome DevTools (`emulate` networkConditions) **không làm chậm WebSocket** (đo thử: ping vẫn ~16ms). Vì vậy P được mở bằng `navigate_page` kèm `initScript` = nội dung `tests/browser/netsim-4g.js`. Script này làm trễ mỗi chiều 75ms (ping ~150ms), 2% gói phải gửi lại (trễ thêm 200ms, giữ thứ tự như TCP). Giả lập mạng "Fast 4G" của DevTools vẫn bật cho tải trang.

| # | Thiết bị | Bước | Mong đợi |
|---|---|---|---|
| 7.1 | D + P (4G) | D đứng (0,0,19), chạy ngang qua lại. P cầm súng lục đứng (0,0,12), ngắm vào chỗ D **đang được vẽ trên màn hình P** (`__game.others`) và bắn từng phát | Ping trên HUD khớp `__game.ping`, ~150–200ms; P tự chạy không giật lùi (mỗi khung hình ≤ 0.3m); phần lớn phát bắn trúng D đang chạy (nhờ bù trễ); P/D 10 nhân vật, FPS ổn, console sạch |
| 7.2 | D | Chơi tự động 5 phút (chạy, xoay, bắn, nhảy, nhặt), đo `performance.memory.usedJSHeapSize` mỗi 30 giây | Không lỗi console; RAM tab không tăng liên tục; vẫn ở trong trận suốt 5 phút (không bị đá vì đang chơi) |
| 7.3 | L | Trang L (isolatedContext riêng, initScript đếm WebSocket đang mở): tạo phòng "Phong thu"; ra sảnh ↔ vào Phòng chung / Phong thu xen kẽ 10 lần bằng nút "Vào" và nút "Ra sảnh" | Mỗi lần: vào đúng phòng; số người ở sảnh (`/api/rooms`) +1 khi trong phòng, trở lại như cũ khi ra; trong phòng đúng 1 WebSocket mở, ra sảnh còn 0 |
| 7.4 | P | Để P đứng yên không thao tác (bot có thể giết rồi hồi sinh) | Sau ~60 giây P về sảnh với thông báo "Bạn bị đưa về sảnh vì không thao tác 60 giây"; sảnh không còn đếm P |
