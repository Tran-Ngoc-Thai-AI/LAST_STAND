# PROGRESS — LAST STAND

Kế hoạch: `../project_plan.md`. Phiên mới: đọc file này trước, làm tiếp phase đang dở.

Ghi chú môi trường:
- Node >= 22 (`npm test` dùng glob của `node --test`; Node 20 đã hết hỗ trợ từ 04/2026).
- Test trình duyệt chạy bằng Chromium qua Chrome DevTools Protocol (Playwright CDP), cùng giao thức với Chrome DevTools MCP. Chromium trong máy cloud vẽ WebGL bằng phần mềm (SwiftShader, không có GPU), nên FPS đo được là mức thấp hơn máy thật.

| Phase | Trạng thái | Ngày | npm test | DevTools | FPS |
|---|---|---|---|---|---|
| 0 | ✅ Xong | 2026-12-08 | 5/5 | Chrome DevTools MCP: D/P/T PASS (9 bước) | — |
| 1 | ✅ Xong | 2026-12-08 | 15/15 | D/P/A/T PASS (23 bước) | D 60 (tỉ lệ điểm ảnh 0.5), P 60, A 60, T 42 |
| 2 | ✅ Xong | 2026-12-08 | 36/36 | D/P/T PASS (15 bước) | — (phase này không đo FPS) |
