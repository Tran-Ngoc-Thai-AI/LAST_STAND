# Phase 16 — Báo cáo (chuẩn bị v3)

Nhánh `v3` tách từ `main` (= tag `v2.0` + báo cáo Phase 15). Codebase memory MCP đã index (1.019 node, 3.338 cạnh).

| # | Thiết bị | Kết quả |
|---|---|---|
| 16.1 | D, P, A, T | **PASS — mốc v3.** Phòng chung 10 nhân vật, nhắm + bắn 15 giây: **D 61** (lúc đo cửa sổ Chrome nằm trên màn 60 Hz), **P 120, A 62 (CPU ×4), T 120**. Tải tới sảnh: **484 KB**, sảnh hiện sau 191 ms (local). Model `.glb` lấy từ cache 1 năm (18/18) nên tổng lần này 512 KB; lần đầu không cache ~1,7 MB (đo ở Phase 14) |
| 16.2 | D | **PASS.** `?debug=1`: "WebGL 2 · GPU ANGLE (AMD Radeon 780M…) · texture tối đa 16384 · chất lượng auto → model high · 62 FPS · RAM 33 MB · model: 18 đã tải · 0 đang tải · 0 lỗi". Ảnh `img/phase-16-D-debug.jpeg` |
| 16.2 | P | **PASS.** "touch · 844x390 ×3 · chất lượng auto → model medium, xa 55 m · 64 FPS · model: 18 đã tải · 0 lỗi". Ảnh `img/phase-16-P-debug.jpeg` |
| 16.3 | D, P | **PASS.** `logs/client-2026-12-10.jsonl` có `models_done` + `diag` của D (desktop) và P (touch); không có tên người chơi ("Test"), không có `password`, không có `name=` |
| 16.4 | D | **PASS.** Ném lỗi `thu-loi` → màn hình chẩn đoán hiện "lỗi JS gần nhất: Uncaught Error: thu-loi …", log có dòng `kind: "error"` |
| 16.5 | D | **PASS.** Không có `?debug=1`: không có màn hình chẩn đoán, `__game.debug = null`, 0 lần gọi `/api/client-log` |

Kiểm kê model 3D: `docs/v3_asset_audit.md` (crowbar + áo giáp không có model → xóa ở Phase 19; hộp máu có model CC0 "First Aid Kit" → giữ; 6 súng mới CC0 đã chọn).

Link máy thật (mở khi tiện, không cần chờ): `http://172.31.5.45:3000/?debug=1&name=Test`
