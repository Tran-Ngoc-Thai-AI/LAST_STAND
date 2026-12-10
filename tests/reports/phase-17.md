# Phase 17 — Báo cáo (sửa lỗi điện thoại / iPad không thấy model 3D)

## Nguyên nhân gốc (kiểm theo 6 mục plan v3)
1. **Tự động chọn Thấp → hình khối (NGUYÊN NHÂN CHÍNH).** v2: Tự động trên máy cảm ứng bắt đầu ở `medium` (chỉ người trong 30 m *và* trong khung nhìn có model) và khi FPS thấp tự hạ xuống `low` = **tất cả hình khối**. Điện thoại thật (dpr 3, GPU yếu) hạ xuống `low` sau vài giây. Tái hiện: P + CPU ×8 → `low`, 9/9 nhân vật là hình khối.
2. Bộ giải nén (Draco / KTX2 / Meshopt): không dùng — 18 file `.glb` không có `extensionsRequired`. Không phải nguyên nhân.
3. Texture: model không có ảnh (màu theo đỉnh); texture tường tự vẽ 128×128 (lũy thừa 2). Không phải nguyên nhân.
4. Bộ nhớ GPU iOS: RAM JS 32–64 MB, 24–30 texture. Không thấy dấu hiệu.
5. Đường dẫn / hoa-thường / cache: tên file trong manifest khớp đúng hoa-thường; server giờ trả 404 khi sai hoa-thường cả trên Windows (giống Azure Linux) để lộ lỗi sớm. Cache `?v=` đúng.
6. Lỗi bị nuốt: bộ nạp giờ báo từng model loaded / error kèm lý do lên `?debug=1` và `/api/client-log`.
- Thêm: three.js r187 **chỉ chạy WebGL 2** (iOS ≥ 15). Máy không có WebGL 2 trước đây kẹt ở "Đang tải…"; giờ báo rõ và gửi log.

## Cách sửa
Mọi mức chất lượng đều vẽ model 3D khi có file: `full` (hoạt ảnh mỗi khung) trong tầm của mức đó, xa hơn / mức Thấp là bản nhẹ `lod` (hoạt ảnh mỗi 3 khung); người ngoài khung nhìn không vẽ, không tính xương (trừ mức Cao). Hình khối chỉ còn khi thiếu / lỗi file (màn hình chẩn đoán cảnh báo).

## Kết quả DevTools MCP
| # | Thiết bị | Kết quả |
|---|---|---|
| 17.1 | P / A / T / D | **PASS.** 18/18 model đã tải, 0 lỗi, 0 hình khối khi xoay một vòng (P medium: 6 full + 15 lod; A low: 21 lod; T medium: 2 full + 9 lod; D high: 72 full) |
| 17.2 | P | **PASS (có giới hạn).** Chặn WebGL 2 → trang báo "không hỗ trợ WebGL 2…", log `kind: error` về server. Chạy 3D trên WebGL 1 cần hạ three.js về r162 → không tự làm (luật: không đổi thư viện khi chưa hỏi) |
| 17.3 | P / A / T / D | **PASS.** Chọn "Thấp": mọi nhân vật trong khung nhìn là model `lod`, 0 hình khối |
| 17.4 | P CPU ×8 | **PASS.** Tự hạ tới `low` (×0.5), vẫn 0 hình khối (trước khi sửa 9/9 hình khối). Ảnh `img/phase-17-P-cpu8.jpeg` |
| 17.5 | P / A / T | **PASS.** FPS bắn 15 giây: **P 120, A 33,4 (CPU ×4, tự hạ low), T 120** (mốc Phase 16: P 120, A 62, T 120; A giảm vì giờ vẽ model thay hình khối, vẫn ≥ 25). D 120 |

Ảnh: `img/phase-17-{A,T,D,P-cpu8}.jpeg`.
Link máy thật: `http://172.31.5.45:3000/?debug=1&name=Test`
