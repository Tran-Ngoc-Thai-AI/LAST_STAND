# Phase 26 — Nghiệm thu v4 (chạy ở máy, chưa deploy)

## Test tự động
`npm test`: **167/167 xanh** (v1 + v2 + v3 + v4, Phase 25, chế độ nguồn Balanced).

## So với mốc cuối v3
Đo bằng Chrome DevTools MCP ở phòng chung 10 nhân vật, không bắn, chất lượng Tự động.

| Chỉ số | Mốc cuối v3 | v4 |
|---|---|---|
| FPS D | 120 | 120 |
| FPS P | 120 | 120 |
| FPS A (CPU ×4) | 62,8 | 49,2 · 48,5 (v3.0 đo cùng phiên, cùng cách: 33,4 · 69,9) |
| FPS T | 120 | 120 |
| FPS TP / TA (mới) | — | 120 / 120 |
| Tablet thật Samsung (Mali-G57) | — | 61 (màn 60 Hz), 31/31 model, 0 hình khối |
| Tải tới sảnh | 488 KB | 491 KB (+3 KB: `version.js`, chữ phiên bản, ETag), 198 ms (local) |

A dao động rất mạnh theo chỗ hồi sinh và những gì trong khung nhìn. Đo xen kẽ v3.0 (cổng 3001) và v4 (cổng 3000) cùng phiên: hai bản cùng khoảng, v4 không chậm hơn. Mốc 62,8 của v3 đo ở chế độ nguồn High performance; lần này đo ở Balanced.

## logs/client-*.jsonl (v4, trước khi nghiệm thu tay)
110 dòng: 44 diag, 20 models_done, 46 model_error.
- Cả 46 lỗi "Failed to fetch" rơi vào 2 lúc trang bị điều hướng hoặc tải lại khi model đang tải: đổi D → P (15:54:31) và tải lại bỏ cache để đo dung lượng (16:15:05). Trang cũ hủy yêu cầu tải nên gửi lỗi; trang mới ngay sau đó tải đủ 31/31. Đây là lỗi do bước test tạo ra (giống ghi chú v3 Phase 21), không phải lỗi thật.
- Tablet thật (Samsung, Chrome 158, Android): 8 dòng, 0 lỗi, xem `phase-23.md`.

## Nghiệm thu tay
Link: `http://192.168.1.2:3000/?debug=1` (cùng Wi-Fi). Kết quả: **người dùng xác nhận "v4 hoàn tất"** (2026-12-11).
