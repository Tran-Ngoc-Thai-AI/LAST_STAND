# v8.2 — Dinh Thự chỉ còn bắn nhau (2026-12-19)

Người dùng yêu cầu bỏ con tin và đặt bom. Đã xóa hẳn khỏi server, giao diện, map, âm thanh, test (`shared/objectives.js`, `v8-3-objectives.test.js`, `siege-tasks.js`, `phase-V8-3.md`). Phím E / nút NHẶT chỉ còn nhặt súng.
Luật còn lại: diệt hết phe kia là thắng; hết 4 phút thì dân thắng (giữ quyết định ở 2A).

## Bot
- Dân chia hai nhóm giữ hai phòng, đổi cặp phòng theo ván. Lính vào bằng nhiều lối rồi lùng từng phòng. Ai thấy địch thì đồng đội kéo tới (dân 42 m, lính 16 m).
- Sửa lỗi: bot thấy địch khi đang leo cầu thang thì né ngang rồi rơi xuống, kẹt ở chân cầu thang tới hết ván. Nay vừa bắn vừa leo tiếp.

## npm test (`npm-test.txt`)
255/256, đỏ duy nhất `phase7-load` (~1351 gói < 1500, hẹn giờ Windows, đã biết). Ít hơn v8.1 15 test vì bỏ test con tin / bom, thêm test lùng phòng, kéo quân, diệt hết đúng lúc hết giờ.
Test cân bằng: bỏ điều kiện "mỗi kiểu thắng ≥ 5%" (không còn các kiểu đó), thay bằng "≥ 90% ván xong bằng diệt hết".

Tick lâu nhất ở test tải `v5-3-load-hard` (giới hạn 15 ms), đo riêng: v8.2 12.72 / 10.31 / 13.42 (lượt đầy đủ 14.17); v8.1 10.48 / 15.12 (trượt một lần). Trung bình ~2.9 ms ở cả hai bản: dao động của máy, không phải do v8.2.

## Cân bằng (bot đấu bot, 200 ván mỗi dòng)
| Cấp | Seed | Dân | Lính | Diệt hết | Hết giờ | Giây / ván |
|---|---|---|---|---|---|---|
| Thường | 1–200 | 46% | 54% | 200 | 0 | 41 |
| Thường | 7001–7200 (không dùng để chọn) | 50% | 50% | 197 | 3 | 43 |
| Dễ | 7001–7200 | 55.5% | 44.5% | 200 | 0 | 42 |
| Khó | 7001–7200 | 49.5% | 50.5% | 199 | 1 | 40 |

## Chrome DevTools MCP (`tests/browser/siege-round.js`)
D (lính) và P (dân): không còn con tin / bom trong trạng thái và trên màn hình, cầm dao chạm súng thì nhặt, chết xem đồng đội, hết ván, ván mới: PASS. Không có lỗi / cảnh báo console. Ảnh: `D-trai-linh.jpeg` (chỗ đặt bom cũ, đã trống), `P-van-moi.jpeg`.

## Chưa test
T, A, điện thoại thật; không đo lại FPS (phần vẽ chỉ bớt đi).

## Deploy lên Azure (2026-12-19)
- Người dùng trả lời "Đồng ý deploy". Gộp vào `main` (`21f3b89`), tag `v8.2`.
- GitHub Actions: https://github.com/Tran-Ngoc-Thai-AI/LAST_STAND/actions/runs/50503197268 — xanh mọi bước (`npm test` 222 giây, gồm hai test tải).
- `/health` trả `X-App-Version: v8.2`.
- DevTools trên link Azure (`tests/browser/azure-v8.js`): D và P tạo phòng Dinh Thự, chọn phe, vào ván 5 đấu 5, cầm dao: PASS. D: màn hình không nhắc con tin / bom; sau 1 phút hai phe từ 5 còn 1 mỗi bên. Phòng chung (P) vẫn luật cũ: PASS. Không có lỗi / cảnh báo console. Ảnh: `P-azure.jpeg`.
- Chưa thấy trên Azure: lúc hết ván và sang ván mới. Nhân vật thử đứng yên nên bị đưa về sảnh sau 60 giây (luật treo máy). Đã thử ở máy, cùng code.
