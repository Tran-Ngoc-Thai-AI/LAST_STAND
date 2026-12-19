# V8-2 — Hai phe và đánh theo ván

Lệnh: `npm test` (kết quả gốc: `npm-test.txt`), kịch bản `tests/browser/phase-V8-2.md`.

## npm test
247/248. Test mới: 14 đơn vị + 3 tích hợp, xanh hết. Đỏ duy nhất `phase7-load` (client nhận 1355 gói < 1500, hẹn giờ Windows, đỏ y vậy ở v7); tick lâu nhất 11.42 ms. Tải cấp Khó: trung bình 3.44 ms, lâu nhất 10.12 ms.

## Chrome DevTools MCP
| Bước | D | P |
|---|---|---|
| Chọn phe (phím 1 / 2; chạm), màu, vào trận | PASS | PASS |
| Phe đầy bị khóa, link mời hiện hộp chọn phe | – | PASS |
| Chết → xem đồng đội, đổi người | PASS (sau khi sửa) | PASS |
| Hết ván → kết quả, tỉ số → ván mới sau 6 giây | PASS | PASS |
| `lab` không có hộp chọn phe, không có thanh ván | – | PASS |

Lần đầu bước "đổi người" trên D bị FAIL: hàm thử `__test.fire` không đi qua đường của chuột. Đã cho chế độ xem dùng chung một cờ bắn; chạy lại PASS.
Console: không có lỗi / cảnh báo.

## Chưa test
- Bấm chuột thật khi đã khóa con trỏ (DevTools không khóa con trỏ được); T và A để ở V8-3 và V8-5.
