# Phase 21 — Nghiệm thu v3 (chạy ở máy, chưa deploy)

## Test tự động
`npm test`: **154/154 xanh** (v1 + v2 + v3, chạy ở chế độ High performance, Phase 20).

## So với mốc Phase 16
| Chỉ số | Phase 16 | Sau v3 |
|---|---|---|
| FPS D (10 nhân vật, bắn) | 61 | 120 (Phase 17–20) |
| FPS P | 120 | 120 |
| FPS A (CPU ×4) | 62 | 62,8 |
| FPS T | 120 | 120 |
| Tải tới sảnh | 484 KB · 191 ms | 488 KB · 216 ms |
| Số model 3D | 18 | 31 (1,44 MB, tải sau sảnh, có cache) |
| `public/assets` | — | 5,2 MB |

## logs/client-*.jsonl (trước khi nghiệm thu tay)
54 dòng: 32 diag, 11 models_done, 2 error, 9 model_error. Cả 11 lỗi do chính các bước test tạo ra: lỗi "thu-loi" cố ý (16.4), chặn WebGL 2 (17), "Failed to fetch" khi khởi động lại server lúc trang đang tải. Không có lỗi thật.

## Nghiệm thu tay
Link: `http://192.168.1.2:3000/?debug=1` (cùng Wi-Fi). Kết quả: _chờ người dùng_.
