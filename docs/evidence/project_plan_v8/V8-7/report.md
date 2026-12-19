# V8-7 — Deploy v8.0 lên Azure (2026-12-19)

- Người dùng trả lời "v8 hoàn tất" rồi "Đồng ý deploy".
- Gộp `v8` vào `main` (`c6fdb92`), tag `v8.0`; push tag trước, `main` sau.
- GitHub Actions: https://github.com/Tran-Ngoc-Thai-AI/LAST_STAND/actions/runs/50459751266 — xanh mọi bước, `npm test` 244 giây (gồm cả `phase7-load`, test đỏ trên máy Windows), deploy 42 giây.
- `/health`: `ok`, `X-App-Version: v8.0`.

## Chrome DevTools MCP trên https://last-stand-7k3q.azurewebsites.net (`tests/browser/azure-v8.js`)
| Bước | D | P |
|---|---|---|
| Tạo phòng Dinh Thự, chọn phe Lính + màu, vào ván 5 đấu 5, súng lục trên tay | PASS | PASS |
| Phòng chung: map cũ, không có hộp chọn phe, không có HUD ván | PASS | chưa thử |
| Console không có lỗi / cảnh báo | PASS | PASS |

## Chưa test
- Trên Azure chưa chơi hết một ván, chưa thử con tin / bom, chưa đo CPU khi đông người.
- T, A và điện thoại thật trên link Azure.
