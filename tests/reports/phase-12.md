# Báo cáo Phase 12 — Nhân vật 3D có hoạt ảnh, chọn nhân vật + màu áo ở sảnh — 2026-12-09

Công cụ: **Chrome DevTools MCP**. Server `TEST_MODE=1 npm start` trên nhánh `v2`.
- D "PC" 1920×1080.
- P/A/T ở isolatedContext riêng: P 844×390 dpr 3 (dọc: 390×844), A 915×412 dpr 2.625 với CPU chậm 4 lần, T 1180×820 dpr 2 (đều mobile + touch).
- 12.2–12.3 và 12.7 chạy trong phòng tắt bot (`POST /api/rooms`). 12.5 chạy ở Phòng chung (10 nhân vật).

Kịch bản: `tests/browser/phase-12.md`. `npm test` 115/115.

| # | Thiết bị | Kết quả |
|---|---|---|
| 12.1 | D, P dọc, P ngang, T | PASS. Khung xem trước quay và chạy hoạt ảnh đứng; ◀ ▶ đổi mẫu; bấm màu đổi áo; lưu `localStorage`; không tràn khung. Lần 1 FAIL ở P ngang: danh sách phòng bị đẩy xuống dưới màn hình. Sửa CSS (cao ≤ 500 px: khu chọn nằm ngang, khung 64×80). Ảnh `phase-12-sanh-*.jpeg` |
| 12.2 | D + P | PASS. D chọn Nhà khoa học, áo `#5cb85c`; P thấy D đúng mẫu, đúng màu, `modelShown: true` |
| 12.3 | D + P | PASS sau khi sửa. Chạy → hoạt ảnh `run`; ngồi → hạ hông, gập gối (đầu khớp hộp trúng đạn ngồi 1,1 m); chết → nằm xuống. Ảnh `phase-12-dung/chay/ngoi/chet-P.jpeg`, `phase-12-tuthe.jpeg` (tư thế cạnh hộp trúng đạn) |
| 12.4 | D, P, T | PASS. D: 37 m → hình khối, model ẩn. Chất lượng Thấp → hình khối ở mọi khoảng cách. Máy yếu (T, Tự động): model xa nhất 14,6 m, từ 15 đến 30 m là hình khối (40 lần đếm). Ảnh `phase-12-lod-*.jpeg` |
| 12.5 | D, P, A, T | PASS sau khi sửa (xem bên dưới). Phòng chung 10 nhân vật, 0 lỗi console. D 120/120/120 (tối đa 2 model trong tầm nhìn). P 120 ×6 khi đứng cạnh bot (tối đa 2 model). T 120 ×5 (tối đa 2 model). A: xem bảng dưới. Ảnh `phase-12-D/P/A.jpeg` |
| 12.6 | D (Fast 4G) | PASS. Sảnh hiện sau **1609 ms** (≤ 3000). Tổng tải **1,47 MB** (gzip), **6,3 MB** sau giải nén (< 15 MB). Model tải ở nền, xong lúc 3,2 s; `__game.assets` đủ 6/6 |
| 12.7 | D + P | PASS. Dời tạm `soldier.glb` ra ngoài, server trả 404. D (`?char=soldier`): khung xem trước ẩn, tên "Lính". P thấy D là hình khối (`model: false, boxShown: true`), 120 FPS. Console chỉ có lỗi 404 của chính file cố ý xoá và 1 cảnh báo "Không nạp được characters/soldier.glb, dùng hình khối" (giống 9.6). Đã trả file lại (HTTP 200). Ảnh `phase-12-thieu-model-P.jpeg` |

## 12.5 — FPS máy A (CPU chậm 4 lần)

Lần đo đầu: A còn 41–44 FPS khi 4 tab cùng chạy. Lý do: tab nằm sau bị trình duyệt hạ xuống ~1 FPS, và 4 tab dùng chung một card đồ họa. Từ đó mỗi lần đo, tab đo được đưa lên trước và chỉ tab đó chạy trận.

5 vòng sửa mà A vẫn chưa đạt:
1. Mỗi model dùng chung 1 Skeleton; model ngoài khung nhìn thì không vẽ, không chạy hoạt ảnh.
2. Đổi vật liệu sang Lambert, giống map v1.
3. Biên dịch sẵn shader khi vào map.
4. Gộp ~12 lưới mỗi model thành 2 lưới (áo + phần còn lại, màu theo đỉnh).
5. Gỡ model ngoài khung nhìn ra khỏi cây cảnh.

Sau 5 vòng, A đạt 77–107 FPS khi có 2–4 model trong tầm nhìn (cần ≥ 102). Đã DỪNG và báo người dùng.

**Người dùng chọn:** giới hạn model trên máy yếu. Máy cảm ứng / ít nhân, chất lượng Tự động: model chỉ trong **15 m** và tối đa **2 model** gần nhất trong khung nhìn. Chọn "Cao" thì giữ 30 m, không giới hạn số model.

Đo lại sau khi sửa. Dùng cùng một đoạn đo: vào Phòng chung, nhắm bot gần nhất, đếm khung 20 × 1 giây. Chạy xen kẽ với bản **v1.0 chạy cùng lúc** (worktree tag `v1.0`, cổng 3001):

| Lượt | v1.0 (FPS TB) | v2 Phase 12 (FPS TB) |
|---|---|---|
| 1 | 114,3 | 82,8 (ngay sau khi vào, model đang tải và giải nén) |
| 2 | 96,1 | 104,7 |
| 3 | 109,2 | 102,0 |

- Hai lượt sau khi model đã tải xong: v2 trung bình **103,4**, v1.0 trung bình **106,5** (3 lượt). v2 thấp hơn v1.0 khoảng **3–7%**, trong giới hạn 15%.
- So với mốc Phase 9 (120): 102–104,7 ≥ 102. Đạt.
- Nhiễu trên máy đo này rất lớn: chính v1.0 dao động 96–114 giữa các lượt. Card đồ họa thật vẫn chạy đủ tốc độ, chỉ CPU bị làm chậm 4 lần, nên số trên điện thoại thật có thể khác.

## Móc test mới

- `__test.models(on)`: bật / tắt model trong trận, để so FPS tại cùng một chỗ.
- `__game.avatars`: `[{id, model, modelShown, boxShown, anim}]`.
