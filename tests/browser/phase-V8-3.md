# Phase V8-3 — Kịch bản Chrome DevTools MCP (con tin và bom)

Chạy `node tests/browser/siege-server.mjs`, tạo phòng Dinh Thự, mở `/?name=D&test=1&team=sol|civ&room=<id>` rồi chạy `tests/browser/siege-tasks.js`.
Phím E, phím W, nút DÙNG, joystick đều là sự kiện thật; cổng 3001 chỉ dời chỗ để rút ngắn đường đi.

| # | Thiết bị | Phe | Mong đợi |
|---|---|---|---|
| V8-3.1 | D, P, T | Lính | Gợi ý dẫn con tin → đi theo → qua cổng về trại; 1 con tin chưa thắng, đủ 2 thì thắng |
| V8-3.2 | D, P, T | Lính | Gỡ bom: thanh tiến trình, thả ra về 0, đủ 5 giây thì gỡ xong, ván tiếp tục |
| V8-3.3 | D, P, T | Dân | Không dẫn được con tin; đặt bom 3 giây; không đặt lại được; bom nổ thì thắng |
| V8-3.4 | D, P, T | Cả hai | Nút DÙNG chỉ hiện khi dùng được, không nút nào chồng nhau; không có lỗi console |
