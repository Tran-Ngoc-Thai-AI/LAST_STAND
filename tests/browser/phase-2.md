# Phase 2 — Kịch bản test trình duyệt

Chuẩn bị: `TEST_MODE=1 npm start`. Tab D = PC 1920×1080, tab P = iPhone 14, tab T = iPad. Mở `http://localhost:3000/?name=<Tên>&test=1`.

| # | Thiết bị | Bước | Mong đợi |
|---|---|---|---|
| 2.1 | D | Mở trang | Sảnh hiện "Phòng chung" 🌐, số 👤 khớp `/api/rooms` |
| 2.2 | D, P dọc, P ngang, T | Chụp ảnh sảnh | Có ảnh từng thiết bị, không lỗi console |
| 2.3 | D | Bấm "+ Tạo phòng", tên "Test", chọn Private, mật khẩu `1234`, Tạo | Vào trận, `__game.room.private = true`, URL có `?room=<id>` |
| 2.4 | P | Ở sảnh thấy phòng "Test" có 🔒 | Dòng phòng có 🔒, 👤 1 |
| 2.5 | P | Bấm Vào, nhập `0000` | Hộp thoại báo "Sai mật khẩu", vẫn ở sảnh |
| 2.6 | P | Nhập `1234` | Vào trận; `__game.players` của D và P đều có 2 người |
| 2.7 | D, P | Đặt 2 người đối mặt (teleport), chụp ảnh | Thấy nhân vật kia, tên hiện trên đầu |
| 2.8 | D (tab mới) | Mở `?room=<id>` | Hỏi mật khẩu (Private); nhập đúng → vào thẳng phòng. `?room=public` → vào thẳng |
| 2.9 | P | Ngắt mạng 3 giây rồi bật lại | Tự vào lại đúng phòng cũ (`room.id` giữ nguyên, `connected = true`), D không thấy người "bóng ma" |
| 2.10 | P | Menu ☰ → "Về sảnh" | Về danh sách phòng, 👤 của phòng "Test" giảm 1 |
