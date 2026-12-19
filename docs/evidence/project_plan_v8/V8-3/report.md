# V8-3 — Con tin và bom

Lệnh: `npm test` (kết quả gốc: `npm-test.txt`), kịch bản `tests/browser/phase-V8-3.md`.

## npm test
261/262. 14 test mới xanh. Đỏ duy nhất `phase7-load` (1357 gói < 1500, hẹn giờ Windows như v7); tick lâu nhất 11.78 ms. Tải cấp Khó: trung bình 3.49 ms, lâu nhất 12.46 ms.

## Chrome DevTools MCP
| Bước | D | P | T |
|---|---|---|---|
| Lính dẫn 2 con tin về → thắng | PASS | PASS | PASS |
| Lính gỡ bom (thả ra về 0, đủ 5 giây) | PASS | PASS | PASS |
| Dân đặt bom 3 giây, bom nổ → thắng | PASS | PASS | PASS |
| Nút không chồng nhau | PASS | PASS | PASS |

Lần đầu trên D bước "con tin về trại" FAIL do script đặt người dẫn trước hàng rào kín; sửa script để đi qua cổng chính thật, chạy lại PASS.
Console: không có lỗi / cảnh báo. Đường đi đầy đủ từ phòng con tin về trại được kiểm tra trong test đơn vị (chỉ bằng input, không dời chỗ).

## Chưa test
- Nghe bằng tai tiếng bíp và tiếng nổ. Nhãn trùng của con tin được bỏ sau khi chụp `P-con-tin.jpeg`.
