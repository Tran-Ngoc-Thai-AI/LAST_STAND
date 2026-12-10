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
Link: `http://192.168.1.2:3000/?debug=1` (cùng Wi-Fi). Kết quả: người dùng xác nhận **"v3 hoàn tất"** sau vòng sửa 1.

## Lỗi sửa trong nghiệm thu (vòng 1)
**Yêu cầu:** đang ngồi mà bấm NHẢY → tự đứng dậy rồi nhảy luôn nếu phía trên không có trần thấp; có trần thì không nhảy.
**Nguyên nhân gốc:** (1) `shared/physics.js` chặn nhảy bằng `!body.crouch` (luật v2 "ngồi thì không nhảy"); (2) NGỒI chế độ bật-tắt vẫn gửi `crouch: true` sau khi nhảy, nên dù có cho nhảy thì tick sau lại ngồi xuống giữa không.
**Sửa:** nhảy khi đang ngồi → nếu đứng thẳng không đụng trần (`collides` với chiều cao đứng) thì đứng dậy ngay (cao 1,8 m) và nhảy; client chế độ bật-tắt tự tắt NGỒI khi cú nhảy đó xảy ra. Chế độ Giữ (PC giữ Ctrl/C): vẫn giữ phím thì lúc đang bay sẽ ngồi lại (nhảy co chân), thả ra là đứng.

| # | Thiết bị | Kết quả |
|---|---|---|
| 21.1 | D, P | **PASS.** Ngồi → NHẢY: cao 1,21 m, sau đó đứng, NGỒI tắt |
| 21.2 | D, P | **PASS.** Lên thùng nhỏ y = 1,2 (ảnh `img/phase-21-D-crouchjump.jpeg`, `img/phase-21-P-crouchjump.jpeg`) |
| 21.3 | D, P | **PASS.** Dưới trần 1,3 m: y = 0, vẫn ngồi |

`npm test`: 155/155. (Lần chạy đầu trượt load test 60 giây vì trang game 10 nhân vật vẫn chạy trong Chrome làm client giả thiếu CPU — 1.355 trạng thái < 1.500, server vẫn đủ tick, tick lâu nhất 5,9 ms; đóng trang, chạy lại xanh.)
