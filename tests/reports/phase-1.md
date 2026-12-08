# Báo cáo Phase 1 — 2026-12-08

Công cụ: Chromium điều khiển qua Chrome DevTools Protocol (Playwright CDP; cùng giao thức với Chrome DevTools MCP, phiên cloud này không có MCP đó). Giả lập thiết bị theo mục 6.2 (kích thước, cảm ứng, tỉ lệ điểm ảnh; A có CPU chậm 4 lần). Kịch bản: `tests/browser/phase-1.md`.

| # | D | P | A | T |
|---|---|---|---|---|
| 1.1 | PASS z -35.00 → -38.60 | PASS z -35.00 → -38.60 | PASS z -35.00 → -38.60 | PASS z -35.00 → -38.60 |
| 1.2 | PASS z = -38.600 | PASS z = -38.600 | PASS z = -38.600 | PASS z = -38.600 |
| 1.6 | PASS 60 FPS (tỉ lệ điểm ảnh 0.5) | PASS 60 FPS (tỉ lệ điểm ảnh 1) | PASS 60 FPS (tỉ lệ điểm ảnh 1) | PASS 42 FPS (tỉ lệ điểm ảnh 1) |
| 1.7 | PASS 0 lỗi console | PASS 0 lỗi console | PASS 0 lỗi console | PASS 0 lỗi console |
| 1.3 | — | PASS đi 10.63m | PASS đi 10.32m | PASS đi 12.34m |
| 1.4 | — | PASS yaw 3.14 → 2.51 | PASS yaw 3.14 → 2.46 | PASS yaw 3.14 → 2.26 |
| 1.5 | — | PASS ảnh: phase-1-P-doc.jpg | — | — |

FPS trung bình đo được: D 60, P 60, A 60, T 42.

Ghi chú: Chromium cloud không có GPU (vẽ WebGL bằng phần mềm). Trên D, chế độ tự hạ chất lượng giảm tỉ lệ điểm ảnh để giữ FPS; máy có GPU thật sẽ giữ tỉ lệ 1.

## Ảnh chụp

![phase-1-D.jpg](img/phase-1-D.jpg)
![phase-1-P.jpg](img/phase-1-P.jpg)
![phase-1-A.jpg](img/phase-1-A.jpg)
![phase-1-T.jpg](img/phase-1-T.jpg)
![phase-1-P-doc.jpg](img/phase-1-P-doc.jpg)

Kết luận: **PASS toàn bộ** (23 bước).
