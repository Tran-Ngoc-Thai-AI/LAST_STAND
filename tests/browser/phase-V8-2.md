# Phase V8-2 — Kịch bản Chrome DevTools MCP (hai phe, đánh theo ván)

Chạy `node tests/browser/siege-server.mjs` (TEST_MODE, cổng 3000; cổng 3001 để ép trạng thái ván).

| # | Thiết bị | Làm | Mong đợi |
|---|---|---|---|
| V8-2.1 | D | Tạo phòng Dinh Thự → hộp chọn phe → phím 2 → màu đỏ → Vào trận | Lính áo đỏ, súng lục 17 viên, ở trại; đồng đội tên xanh; biểu ngữ nhiệm vụ |
| V8-2.2 | P | Mở link mời khi phe lính đã đủ 5 người thật | Hộp chọn phe hiện, nút LÍNH khóa "5/5 – đầy"; chọn dân vào được |
| V8-2.3 | D, P | `tests/browser/siege-round.js` | Chết → xem đồng đội, đổi người; diệt hết → màn kết quả, tỉ số +1; 6 giây sau ván mới |
| V8-2.4 | P | Vào Phòng chung (`lab`) | Không có hộp chọn phe, không có thanh ván đấu, cầm dao |
