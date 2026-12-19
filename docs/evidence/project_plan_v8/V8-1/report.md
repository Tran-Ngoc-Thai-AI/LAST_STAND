# V8-1 — Map Dinh Thự

Lệnh: `npm test` (kết quả gốc: `npm-test.txt`), kịch bản `tests/browser/phase-V8-1.md`.

## npm test
- Lần đầy đủ: 229/231. Hai test đỏ:
  - `phase2-online` "GET /api/maps": test cũ khóa đúng 1 map → đã sửa code mới (không sửa test), chạy lại file đó: xanh.
  - `phase7-load`: client nhận ~1348 gói < 1500 (hẹn giờ Windows, đỏ y vậy ở bản v7, xem `../V8-0/baseline-npm-test.txt`). Tick lâu nhất 8.35 ms.
- Tải cấp Khó: tick trung bình 3.36 ms, lâu nhất 8.07 ms (v7: 3.44 / 13.56 ms), đã có 4 phòng Dinh Thự.

## Chrome DevTools MCP
| Bước | D | P | T | A |
|---|---|---|---|---|
| 14 lối đi (manor-routes.js) | 14/14 PASS | – | – | – |
| Cửa chính, lỗ chui, cổng chính bằng cảm ứng | – | 4/4 PASS | 4/4 PASS | 4/4 PASS |
| FPS sân / trong nhà | 120 | 120 / 120 | 120 / 120 | 65–81 / 82–103 |
| FPS `lab` cùng phiên | – | – | – | 67–73 / 70–79 / 79–90 |

Console: không có lỗi / cảnh báo. Hai lần chạy đầu của script bị FAIL do lỗi trong script (hẹn giờ `__test.move`, điều kiện đo sau khi nhả joystick), không phải lỗi game; script đã sửa.

## Chưa test
- Máy điện thoại thật (để V8-6).
