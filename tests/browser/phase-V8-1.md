# Phase V8-1 — Kịch bản Chrome DevTools MCP (map Dinh Thự)

`TEST_MODE=1 node server/index.js`; `POST /api/rooms` `{"name":"Dinh","mapId":"manor","bots":false}`; mở `/?name=D&test=1&room=<id>`.
Thiết bị: D (1280×800), P (844×390 cảm ứng), T (1024×768 cảm ứng), A (915×412 cảm ứng, CPU ×4).

| # | Thiết bị | Làm | Mong đợi |
|---|---|---|---|
| V8-1.1 | D | Chạy `tests/browser/manor-routes.js` (phím W thật) | 14 lối PASS: 9 lối vào nhà, 5 lối vào trại |
| V8-1.2 | D | Ảnh mặt trước nhà, sân, hầm, mái, trại, trong nhà | Hai khu rõ rệt, đèn / ống trang trí không chắn lối |
| V8-1.3 | P, T, A | Chạy `tests/browser/manor-touch.js` (joystick, nút NGỒI) | Cửa chính, lỗ chui (đứng bị chặn, ngồi qua), cổng chính PASS |
| V8-1.4 | D/P/T/A | FPS ở sân và trong nhà; A so với `lab` cùng phiên | A không thấp hơn `lab` quá 10% |
| V8-1.5 | D | Mở hộp Tạo phòng | Có 2 map, ảnh đại diện hiện |
