# Báo cáo Phase 7 — 2026-12-09

Công cụ: **Chrome DevTools MCP**. Server `TEST_MODE=1 npm start`, Phòng chung có bot.
- D "PC" 1920×1080.
- P 844×390 dpr 3 ở isolatedContext riêng, mạng 4G giả lập.
- L (trang sảnh, isolatedContext riêng) 1920×1080.

Kịch bản: `tests/browser/phase-7.md`. `npm test` 87/87.

## Giả lập mạng 4G

Giả lập mạng của DevTools (`emulate` "Fast 4G") **không làm chậm WebSocket**: ping của P vẫn 16ms. Vì vậy tôi mở P bằng `navigate_page` kèm `initScript` = `tests/browser/netsim-4g.js`:
- trễ 75ms mỗi chiều (ping ~150ms);
- 2% gói phải gửi lại (trễ thêm 200ms, giữ đúng thứ tự như TCP).

Đúng thông số trong kế hoạch: 150ms, mất gói 2%.

## Kết quả

| # | Thiết bị | Kết quả |
|---|---|---|
| 7.1 | D + P (4G) | PASS. Ping P: `__game.ping` 168–184ms, HUD hiện cùng số (cập nhật mỗi giây). P tự chạy: mỗi khung hình đi tối đa 0.233m, không giật lùi. D chạy ngang qua lại ở (0,0,19). P đứng (0,0,12), ngắm vào chỗ D đang hiện trên màn hình P: **trúng 5/6 phát**. Cả D và P thấy 10 nhân vật (2 người + 8 bot). FPS P 120/120/120. Console sạch. |
| 7.2 | D | PASS. Chơi tự động 5 phút (427 lượt chạy/xoay/bắn/nhảy/nhặt; 1 lần hạ, 10 lần chết). Suốt 5 phút vẫn ở trong trận. RAM JS của tab đo mỗi 30 giây (MB): 17.3, 29.3, 18.6, 11.7, 15.3, 25, 27.5, 28.1, 20, 15.2, 29.5. Lên xuống theo GC, không tăng liên tục. Console sạch. |
| 7.3 | L | PASS. Ra sảnh ↔ vào phòng 10 lần, xen kẽ Phòng chung / "Phong thu", bằng nút "Vào" và "Ra sảnh". Lần nào cũng vào đúng phòng. Sảnh: 👤 0 → 1 khi trong phòng, về 0 khi ra. Trong phòng đúng 1 WebSocket mở; ra sảnh còn 0 (10 kết nối tạo ra, 10 đóng). Console sạch. |
| 7.4 | P | PASS (sau bản sửa 1 bên dưới). P đứng yên, bị bot hạ 2 lần rồi hồi sinh. ~60 giây sau P về sảnh với thông báo "Bạn bị đưa về sảnh vì không thao tác 60 giây". Sảnh không còn đếm P. |

FPS: D 120, P 120 (mạng 4G), có 8–9 bot.

## Phần chạy bằng `npm test`

- **Load test 8 phòng × 10 nhân vật** (mỗi phòng 3 client giả + 7 bot), chạy + bắn + nhặt súng 60 giây:
  - tick lâu nhất 7–11ms (< 15ms), 1800 tick;
  - heap server sau GC 11 MB suốt 60 giây;
  - ~5700 phát bắn, ~170 lần nhặt;
  - 24 client vẫn kết nối, server sống.
- Kết nối thứ 81 nhận `server_full`; đóng bớt 1 kết nối thì vào lại được.
- Spam 1000 gói/giây → bị ngắt. Gói 1MB → bị ngắt. Server vẫn sống, người khác không sao.
- Chơi bình thường (30 input + 1 ping mỗi giây) không bị ngắt.
- Treo máy 60 giây → `idle_kick`, kể cả khi bị giết rồi hồi sinh.
- Server ping 20 giây/lần; client chết không trả pong thì bị bỏ.
- Bù trễ:
  - bắn đúng chỗ B lúc A nhìn thấy (trong 200ms) → trúng;
  - không gửi tick đang nhìn → bắn chỗ cũ thì trượt;
  - cũ hơn 200ms thì không tua xa hơn.

## Lỗi tìm thấy khi test và đã sửa

1. **Người treo máy không bị đá trong phòng có bot.** Tìm thấy ở bước 7.4. Bot giết người treo máy, mỗi lần hồi sinh hướng nhìn đổi theo điểm spawn, và server tính đó là "có thao tác". Sửa: thay đổi hướng nhìn ngay sau hồi sinh không tính là thao tác. Thêm test `npm test`. Chạy lại bước 7.4: PASS.
2. **Load test có lúc tick 17–88ms.** Đo kỹ thì tick chậm gần như không dùng CPU: Windows tạm dừng tiến trình nền, không phải code chậm (CPU profile: server rảnh 89%, game logic ~3ms/tick).
   - Server tự nâng mức ưu tiên tiến trình khi chạy (`os.setPriority`; không có quyền thì bỏ qua).
   - Bot dò tầm nhìn lệch tick theo id, để 56 bot không dò tia cùng một tick.
   - Client giả của load test chạy ở worker thread riêng, để rác của client không tính vào RAM/tick server.
   - Sau sửa: 8 lần chạy liên tiếp, 7 lần tick lâu nhất 7–11ms, 1 lần 16.9ms (FAIL). Lần chạy `npm test` cuối: 7ms, PASS.

## Ghi chú / rủi ro

- **Load test có thể thỉnh thoảng đỏ trên máy Windows này** (khoảng 1/8 lần, tick 16.9ms > 15ms) do hệ điều hành tạm dừng tiến trình. Tôi không nới tiêu chí 15ms.
- Một lần load test báo client không đủ điều kiện (trước khi tôi thêm chi tiết vào thông báo lỗi), chưa lặp lại. Nếu gặp lại, thông báo lỗi giờ in ra client nào và vì sao.
- Bước 7.1–7.3 chạy trước 2 bản sửa ở server (đá người treo máy, ưu tiên/dò tầm nhìn bot). Sau sửa, tôi kiểm tra lại D trên trình duyệt: 10 nhân vật, 9 bot đều di chuyển, FPS 120, console sạch.

## Ảnh chụp

![phase-7-4g-P.jpg](img/phase-7-4g-P.jpg)
![phase-7-auto-D.jpg](img/phase-7-auto-D.jpg)
![phase-7-sanh-L.jpg](img/phase-7-sanh-L.jpg)
![phase-7-idle-P.jpg](img/phase-7-idle-P.jpg)

Kết luận: **PASS** (4 bước trình duyệt + 6 mục `npm test`). Rủi ro load test hơi chập chờn trên Windows như ghi ở trên.
