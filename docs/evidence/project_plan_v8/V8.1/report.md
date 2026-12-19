# v8.1 — Chỉnh luật Dinh Thự theo yêu cầu người dùng (2026-12-19)

1. Cứu 1 trong 2 con tin về trại là lính thắng (trước: cả 2).
2. Gỡ bom xong thì quả bom biến mất (trước: vẫn nằm đó).
3. Đầu ván cầm dao, phải đi nhặt súng (trước: súng lục 17 viên).

## npm test (`npm-test.txt`)
270/271, đỏ duy nhất `phase7-load` (1357 gói < 1500, hẹn giờ Windows; xanh trên GitHub Actions ở v8.0). Tick lâu nhất 8.85 ms.
Test v8 khẳng định luật cũ (cả 2 con tin, súng lục đầu ván) được đổi theo luật mới; test của các bản trước không đổi.

## Chrome DevTools MCP (`tests/browser/siege-tasks.js`, phe lính)
D và P: mọi bước PASS (cầm dao, dẫn 1 con tin về → thắng, gỡ bom 5 giây, ván tiếp tục, nút không chồng nhau). Không có lỗi / cảnh báo console.
Ảnh: `D-con-bom.jpeg` (đã đặt), `D-da-go.jpeg` (đã gỡ, bom mất).

## Cân bằng (bot đấu bot, 200 ván mỗi dòng)
Luật mới làm lính thắng 62.5% ở cấp Thường. Chỉnh cách chơi bot dân: báo động cho nhau khi thấy địch (42 m), chặn đường khi con tin bị dẫn đi, 2 bot giữ sát bom. Không đổi súng, thời gian, map.

| Cấp | Seed | Dân | Lính | Diệt hết | Con tin | Bom | Hết giờ |
|---|---|---|---|---|---|---|---|
| Thường | 1–200 | 51% | 49% | 57% | 25.5% | 5.5% | 12% |
| Thường | 5001–5200 (không dùng để chọn) | 47.5% | 52.5% | 52.5% | 28% | 6.5% | 13% |
| Dễ | 1–200 | 51.5% | 48.5% | 27.5% | 42% | 20.5% | 10% |
| Khó | 1–200 | 40.5% | 59.5% | 68% | 22.5% | 2% | 7.5% |

Một cách chơi thử trước đó đạt 41% ở seed 1–200 nhưng chỉ 35% ở seed mới, nên đã bỏ.

## Chưa test
- T, A, điện thoại thật; FPS không đo lại (phần vẽ chỉ đổi điều kiện hiện quả bom).

## Deploy lên Azure (2026-12-19)
- Người dùng trả lời "Đồng ý deploy". Gộp vào `main` (`95437dd`), tag `v8.1`.
- GitHub Actions: https://github.com/Tran-Ngoc-Thai-AI/LAST_STAND/actions/runs/50499481629 — xanh mọi bước (`npm test` 244 giây, gồm `phase7-load`).
- `/health` trả `X-App-Version: v8.1`.
- DevTools trên link Azure (`tests/browser/azure-v8.js`): D và P tạo phòng Dinh Thự, chọn phe, vào ván 5 đấu 5, cầm dao: PASS. Phòng chung (D) vẫn luật cũ: PASS. Không có lỗi / cảnh báo console. Ảnh: `P-azure.jpeg`.
- Chưa thử trên Azure: cứu con tin, gỡ bom (đã thử ở máy, cùng code).
