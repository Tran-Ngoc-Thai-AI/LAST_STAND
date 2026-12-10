# Báo cáo Phase 14 — Tối ưu hiệu năng + nghiệm thu v2 — 2026-12-10

Công cụ: **Chrome DevTools MCP**.
- Server v2: `TEST_MODE=1 npm start` (cổng 3000).
- Bản **v1.0** chạy cùng lúc: worktree của tag `v1.0`, cổng 3001. Hai bản được đo xen kẽ trong cùng phiên.
- Thiết bị: D 1920×1080; P 844×390 dpr 3; T 1180×820 dpr 2; A 915×412 dpr 2.625, CPU chậm 4 lần. P, T và A đều mobile + touch + ngang.
- Hai lần cửa sổ Chrome bị trình duyệt hạ còn ~1 FPS (cửa sổ bị che). Người dùng đưa cửa sổ lên trên cùng rồi tôi đo lại. Số trong báo cáo chỉ lấy từ những lần đo mà trang chạy bình thường.

Kịch bản: `tests/browser/phase-14.md`. Kết quả `npm test`: 119/119. Load test 8 phòng × 10 nhân vật: tick lâu nhất 6,6–8,5 ms (< 15 ms).

## Bảng so sánh v1.0 ↔ v2

| | v1.0 | v2 | Tiêu chí |
|---|---|---|---|
| FPS D (Phòng chung 10 nhân vật, vừa bắn vừa đo) | 120 | 120 | ≥ 55, không thấp hơn v1.0 quá 15% |
| FPS P | 120 | 120 | ≥ 30 |
| FPS T | 120 | 120 | ≥ 30 |
| FPS A (CPU chậm 4 lần), trung bình đếm khung 15 s | 118,5 / 115,7 (TB 117,1) | 106,1 (model đang nạp) / 117 / 118,3 (TB 113,8) | ≥ 25; thấp hơn 2,8% |
| CPU mỗi khung trên A (JS trong `requestAnimationFrame`) | 4,63 / 5,40 ms | 4,54 / 5,55 / 4,38 ms | không nặng hơn quá 15% |
| Lệnh vẽ mỗi khung (A) | 192 | 220 | — |
| Dung lượng tải tới khi sảnh hiện | 2.255 KB (chưa nén) | 480 KB (gzip) | — |
| Tổng tải gồm model | 2.257 KB | 1.684 KB; sau giải nén 6,7 MB, 19 file tài nguyên | < 15 MB |
| Sảnh hiện, máy local | 153 ms | 136 ms | — |
| Sảnh hiện, Fast 4G | 3.488 ms | 1.668 ms (model nạp xong lúc 3,5 s, chạy nền) | ≤ 3 s |
| Server: tick trung bình (8 phòng × 10, 3 lượt × 60 s) | 2,58 / 2,31 / 2,32 → **2,40 ms** | 2,67 / 2,57 / 2,53 → **2,59 ms** | v2 không chậm hơn quá 10%: **+7,9%** |
| Server: tick lâu nhất | 5,6 / 7,2 / 7,6 ms | 7,2 / 10,9 / 7,0 ms | < 15 ms |

Đo server bằng `node scripts/bench-server.js <thư mục repo> 60` (script mới). Script chạy server của từng bản với cùng bộ client giả của load test.

## Các bước

| # | Thiết bị | Kết quả |
|---|---|---|
| 14.1 | D, P, A, T | **PASS.** Kết quả ở bảng trên. Ảnh `phase-14-T-v2.jpeg`, `phase-14-A-v2.jpeg` |
| 14.2 | A | **PASS, không cần tối ưu.** Lần đo đầu, CPU mỗi khung của v2 là 6,49 ms so với 3,62 ms của v1.0 (+79%). Trace cho thấy chênh lệch đó đến từ chính DevTools MCP: `waitForStableDom` gọi `setTimeout`/`clearTimeout` mỗi khi DOM đổi, trong lúc script đo đang chạy. Trace v2 chiếm 597 ms CPU mỗi giây cho `frame()`, v1.0 chiếm 662 ms. Đo lại với `waitForStableDom: false`, xen kẽ hai bản: v2 4,38–5,55 ms, v1.0 4,63–5,40 ms, ngang nhau. Tắt model nhân vật thì v2 giảm khoảng 0,8 ms mỗi khung. Chỗ tốn nhất ở cả hai bản là `WebGLRenderer.render` (~45%). Số lệnh vẽ của v2 chỉ nhiều hơn 15% |
| 14.3 | D | **PASS.** Fast 4G: sảnh hiện sau 1.668 ms (v1.0 3.488 ms). Tổng 6,7 MB sau giải nén (< 15 MB) |
| 14.4 | D, P, A, T | **PASS.** D: `low: false`, `pixelRatio` 1, far 100, lod 30. P, A, T: `low: true`, `weak: true`, `pixelRatio` 1, far 55, lod 15, `maxModels` 2 |
| 14.5 | A | **PASS sau khi sửa** (xem lỗi 1 bên dưới). CPU chậm 10 lần: 10–14 FPS → `pixelRatio` tự hạ 1 → 0,5 (mức thấp nhất). Chặn luồng chính 1,1 giây × 4 (giả lập tab bị hạ tốc): `pixelRatio` giữ 1. Ở mức CPU chậm 20 lần game chỉ còn 1 FPS, không phân biệt được với tab bị hạ tốc, nên kịch bản dùng mức 10 lần |
| 14.6 | P, A | **PASS.** Chơi tự động 5 phút (đi, xoay, bắn, nhặt súng, nhảy, ngồi), 0 lỗi và 0 cảnh báo console.<br>• P: RAM tab mỗi 30 giây (MB) 76, 84, 76, 74, 91, 78, 78, 80, 86, 87, 92, 92. Phút thứ 2 trung bình 80, phút cuối 90 (+12% ≤ 20%). Sau khi dừng còn 75–92: dao động theo nhịp GC, không tăng mãi. FPS luôn 120.<br>• A: 103, 128, 110, 109, 100, 83, 85, 78, 67, 71, 73, 73 → giảm dần. Sau khi dừng còn 55–73 MB. FPS 79–117.<br>• Ảnh `phase-14-P-5phut.jpeg`, `phase-14-A-5phut.jpeg` |

## Lỗi tìm được và đã sửa

1. **Chế độ Tự động hạ độ phân giải nhầm** (có từ v1.0).
   - Khi tab bị trình duyệt hạ còn ~1 FPS (cửa sổ bị che, chuyển sang ứng dụng khác), game tưởng máy yếu và tự hạ độ phân giải. Độ phân giải không bao giờ được nâng lại, nên ảnh mờ suốt trận. Lúc đo, D bị tụt 1 → 0,75.
   - Sửa ở `public/js/main.js`: giây nào có một khung dừng quá 600 ms thì không tính là "máy chậm".
   - Lần đầu tôi đặt ngưỡng 250 ms thì máy chậm thật (2–3 FPS) cũng bị bỏ qua, nên đã nâng lên 600 ms.
   - Kiểm tra lại: tab bị hạ tốc thật và tab bị chặn luồng chính đều giữ `pixelRatio` 1. CPU chậm 10 lần vẫn tự hạ về 0,5.

## Thêm trong phase này
- `scripts/bench-server.js`: so tốc độ server giữa hai bản.
- Móc test `__game.quality` = `{ quality, low, weak, pixelRatio, far, lod, maxModels }`.
- README: thêm phần tính năng v2, nguồn tài nguyên và cách chạy các script chuẩn bị. CREDITS đã khớp `manifest.json` (5 nhân vật + 1 bộ hoạt ảnh + 12 file súng, đều CC0), không phải sửa.
