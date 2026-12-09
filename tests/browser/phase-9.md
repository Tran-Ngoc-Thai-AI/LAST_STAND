# Phase 9 — Kịch bản test trình duyệt

Chuẩn bị: `TEST_MODE=1 npm start` trên nhánh `v2`. Ma trận D/P/A/T như v1 (P/A/T ở isolatedContext riêng, A có CPU chậm 4 lần).

| # | Thiết bị | Bước | Mong đợi |
|---|---|---|---|
| 9.1 | D, P, A, T | Mở `/?name=X&test=1&room=public`, đứng 10 giây, `__test.move` 1 giây, nhặt súng lục và bắn 1 phát | Vào Phòng chung, `__game.players.length` = 10; đi được, đạn giảm 1 (như v1.0); `__game.assets` = `{}` (manifest chưa có model); không lỗi console |
| 9.2 | D, P, A, T | **Đo mốc**: đọc `__game.fps` 3 lần cách 3 giây trong phòng đủ 10 nhân vật | Ghi FPS vào báo cáo và `PROGRESS.md` |
| 9.3 | D | **Đo mốc dung lượng tải**: tải lại `/?name=X&test=1`, cộng `transferSize` (hoặc `encodedBodySize` nếu 0) của `performance.getEntriesByType('navigation'+'resource')` | Ghi tổng dung lượng (KB) vào báo cáo và `PROGRESS.md` |
| 9.4 | D | **Đo mốc thời gian vào sảnh**: tải lại, đo thời điểm `#lobby` hết `hidden` (initScript ghi `performance.now()` bằng MutationObserver) | Ghi số ms vào báo cáo và `PROGRESS.md` |
| 9.5 | D | Giả lập mạng "Fast 4G" của DevTools (tắt cache), tải lại trang, đo như 9.4 | Sảnh hiện ≤ 3000 ms |
| 9.6 | D | initScript thay `fetch('/assets/manifest.json')` bằng manifest giả có 2 mục: `characters/khong-co.glb` (404) và `characters/hong.glb` trỏ tới `/js/main.js` (không phải glTF). Tải lại | Thanh "Đang tải mô hình" hiện rồi ẩn; `__game.assets` = `{khong-co:false, hong:false}`; vào Phòng chung chơi bình thường (đi, bắn); console chỉ có cảnh báo "Không nạp được …" và lỗi 404 của chính file thiếu, không có lỗi JS |
