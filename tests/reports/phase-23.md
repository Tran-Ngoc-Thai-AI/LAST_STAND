# Phase 23 — Báo cáo (mã phiên bản, tự tải lại, chẩn đoán tablet)

## Test tự động
`npm test`: **160/160 xanh** (155 cũ + 5 mới trong `tests/integration/phase23-version.test.js`), chế độ nguồn Balanced.

Lần chạy đầu 159/160: `phase7-load` trượt (client nhận ~1481–1500 gói trạng thái, cần > 1500). **Nguyên nhân gốc:** server gửi 1 gói trạng thái mỗi lần `setInterval` chạy, dù lần đó chạy bù nhiều tick. Vì vậy số gói client nhận theo độ phân giải đồng hồ hẹn giờ của Windows: ~23,6 gói/giây, trong khi server vẫn đủ 30 tick/giây. Độ phân giải này đổi theo chế độ nguồn và theo ứng dụng khác như Chrome. Đây là lỗi đã ghi ở Phase 7 và 14, không do v4: so 4 lần chạy xen kẽ, số tick server v3 = 1803–1804, v4 = 1802; tick lâu nhất v3 9,3–11,9 ms, v4 9,5–11,2 ms. Vòng tick không bị sửa. Chạy lại toàn bộ: xanh.

## Chrome DevTools MCP
Server `TEST_MODE=1 APP_VERSION=A|B|C node server/index.js`.

| # | Thiết bị | Kết quả |
|---|---|---|
| 23.1 | D | **PASS.** Sảnh hiện `A` (1905,1061 — trong vùng nhìn 1920×1080). Chẩn đoán: `phiên bản A`, `fire không có` |
| 23.1 | P | **PASS.** `A` trong vùng nhìn 844×390, coarse, BẮN không có |
| 23.1 | T | **PASS.** `A` trong vùng nhìn 1180×820, coarse, BẮN không có |
| 23.1 | TP, TA | **PASS.** Chạy sau bước 23.3 nên server là bản `C`: sảnh hiện `C`, đúng bản server, trong vùng nhìn 820×1180 / 1280×800 |
| 23.2 | T | **PASS.** Trong trận bản `A` → đổi server sang `B` → trang kết nối lại, nhận `init.version = B` và tự tải lại (`navigation.type = reload`). Sau đó ghi `B`, vào lại phòng (link giữ `?room=`), có `ls-reload-at`. Ảnh `phase-23-T-reload-B.jpeg` |
| 23.3 | T | **PASS.** Có mốc tải lại < 30 giây + đổi server sang `C` → kết nối lại, **không** tải lại (chống vòng lặp). Xóa mốc + phát `pageshow` (`persisted`) → tải lại 1 lần, chạy bản `C` |
| 23.4 | T | **PASS.** Không có nút BẮN. NGỒI (1088,728)–(1164,804) ở góc dưới phải, không đè NHẢY. 31/31 model, 10 nhân vật, 0 hình khối, chất lượng auto → model medium. FPS 120 |
| 23.4 | TP | **PASS.** NGỒI (728,1088)–(804,1164), không BẮN, 31/31, 0 hình khối, FPS 120 |
| 23.4 | TA | **PASS.** NGỒI (1188,708)–(1264,784), không BẮN, 31/31, 0 hình khối, FPS 120 |

FPS so với mốc cuối v3 (D 120 · P 120 · A 62,8 · T 120): T / TP / TA 120 — giữ nguyên. Phase này không đo D / P / A trong trận (kịch bản không yêu cầu).

Ảnh: `phase-23-D.jpeg`, `phase-23-P.jpeg`, `phase-23-T-reload-B.jpeg`, `phase-23-T.jpeg`, `phase-23-TP.jpeg`, `phase-23-TA.jpeg`.

## Log máy thật
Mỗi dòng `logs/client-*.jsonl` có thêm `serverVersion` (server ghi) và trong `env`:
- `version` (bản của trang);
- `vv` (visualViewport);
- `coarse` / `fine`, `touchPoints`;
- `buttons` (vị trí từng nút; `btn-fire` = "không có" nếu không có nút BẮN).

Không có tên người chơi trong log.

## Chẩn đoán trên tablet thật
Nguyên nhân gốc lỗi #1–#3 (người dùng thử tablet thật Samsung, Chrome, 2026-12-11): **H1 — tab Chrome trên tablet giữ bản cũ** (tải từ trước khi deploy v3, không tải lại). Mở link máy dev (sảnh ghi `dev`, bản hiện tại): không còn nút BẮN, NGỒI đúng chỗ, thấy model 3D. Ba triệu chứng đúng là lỗi của v2 (đã sửa ở v3 Phase 17–18), code v3/v4 không gây lỗi.
- Loại trừ: H2 (tablet chạy WebGL 2 — thấy 3D); H3 / H4 không xuất hiện trên tablet này (nút đúng chỗ).
- Lần mở đầu không có `?debug=1` nên chưa có log; kết luận ban đầu dựa trên quan sát của người dùng và việc server thấy thiết bị 192.168.1.11 vào phòng chung.
- **Log thật từ tablet** (người dùng mở lại link có `?debug=1`, 16:06–16:10 UTC, 8 dòng):
  - Máy: Samsung, Chrome 158 (UA rút gọn `Android 10; K`), màn 1007×601 ×1,33, 8 nhân.
  - Đồ họa: GPU **ANGLE Mali-G57 MC2, WebGL 2**, texture tối đa 8192.
  - Nhận dạng: coarse = true, 5 điểm chạm, `device = touch`.
  - Nút: **không có nút BẮN**. NGỒI ở góc dưới phải: (915,335) cỡ 76 khi thanh địa chỉ làm vùng nhìn còn 1007×427; (907,501) cỡ 84 khi toàn màn 1007×601 (cỡ nút trong cài đặt 1,1).
  - 3D: **31/31 model, 0 hình khối**, chất lượng auto → model medium. **61 FPS** (màn 60 Hz).
  - → Xác nhận H1; loại trừ H2 (có WebGL 2), H3 (nút đúng chỗ cả khi vùng nhìn co lại), H4 (nhận dạng đúng là cảm ứng).
- Đã sửa bằng chính Phase 23: tự tải lại khi lệch phiên bản + ETag. Tab v3 đang mở vẫn phải tải lại tay 1 lần (v3 chưa có mã tự tải lại).
