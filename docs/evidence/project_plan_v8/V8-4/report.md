# V8-4 — Bot làm nhiệm vụ

## npm test
`npm-test.txt`: 270/271, đỏ duy nhất `phase7-load` (1345–1346 gói < 1500, hẹn giờ Windows). Đây là **một lần chạy chung cho V8-4 và V8-5** (chạy trên code của cả hai phase). 6 test mới của V8-4 xanh, gồm 9 bot × 3 phút × 3 cấp không kẹt.
Lần đầu test "không kẹt" đỏ: bot dân đứng giữa cầu thang, đổi ý liên tục giữa đồ ở hai tầng. Sửa: giữ đích cũ cho tới khi nhặt được.

## Chrome DevTools MCP (`tests/browser/phase-V8-4.md`)
Người chơi do script `siege-play.js` điều khiển, không phải người thật.
| Thiết bị | Ván | Thắng | Lý do |
|---|---|---|---|
| D lính + D dân (cùng phòng, mỗi ván tính cho cả hai phe) | 1 | Lính | diệt hết |
| | 2 | Lính | diệt hết |
| | 3 | Dân | diệt hết |
| P dân | 1 | Dân | hết giờ |

Không có lỗi / cảnh báo console.

## Chưa test
- Trong trình duyệt chưa gặp ván thắng bằng con tin hoặc bom do bot làm; hai kiểu này có trong test đơn vị và 200 ván mô phỏng.
- Chưa có người thật chơi.
