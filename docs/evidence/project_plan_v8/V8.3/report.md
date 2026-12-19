# v8.3 — Dinh Thự không giới hạn giờ (2026-12-19)

Người dùng yêu cầu bỏ thời gian: ván chỉ kết thúc khi một phe bị diệt hết. Đồng hồ trên màn hình thay bằng số ván. Bỏ luật "hết giờ dân thắng" ở 2A.

## Bot (cần vì không còn đồng hồ kết thúc ván)
- Ván quá 60 giây: bot hai phe thôi giữ phòng, đi lùng cả map.
- Sửa lỗi có sẵn: bot cầm dao chạy vòng quanh địch, hoặc chạy xuyên vào giữa địch, mãi không chém trúng. Trước đây đồng hồ 4 phút che lỗi này; khi bỏ giờ, ván seed 9082 cấp Dễ kéo dài quá 20 phút. Sửa chung cho mọi map nên bot cầm dao ở Khu Thí Nghiệm cũng đổi.

## npm test (`npm-test.txt`)
255/256, đỏ duy nhất `phase7-load` (~1357 gói < 1500, hẹn giờ Windows, đã biết). Tick lâu nhất 10.08 ms.
Test đổi theo luật mới: bỏ 2 test hết giờ, thay bằng "10 phút không ai chết thì vẫn đánh tiếp"; test cân bằng đòi đủ 200/200 ván có kết quả. Thêm test: người đứng yên ở 4 góc map, mái, hầm đều bị một bot duy nhất tìm ra (mỗi phe).

## Cân bằng (bot đấu bot, 200 ván mỗi dòng; mọi ván đều kết thúc)
| Cấp | Seed | Dân | Lính | TB giây | Lâu nhất |
|---|---|---|---|---|---|
| Thường | 1–200 | 50.5% | 49.5% | 42 | 121 |
| Thường | 9001–9200 | 45% | 55% | 43 | 187 |
| Dễ | 9001–9200 | 53% | 47% | 41 | 104 |
| Dễ | 20001–20200 | 62% | 38% | 42 | 148 |
| Khó | 9001–9200 | 52% | 48% | 42 | 139 |
| Khó | 20001–20200 | 47% | 53% | 37 | 118 |

Cấp Dễ nghiêng về dân (gộp 57.5%).

## Chrome DevTools MCP (`tests/browser/siege-round.js`)
D (lính) và P (dân): hiện số ván và không có đồng hồ, chết xem đồng đội, hết ván, ván mới: PASS. Không có lỗi / cảnh báo console. Ảnh: `D-van-moi.jpeg`, `P-van-moi.jpeg`.

## Chưa test
T, A, điện thoại thật; không đo lại FPS. Người chơi trốn và di chuyển liên tục (test chỉ có người đứng yên).

## Deploy lên Azure (2026-12-19)
- Người dùng trả lời "Đồng ý deploy". Gộp vào `main` (`c3df031`), tag `v8.3`.
- GitHub Actions: https://github.com/Tran-Ngoc-Thai-AI/LAST_STAND/actions/runs/50505529488 — xanh mọi bước (`npm test` 215 giây, gồm hai test tải).
- `/health` trả `X-App-Version: v8.3`.
- DevTools trên link Azure (`tests/browser/azure-v8.js`): D và P tạo phòng Dinh Thự, chọn phe, vào ván 5 đấu 5, hiện "Ván 1", cầm dao: PASS. D xem trọn một ván: khoảng 45 giây thì lính diệt hết dân, tỉ số 0–1, sang Ván 2 đủ 5 đấu 5, 100 máu, cầm dao: PASS. Phòng chung (P) vẫn luật cũ: PASS. Không có lỗi / cảnh báo console. Ảnh: `D-azure-van-2.jpeg`.
