# Phase 15 — Báo cáo (deploy v2 lên Azure)

npm test: **123/123** (chạy ở chế độ nguồn High performance, xem PROGRESS; tick lâu nhất 4,71 ms).

| # | Kết quả |
|---|---|
| 15.1 | **PASS** (máy, D). 18/18 file `.glb` tải kèm `?v=<mã>`, header `public, max-age=31536000, immutable`, có gzip. Tải lại trang: 18/18 `.glb` lấy từ cache (transferSize 0), `manifest.json` tải lại (1.391 B, `no-cache`). 0 lỗi console |
