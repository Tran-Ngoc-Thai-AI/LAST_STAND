# Phase 27 — Deploy v4 lên Azure

## Các bước
1. README thêm mục "10. Quay về v3.0".
2. Gộp `v4` vào `main` (fast-forward) và tạo tag `v4.0`.
3. `npm test` trên `main`: **167/167 xanh**.
4. `npm run zip` → `last-stand.zip`, file `VERSION` = `v4.0`.
5. Người dùng chạy `az login` (đúng tài khoản có `last-stand-rg`).
6. `az webapp deploy --resource-group last-stand-rg --name last-stand-7k3q --src-path last-stand.zip --type zip` → `RuntimeSuccessful`.

Không tạo tài nguyên Azure mới. Lần đầu Azure CLI đang đăng nhập tài khoản khác (không có `last-stand-rg`) nên đã dừng, không đổi subscription; người dùng đăng nhập lại.

## Kiểm tra sau deploy (https://last-stand-7k3q.azurewebsites.net)
- `/health`: 200, header `X-App-Version: v4.0`, `Cache-Control: no-store`.
- `POST /api/client-log`: **404** (vẫn tắt trên Azure).
- Sảnh hiện `v4.0`; `index.html` có `ETag`.

| Thiết bị | Phiên bản | Model | Hình khối | Nút BẮN | NGỒI | Chạm bắn | FPS | Khác |
|---|---|---|---|---|---|---|---|---|
| D | v4.0 | 31/31 | 0 | — | — | — | 120 | Tab thật ×2 bị chặn, vẫn khóa chuột, menu đóng, focus giữ; giữ `~` → bảng điểm (ảnh `phase-27-D.jpeg`) |
| P | v4.0 | 31/31 | 0 | không | góc dưới phải, không đè NHẢY | 1 gói `fire` | 120 | |
| T | v4.0 | 31/31 | 0 | không | (1088,728) góc dưới phải | 1 gói `fire` | 120 | ảnh `phase-27-T.jpeg` |
| TP | v4.0 | 31/31 | 0 | không | (728,1088) góc dưới phải | 1 gói `fire` | 120 | ảnh `phase-27-TP.jpeg` |

"Chạm bắn" đo bằng gói `input` có cờ `fire` gửi lên server khi chạm nửa phải màn hình (link Azure không có lệnh test để nhặt súng).

## Giới hạn đã biết
- Tab đang mở bản v3 **không tự tải lại** lên v4: v3 chưa có đoạn kiểm tra phiên bản. Người chơi cần tải lại tay một lần; từ v4 trở đi tự tải lại (đã test ở Phase 23 với hai bản A → B).
- Zip vẫn chứa ảnh báo cáo `tests/reports/*.jpeg` (~13,8 MB) vì luật `export-ignore` chỉ bỏ `tests/reports/img`; v3 cũng vậy, không đổi ở phase này.
