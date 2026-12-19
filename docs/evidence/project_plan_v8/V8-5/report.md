# V8-5 — Cân bằng và tải

## npm test
`npm-test.txt`: 270/271, đỏ duy nhất `phase7-load` (1345–1346 gói < 1500, hẹn giờ Windows).

## Cân bằng: bot đấu bot, 200 ván mỗi cấp, seed 1–200 (`scripts/siege-balance.mjs`)
| Cấp | Dân | Lính | Diệt hết | Con tin | Bom nổ | Hết giờ | Trung bình |
|---|---|---|---|---|---|---|---|
| Dễ | 51% | 49% | 37% | 27% | 23.5% | 12.5% | 90 giây |
| **Thường** (yêu cầu) | **47%** | **53%** | **64.5%** | **12.5%** | **11%** | **12%** | 82 giây |
| Khó | 31.5% | 68.5% | 88% | 6% | 1% | 5% | 60 giây |

Cấp Thường đạt. **Cấp Khó lệch về lính**; plan chỉ đặt mục tiêu cho cấp Thường nên chưa chỉnh.
Bản đầu lệch 27% / 73%. Đã chỉnh **cách chơi của bot** (giữ chỗ lâu hơn và nhìn về hướng địch tới, 2 bot giữ bom, lính ít người hơn thì lui về trại). Không đổi thời gian, số súng, chỗ đặt súng hay thông số súng. Seed 1–200 cũng là seed đã dùng để chọn cách chơi.

## Tải
Tick lâu nhất 9.49 ms (3 client + 7 bot × 8 phòng) và 13.35 ms (cấp Khó, trung bình 2.64 ms), đều < 15 ms. Cả hai map. Đường đi của mọi map dựng trước khi nhận kết nối.

## Gói trạng thái (`packet-size.txt`)
`lab` 4965 B, Dinh Thự 6383 B (+28.6%, riêng phần ván 349 B).

## FPS (`tests/browser/fps.js`, 9 bot)
| Thiết bị | Dinh Thự: sân / trong nhà | `lab`: hai chỗ |
|---|---|---|
| D | 120 / 120 | 94 / 120 |
| P | 120 / 120 | 120 / 120 |
| T | 120 / 119 | 120 / 120 |
| A lúc đầu (4 lần: 2 lần mỗi map sau khi sửa HUD) | 35–36 / 39–50 | 60–61 / 51–57 |
| A sau khi sửa (2 lần) | 49–54 / 56–77 | 54 / 45 |

Nguyên nhân chậm: mọi nhân vật trong khung nhìn đều được vẽ dù khuất sau tường (~1 ms, ~13 lệnh vẽ mỗi người). Sửa: ở Dinh Thự, trừ mức model cao nhất, không vẽ người bị tường che kín (`mayBeSeen`, có test 3000 cặp vị trí). Chỉ ảnh hưởng hình vẽ, luật bắn trúng vẫn ở server. Số đo A dao động nhiều giữa các lần. D/P/T đo trước khi sửa, chưa đo lại.
Kiểm lại trên P (`tests/browser/siege-seen.js`, 60 giây): 143 lần có người trong tầm nhìn thì 0 lần thiếu hình; 233 lần khuất tường thì 134 lần bỏ vẽ. Lần thử đầu đứng trong góc kín nên không so sánh được gì, đã làm lại.
Không có lỗi / cảnh báo console.

## Chưa test
- Điện thoại thật.
