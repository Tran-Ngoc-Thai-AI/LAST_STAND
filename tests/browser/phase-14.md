# Kịch bản DevTools — Phase 14: tối ưu hiệu năng + nghiệm thu v2

Chạy `TEST_MODE=1 npm start` (v2, cổng 3000). Chạy song song bản v1.0: worktree của tag `v1.0`, `PORT=3001 TEST_MODE=1 node server/index.js`. Dùng Chrome DevTools MCP.

Thiết bị:
- D 1920×1080.
- P 844×390 dpr 3.
- A 915×412 dpr 2.625, CPU chậm 4 lần.
- T 1180×820 dpr 2.
- P, A và T đều mobile + touch + ngang.

Mỗi lần đo chỉ một tab chạy và tab đó phải ở trước (`select_page bringToFront`, sau khi chuyển trang thì gọi lại thêm một lần).

Móc test:
- `__game.fps`, `__game.fx`.
- `__game.quality` = `{ quality, low, pixelRatio, far, models }` (models: `high` = model 3D cho mọi người, `medium` = trong 30 m và trong khung nhìn, `low` = hình khối); `__game.avatars` để đếm model/hình khối.
- `__test.look / fire / move`.

| # | Thiết bị | Làm | Mong đợi |
|---|---|---|---|
| 14.1 | D, P, A, T | Phòng chung 10 nhân vật. v1.0 và v2 đo xen kẽ cùng phiên. Mỗi bản: nhắm bot gần nhất, vừa bắn vừa đếm khung hình trong 15 giây, đọc FPS 3 lần | Bảng FPS v1.0 ↔ v2 trong `tests/reports/phase-14.md`. v2 không thấp hơn v1.0 quá 15%. D ≥ 55, P/T ≥ 30, A ≥ 25 |
| 14.2 | A | `performance_start_trace` 5 giây khi đang bắn, làm với cả v1.0 và v2 | Ghi thời gian CPU cho mỗi khung (scripting + rendering) của hai bản. Nếu v2 nặng hơn v1.0 quá 15%: tối ưu chỗ tốn nhất trong trace rồi đo lại |
| 14.3 | D (không giới hạn mạng và Fast 4G) | Tải lại không dùng cache, đo dung lượng tải và thời gian tới khi sảnh hiện; làm với cả v1.0 và v2. Với v2 ghi thêm tổng dung lượng sau khi model nạp xong | Bảng so sánh. Sảnh trên Fast 4G ≤ 3 giây. Tổng tài nguyên < 15 MB |
| 14.4 | D, P, A, T | Đọc `__game.quality` với chất lượng Tự động | D: `low: false`, far 100, `models: high`. P/A/T: `low: true`, `pixelRatio: 1`, far 55, `models: medium` |
| 14.5 | A (CPU chậm 10 lần; 20 lần chỉ còn 1 FPS, không phân biệt được với tab bị hạ tốc) | Chất lượng Tự động, FPS < 30 trong 2 giây liên tiếp. Thêm: chặn luồng chính 1,1 giây × 4 (giả lập tab bị hạ tốc) | Hạ model trước: `models` medium → low, rồi `pixelRatio` tự giảm (1 → 0,75 → …), không xuống dưới 0,5. Tab bị đứng thì `models` và `pixelRatio` giữ nguyên |
| 14.6 | P, A | Chơi tự động 5 phút ở Phòng chung: đi, xoay, bắn, nhặt súng. Cứ 30 giây đọc `performance.memory.usedJSHeapSize` | 0 lỗi console. RAM không tăng liên tục: phút cuối không cao hơn phút thứ 2 quá 20%, và không phải lần đo nào cũng tăng so với lần trước |
| 14.7 | D, A | Phòng chung 10 nhân vật, chọn từng mức trong Cài đặt: Cao / Trung bình / Thấp. Đọc `__game.avatars`; đo FPS 15 giây ở mức Cao | Cao: mọi nhân vật đã nạp model đều là 3D, kể cả ở xa và sau lưng. Trung bình: chỉ người trong 30 m và trong khung nhìn là 3D. Thấp: tất cả hình khối. FPS ở mức Cao: D ≥ 55, A ≥ 25 |
