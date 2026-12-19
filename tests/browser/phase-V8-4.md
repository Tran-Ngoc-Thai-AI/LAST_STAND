# Phase V8-4 — Kịch bản Chrome DevTools MCP (bot làm nhiệm vụ)

`TEST_MODE=1 node server/index.js`. Phòng 1: hai tab D, một phe lính một phe dân, cùng phòng (một ván tính cho cả hai phe). Phòng 2: tab P phe dân.
Mỗi tab chạy `tests/browser/siege-play.js`, đọc `window.__rounds`.

| # | Thiết bị | Mong đợi |
|---|---|---|
| V8-4.1 | D lính + D dân | Ít nhất 3 ván mỗi phe tự kết thúc, ghi được lý do thắng, ván mới tự mở |
| V8-4.2 | P | Ít nhất 1 ván tự kết thúc |
| V8-4.3 | Cả ba | Không có lỗi console |
