# Báo cáo Phase 2 — 2026-12-08

Công cụ: **Chrome DevTools MCP** (new_page với isolatedContext riêng cho từng "máy", emulate, resize_page, click/fill_form trên snapshot, evaluate_script đọc `window.__game` / gọi `window.__test`, emulate networkConditions Offline, list_console_messages, take_screenshot). Server `TEST_MODE=1 npm start`. Kịch bản: `tests/browser/phase-2.md`.

Thiết bị: D 1920×1080 dpr 1 không cảm ứng (tab tên "PC"); P 844×390 (dọc 390×844) dpr 3 cảm ứng (tab "Phone", ngữ cảnh riêng); T 1180×820 dpr 2 cảm ứng (tab "Tablet", ngữ cảnh riêng).

| # | Thiết bị | Kết quả |
|---|---|---|
| 2.1 | D | PASS sảnh có "Phòng chung" 🌐, 👤 0 khớp `/api/rooms` (humans 0) |
| 2.2 | D, P dọc, P ngang, T | PASS 4 ảnh sảnh, 0 lỗi console |
| 2.3 | D | PASS tạo "Test", Private, mật khẩu 1234 → vào trận, `room.private = true`, URL `?room=116ea531` |
| 2.4 | P | PASS dòng "🔒 Test … 👤 1" |
| 2.5 | P | PASS nhập 0000 → hộp thoại báo "Sai mật khẩu", vẫn ở sảnh |
| 2.6 | P | PASS nhập 1234 → vào trận; `__game.players` ở D và P đều 2 người (PC, Phone) |
| 2.7 | D, P | PASS teleport D (0,0,5) nhìn -Z, P (0,0,-5) nhìn +Z; mỗi bên thấy nhân vật kia, tên "Phone"/"PC" trên đầu |
| 2.8 | D (tab mới) | PASS `?room=116ea531` → hỏi mật khẩu, nhập 1234 → vào thẳng phòng (3 người); `?room=public` → vào thẳng, không hỏi |
| 2.9 | P | PASS ngắt mạng (Offline) rồi bật lại → tự vào lại đúng phòng 116ea531, `connected = true`; D chỉ thấy PC + Phone, không có bóng ma |
| 2.10 | P | PASS ☰ → "Về sảnh" → về danh sách phòng, 👤 phòng Test 2 → 1 |

Không có lỗi console trên D/P/T trong cả phase.

## Lỗi tìm thấy và đã sửa

**Người chơi "bóng ma" khi rời trang bằng điều hướng.** Khi tab đang trong trận chuyển sang URL khác, Chrome giữ trang cũ trong back/forward cache và WebSocket cũ không đóng: server vẫn giữ người chơi đó trong phòng (sảnh đếm thừa 1 người, người khác vẫn thấy nhân vật đứng im) cho tới khi Chrome bỏ trang khỏi cache; bấm Back thì console báo lỗi `WebSocket connection … failed: Page entered Back-Forward Cache`. Sửa ở `public/js/net.js`: `pagehide` → đóng socket ngay; `pageshow` từ cache → kết nối và vào lại phòng. Kiểm tra lại: rời trang → 👤 giảm ngay; Back → vào lại phòng, 0 lỗi console. Bước 2.8 (tab D2 chuyển từ phòng Test sang `?room=public`) cũng cho thấy phòng Test giảm đúng 1 người.

## Ghi chú cách chạy

- Lệnh `click`/`fill` của Chrome DevTools MCP gửi sự kiện chuột/bàn phím. Game cố ý tự chuyển sang chế độ PC khi thấy chuột/bàn phím thật (cho máy lai), nên tab P bị chuyển sang chế độ PC sau khi bấm trong sảnh. Điện thoại thật chạm bằng tay không bị vậy. Vì thế ở P: trước khi chụp ảnh 2.7 gửi 1 lần chạm (`TouchEvent`) để về chế độ cảm ứng; bước 2.10 bấm ☰ và "Về sảnh" bằng chạm (touchstart/touchend rồi click, giống trình duyệt điện thoại).
- 2.9: do độ trễ giữa các lệnh MCP, thời gian Offline thực tế khoảng 9 giây (dài hơn 3 giây trong kịch bản); client vào lại sau khi có mạng (sự kiện `online`).

## Ảnh chụp

![phase-2-lobby-D.jpg](img/phase-2-lobby-D.jpg)
![phase-2-lobby-P-doc.jpg](img/phase-2-lobby-P-doc.jpg)
![phase-2-lobby-P-ngang.jpg](img/phase-2-lobby-P-ngang.jpg)
![phase-2-lobby-T.jpg](img/phase-2-lobby-T.jpg)
![phase-2-tao-phong-D.jpg](img/phase-2-tao-phong-D.jpg)
![phase-2-sai-mat-khau-P.jpg](img/phase-2-sai-mat-khau-P.jpg)
![phase-2-thay-nhau-D.jpg](img/phase-2-thay-nhau-D.jpg)
![phase-2-thay-nhau-P.jpg](img/phase-2-thay-nhau-P.jpg)
![phase-2-ve-sanh-P.jpg](img/phase-2-ve-sanh-P.jpg)

Kết luận: **PASS toàn bộ** (15 bước).
