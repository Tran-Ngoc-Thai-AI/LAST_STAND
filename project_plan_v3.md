# PROJECT PLAN v3 — LAST STAND (sửa lỗi và tinh gọn sau v2)

> Tài liệu cho Claude Code thực hiện bản **v3**. Đi kèm `project_plan.md` (v1) và `project_plan_v2.md` (v2), **không thay thế** hai file đó.
> Đánh số phase tiếp theo v2: **Phase 16 → Phase 22**.
> **Cổng qua phase (giống v1, v2):** `npm test` xanh 100% (gồm test v1 + v2, trừ test bị v3 cố ý đổi luật) **và** báo cáo Chrome DevTools MCP đạt hết → mới sang phase kế tiếp.
> **Chạy tự động** từ Phase 16 đến Phase 20. Chỉ dừng chờ tôi ở các điểm ghi ⛔.
> **Trạng thái (10/12/2026):** Phase 16 → 22 ✅ xong; v3 đã deploy lên Azure (tag `v3.0`). Kết quả thực tế và chỗ làm khác plan: **mục 8**.

---

## 0. Điều kiện bắt đầu

- [x] v2 đã deploy, có tag git `v2.0`. Làm trên nhánh mới `v3` tách từ `v2.0`.
- [x] Ba MCP phải gọi được: **codebase memory MCP**, **Chrome DevTools MCP**, và ponytail (skill). Thiếu MCP nào thì DỪNG và báo.
- [x] **Index codebase bằng codebase memory MCP TRƯỚC khi đọc hay sửa code.** Xem mục 4.
- [x] Luật của v1, v2 vẫn áp dụng, **trừ những chỗ v3 ghi rõ là thay đổi** (mục 2).

---

## 1. Phạm vi v3 (yêu cầu ngày 10/12/2026)

| # | Yêu cầu | Loại |
|---|---|---|
| 1 | Trên **điện thoại và iPad không thấy model 3D** | 🔴 Lỗi nghiêm trọng, làm đầu tiên |
| 2 | Trên điện thoại, **nút NGỒI bị lệch vị trí** | 🔴 Lỗi |
| 3 | **Không vừa ngồi vừa đi được** | 🔴 Lỗi (v2 đã yêu cầu nhưng chưa chạy) |
| 4 | **Bỏ nút BẮN** trên điện thoại / iPad: **chạm màn hình bên phải là bắn** | Đổi điều khiển |
| 5 | **Bỏ xà beng**, vũ khí mặc định **chỉ còn dao** | Đổi luật |
| 6 | **Bỏ áo giáp** khỏi game và khỏi HUD (không có model 3D) | Đổi luật |
| 7 | **Bỏ mọi vật phẩm chưa có model 3D.** Súng nào có model 3D thì **thêm vào game**, **nhiều vũ khí trên map hơn** | Đổi nội dung |
| 8 | **Thùng gỗ nhỏ phải nhảy lên được** | Sửa map / vật lý |

---

## 2. Thay đổi luật so với v1 / v2

**Vũ khí (thay luật v2 "ngẫu nhiên xà beng / dao"):**
- Vũ khí mặc định **luôn là dao**. **Xà beng bị xóa hẳn**: code, model, âm thanh, HUD, `weapons.js`, `manifest.json`, `CREDITS.md`.
- Hết đạn súng → về **dao**. Dao không nằm trên map, không rơi khi chết.
- Các luật khác giữ nguyên: chỉ cầm 1 món, không nạp đạn, hết đạn văng súng, súng khác loại phải bấm Nhặt.

**Vật phẩm:**
- **Luật mới: vật phẩm nào xuất hiện trong game đều phải có model 3D thật** (có trong `manifest.json`). Không còn hình khối tạm.
- **Áo giáp bị xóa hẳn:** vật phẩm, ô giáp trên HUD, phần giảm sát thương, trường `armor` trong gói `state`. Sát thương trừ thẳng vào máu.
- Vũ khí v1 / v2 nào **chưa có model 3D** → xóa khỏi game (Phase 16 sẽ lập danh sách).
- Súng nào **có model 3D** trong bộ tài nguyên CC0 (đã có trong repo, hoặc cùng nguồn CC0 đã duyệt ở v2) mà chưa dùng → **thêm thành vũ khí mới**.
- **Chỉ thêm súng bắn tức thì (hitscan).** Lựu đạn, tên lửa và các loại đạn bay **vẫn để sau**.

**Hộp máu:** áp dụng luật trên. Có model 3D thì giữ, chưa có thì tìm model CC0 cùng nguồn đã duyệt. Không tìm được thì xóa và ghi rõ trong báo cáo. *(Xem câu hỏi Q3, mục 6.)*

**Điều khiển cảm ứng (thay mục 3 của v1, mục 2 của v2):**

| Thao tác | Điện thoại / iPad (v3) |
|---|---|
| Di chuyển | Joystick ảo nửa trái (giữ nguyên) |
| Nhìn / ngắm | **Kéo ngón tay** ở nửa phải màn hình |
| **Bắn** | **Chạm nhanh** ở nửa phải màn hình = bắn 1 phát. **Chạm và giữ yên** (không kéo) ≥ 200ms = bắn liên tục với súng tự động; súng bắn từng phát thì bắn theo tốc độ tối đa của súng |
| Vừa ngắm vừa bắn | Đang kéo ngắm bằng 1 ngón → **chạm thêm ngón thứ 2** ở nửa phải để bắn |
| **Nút BẮN** | **Xóa** |
| Ngồi | Nút NGỒI, **sửa lại vị trí** (Phase 18) |
| Nhảy, Nhặt, Zoom, ☰, 🏆 | Giữ nguyên |

Quy tắc phân biệt (đặt trong `shared/constants.js` để chỉnh được):
- **Chạm nhanh:** nhấc tay trong < 200ms và di chuyển < 12px.
- **Kéo:** di chuyển ≥ 12px. Lúc này chỉ ngắm, **không** bắn.
- **Giữ yên:** chạm ≥ 200ms và di chuyển < 12px.
- **Không được** bắn khi chạm trúng các nút (Nhảy, Ngồi, Nhặt, Zoom, menu).

**Nhảy (thay hằng số v1):**
- Tầm nhảy cao **tối thiểu 1.3m** (vận tốc nhảy ~6.9 m/s với trọng lực 18 m/s²), để lên được mọi thùng gỗ nhỏ.
- **Thùng gỗ nhỏ** cao 1.0–1.2m: vừa đủ để **ngồi nấp** (người ngồi cao 1.1m), vừa **nhảy lên được**.
- Thùng lớn, tường, mái nhà thì **không** nhảy lên được (cao > 1.6m).
- *(Thực tế Phase 20)* Thùng lớn làm cao **2.6m** (không phải 2m): đứng trên thùng nhỏ 1.2m nhảy thêm 1.32m vẫn không với tới nóc.

**Ngồi rồi nhảy (thêm khi nghiệm thu Phase 21, thay luật v2 "ngồi thì không nhảy"):**
- Đang ngồi mà bấm NHẢY → **tự đứng dậy rồi nhảy luôn** (cao như nhảy lúc đứng), **nếu phía trên không có trần thấp**. Có trần thấp (đứng thẳng sẽ đụng) → không nhảy, vẫn ngồi.
- Mobile NGỒI chế độ bật-tắt: cú nhảy đó tự tắt NGỒI. PC chế độ Giữ: còn giữ phím thì ngồi lại lúc đang bay, thả ra là đứng.

---

## 3. Cách test (giống v1 / v2)

- `npm test`: unit + integration, gồm test v1 + v2.
  - Test bị v3 cố ý đổi luật (xà beng, giáp, nút BẮN, vật phẩm đã xóa) → **cập nhật theo luật mới** hoặc xóa, ghi từng test + lý do vào `PROGRESS.md`.
  - Ngoài các test đó thì không được sửa, xóa hay skip test cũ.
- Chrome DevTools MCP: ma trận thiết bị **D / P / A / T** như v1. Ghi `tests/browser/phase-N.md` và `tests/reports/phase-N.md`.
  - Chỉ chụp ảnh ở bước FAIL và bước cuối của mỗi thiết bị, để tiết kiệm token.
- **Giới hạn đã gặp ở v2:** Chrome giả lập chạy trên **GPU của máy tính**, nên **không phát hiện được** lỗi 3D trên điện thoại thật. v3 thêm 2 công cụ ở Phase 16 để bắt lỗi trên máy thật:
  - **Màn hình chẩn đoán** `?debug=1`.
  - **Thu log lỗi từ máy thật** về server.

---

## 4. Bước 0 — Chuẩn bị công cụ (bắt buộc đầu mỗi thread)

1. **Ponytail:** bật mức full (`/ponytail full`).
   - Áp dụng cho **cách viết code**: giải pháp nhỏ nhất, không thêm thứ thừa, ưu tiên dùng lại code sẵn có.
   - **Không** áp dụng để cắt bớt yêu cầu của plan. Mọi tính năng, test, báo cáo, điểm dừng vẫn phải làm đủ.
2. **Codebase memory MCP:**
   - **Index toàn bộ codebase trước tiên.**
   - Cần hiểu code (hàm ở đâu, ai gọi ai, file nào liên quan) thì **tra index trước**, chỉ mở đúng file cần.
   - **Trước khi sửa một file vẫn phải đọc nội dung thật** của file đó, vì index có thể cũ.
   - **Sau mỗi lần commit một phase: cập nhật lại index.**
3. **Chrome DevTools MCP:** gọi thử 1 công cụ.

Báo ngắn kết quả 3 mục. MCP nào thiếu hoặc lỗi → **DỪNG và báo**, chưa làm phase nào.

---

## 5. Các phase

| Phase | Kết quả |
|---|---|
| 16 | Chuẩn bị: nhánh v3, index codebase, công cụ chẩn đoán máy thật, **kiểm kê model 3D** |
| 17 | **Sửa lỗi điện thoại / iPad không thấy 3D** |
| 18 | Điều khiển cảm ứng: bỏ nút BẮN, chạm để bắn; sửa nút NGỒI; vừa ngồi vừa đi |
| 19 | Vũ khí và vật phẩm: chỉ còn dao, bỏ giáp, bỏ vật phẩm không có 3D, thêm súng có 3D, nhiều súng hơn trên map |
| 20 | Map: thùng gỗ nhỏ nhảy lên được |
| 21 | ⛔ **Nghiệm thu v3 trên máy thật** |
| 22 | ⛔ Deploy v3 lên Azure |

---

### Phase 16 — Chuẩn bị v3 — ✅ Xong (xem mục 8)
**MVP:** nhánh `v3` chạy y như v2.0; có công cụ để thấy lỗi trên điện thoại thật; có danh sách đầy đủ vật phẩm có / chưa có model 3D.

- Làm **Bước 0** (mục 4), gồm **index codebase memory MCP**.
- Tạo nhánh `v3` từ `v2.0`. Chạy `npm test` + DevTools MCP để chắc mọi thứ vẫn xanh. Ghi số đo mốc (FPS D/P/A/T, dung lượng tải) vào `PROGRESS.md`.
- **Màn hình chẩn đoán** khi URL có `?debug=1`, hiện góc màn hình:
  - WebGL 1 hay 2, tên GPU (nếu trình duyệt cho đọc), kích thước texture tối đa
  - mức chất lượng đang chạy, FPS, bộ nhớ (nếu có)
  - danh sách model: **đã tải / đang tải / lỗi (kèm lý do)**
  - lỗi JavaScript gần nhất
- **Thu log từ máy thật:**
  - Khi có `?debug=1`, client gửi thông tin chẩn đoán và mọi lỗi về `POST /api/client-log`.
  - Server ghi vào `logs/client-*.jsonl`.
  - **Chỉ bật khi chạy ở máy dev** (`TEST_MODE=1` hoặc `DEBUG_LOG=1`). Trên Azure **tắt mặc định**.
  - Giới hạn kích thước gói, số gói mỗi phút và dung lượng file log.
  - Không ghi tên người chơi hay mật khẩu phòng vào log.
- **Kiểm kê model 3D** → ghi `docs/v3_asset_audit.md`:
  - Mọi vũ khí và vật phẩm hiện có trong game: **có model 3D thật** hay đang dùng hình khối tạm.
  - Mọi model súng **có trong repo hoặc trong bộ CC0 đã duyệt** nhưng chưa dùng → ứng viên vũ khí mới (tên, kiểu bắn, giấy phép, dung lượng).
  - Hộp máu: có model chưa? Nếu chưa thì có model CC0 cùng nguồn không?

**`npm test`:**
- [ ] Toàn bộ test v1 + v2 xanh trên nhánh `v3`.
- [ ] `POST /api/client-log`: chỉ nhận khi bật cờ dev; gói quá lớn bị từ chối; quá số gói mỗi phút bị từ chối; không ghi trường `password`.
- [ ] Trên cấu hình giống Azure (không cờ dev) → `/api/client-log` trả 404.

**DevTools MCP:**
- [ ] D, P: mở `?debug=1` → màn hình chẩn đoán hiện đủ thông tin; log về tới `logs/`.

*(Không dừng. Danh sách kiểm kê dùng luôn cho Phase 19.)*

---

### Phase 17 — Sửa lỗi điện thoại / iPad không thấy 3D 🔴 — ✅ Xong (xem mục 8)
**MVP:** trên điện thoại và iPad (giả lập **và** máy thật), nhân vật, vũ khí và vật phẩm hiện **đúng model 3D**, không còn hình khối.

**Tìm nguyên nhân trước, sửa sau.** Kiểm tra lần lượt và ghi kết quả vào `PROGRESS.md`:
1. **Chất lượng "Tự động" có đang chọn mức "Thấp" trên mobile không?** Theo v2, mức Thấp dùng model đơn giản, có thể đã bị làm thành **hình khối**. → Mức Thấp phải dùng **model 3D bản nhẹ (LOD)**, **không bao giờ** dùng hình khối khi model có sẵn.
2. **Bộ giải nén texture / model** (Draco, KTX2, Meshopt nếu có dùng): file giải nén có được phục vụ đúng đường dẫn, đúng loại file trên mọi trình duyệt? Safari iOS có hỗ trợ định dạng texture đang dùng không? Không chắc thì **có bản dự phòng** (texture PNG/JPG thường).
3. **Kích thước texture** vượt giới hạn GPU điện thoại, hoặc ảnh không phải lũy thừa của 2 trên WebGL 1.
4. **Hết bộ nhớ GPU** trên iOS. Đo tổng bộ nhớ texture; mobile dùng texture 512px như v2 đã quy định.
5. **Đường dẫn file:** phân biệt chữ hoa / chữ thường (Linux / Azure), cache cũ, lỗi tải bị nuốt im lặng.
6. **Lỗi bị nuốt:** bộ nạp v2 tự rơi về hình khối khi lỗi. Giữ cơ chế này nhưng **bắt buộc ghi lỗi** ra màn hình chẩn đoán + log.

**Sửa:**
- Sửa đúng nguyên nhân tìm được, **không** đoán mò sửa lan man.
- Mobile dùng model LOD nhẹ nhưng **vẫn là model 3D thật**.
- Hình khối chỉ còn là phương án cứu cuối cùng khi file lỗi thật. Khi đó hiện cảnh báo trong màn hình chẩn đoán.

**`npm test`:**
- [ ] Ở **mọi mức chất lượng** (Thấp / Vừa / Cao / Tự động), bộ chọn model trả về model 3D (bản thường hoặc LOD), **không** trả về hình khối khi file có sẵn.
- [ ] Mọi file model / texture trong `manifest.json` tải được qua HTTP với đúng loại file (Content-Type), đúng tên chữ hoa / thường.
- [ ] Mọi texture bản mobile ≤ 512px và là lũy thừa của 2.
- [ ] Mọi file giải nén (nếu dùng) được phục vụ đúng.

**DevTools MCP (P, A, T + D để so sánh):**
- [ ] Màn hình chẩn đoán báo **tất cả model "đã tải"**, 0 lỗi. Ảnh chụp nhân vật + súng trên P, A, T.
- [ ] Giả lập **WebGL 1** (tắt WebGL 2) → vẫn thấy model 3D.
- [ ] Ép mức chất lượng "Thấp" → vẫn thấy model 3D (bản nhẹ).
- [ ] FPS: P/T ≥ 30, A ≥ 25 khi phòng đủ 10 nhân vật.

**Kiểm tra trên máy thật (tự động một phần):**
- AI ghi sẵn trong báo cáo: link `http://IP-máy-tính:3000/?debug=1&name=Test` để tôi mở trên iPhone / iPad / Android **khi tiện**. **Không dừng chờ.**
- Mỗi khi có log máy thật mới trong `logs/client-*.jsonl`, AI đọc và sửa lỗi tìm thấy ở phase đang làm.
- Kết luận cuối cùng về máy thật nằm ở Phase 21.

---

### Phase 18 — Điều khiển cảm ứng: chạm để bắn, sửa nút NGỒI, vừa ngồi vừa đi — ✅ Xong (xem mục 8)
**MVP:** trên điện thoại / iPad không còn nút BẮN; chạm nửa phải để bắn, kéo để ngắm; nút NGỒI đúng chỗ; ngồi vẫn đi được (cả PC và mobile).

**Chạm để bắn:**
- Xóa nút BẮN và mọi code liên quan.
- Phân biệt chạm nhanh / giữ yên / kéo như mục 2. Ngón thứ 2 chạm khi ngón 1 đang kéo thì bắn.
- Hiện hiệu ứng nhỏ tại chỗ chạm, để người chơi biết đã bắn.
- Trợ ngắm nhẹ của v1 vẫn giữ.

**Sửa nút NGỒI:**
- Tìm nguyên nhân lệch: safe-area (tai thỏ), tỉ lệ màn hình khác nhau, kích thước nút theo cài đặt, xoay màn hình, hay thanh địa chỉ Safari co giãn.
- Bố cục nút bên phải **tính theo safe-area và chiều cao màn hình thật** (`visualViewport`), không đặt cứng theo pixel.
- Nút không được đè nhau, không bị tai thỏ / thanh home che, không nằm ngoài màn hình.
- Vì không còn nút BẮN, xếp lại cụm nút bên phải cho gọn: NHẢY, NGỒI, NHẶT (khi cần), ZOOM (khi cần).

**Vừa ngồi vừa đi:**
- PC: **giữ Ctrl + WASD** → đi chậm ở tư thế ngồi (3 m/s).
  - Lưu ý trên trình duyệt: Ctrl + W đóng tab. Phải chặn được (khi đang khóa chuột), hoặc thêm phím ngồi phụ **C** và ghi rõ trong cài đặt.
- Mobile: **giữ NGỒI + kéo joystick** → đi khi ngồi. Chế độ "Bấm bật-tắt" (cài đặt từ v2) cũng phải đi được.
- Hoạt ảnh "đi khi ngồi" của v2 phải hiện đúng cho người khác thấy.
- Tìm và sửa nguyên nhân gốc vì sao v2 chưa chạy, ví dụ: vật lý đặt tốc độ = 0 khi ngồi, input bị ghi đè, hoặc phím Ctrl chặn WASD.

**`npm test`:**
- [ ] Bộ phân biệt cử chỉ: chạm 150ms / 5px → bắn 1 phát; kéo 40px → chỉ ngắm, không bắn; giữ yên 300ms với tiểu liên → bắn liên tục; chạm trúng nút NHẢY → không bắn.
- [ ] Ngồi + input di chuyển → vị trí thay đổi, tốc độ ≤ 3 m/s, vẫn ở tư thế ngồi.
- [ ] Ngồi + đi dưới trần thấp → đi được, không bị đứng dậy.
- [ ] Bot đi khi ngồi qua đúng đường xử lý input.
- [ ] Hàm bố cục nút: với các kích thước P / A / T (cả có và không có safe-area) → mọi nút nằm trong vùng an toàn, không đè nhau.

**DevTools MCP:**
- [ ] P, A, T: không còn nút BẮN (ảnh chụp). Chạm nhanh nửa phải → đạn giảm 1; kéo → hướng nhìn đổi, đạn không giảm; giữ yên với tiểu liên → đạn giảm liên tục.
- [ ] P, A, T (dọc → ngang, có / không safe-area): nút NGỒI đúng chỗ, không đè, không bị che (ảnh chụp).
- [ ] D: giữ Ctrl (hoặc C) + W → `__game.me.crouch=true` và vị trí thay đổi; tab không bị đóng.
- [ ] P: giữ NGỒI + kéo joystick → đi khi ngồi; tab khác thấy hoạt ảnh đi khi ngồi.

---

### Phase 19 — Vũ khí và vật phẩm: chỉ còn dao, bỏ giáp, bỏ vật phẩm không có 3D, thêm súng có 3D — ✅ Xong (xem mục 8)
**MVP:** mọi thứ trên map đều có model 3D thật; vũ khí mặc định là dao; không còn giáp; nhiều súng hơn và nhiều chỗ nhặt súng hơn.

**Xóa:**
- **Xà beng:** toàn bộ (mục 2).
- **Áo giáp:** vật phẩm, HUD, giảm sát thương, trường `armor` trong `state`, phần bot đi tìm giáp.
- Vật phẩm / vũ khí **không có model 3D** theo `docs/v3_asset_audit.md`.
- Xóa khỏi `weapons.js`, `manifest.json`, `CREDITS.md`, map, HUD, não bot.

**Thêm súng có model 3D:**
- Mỗi model súng ứng viên trong `docs/v3_asset_audit.md` → thêm thành vũ khí, **bắn tức thì (hitscan)**.
- Thông số đặt theo nhóm (súng lục / tiểu liên / súng trường / shotgun / bắn tỉa…), cân bằng so với súng cùng nhóm hiện có.
- Model mới phải tuân giới hạn đa giác / texture / dung lượng của v2. **Chỉ dùng CC0 cùng nguồn đã duyệt ở v2.** Ghi `CREDITS.md`.
- **Tối đa 6 súng mới trong v3.** Nhiều hơn thì chọn 6 món đa dạng nhất, phần còn lại ghi vào `ideas_v4.md`.

**Nhiều vũ khí trên map hơn:**
- Số điểm đặt súng **tăng khoảng 1.5–2 lần** so với v2, rải đều các khu (tầng 1, tầng 2, gần cầu thang, sau thùng).
- Mỗi khu có cả súng mạnh lẫn súng yếu. Súng bắn tỉa vẫn hiếm (1–2 chỗ).
- Thời gian súng xuất hiện lại giữ 20–30 giây.
- Vẫn giữ luật cầm 1 món.

**Hộp máu:** làm theo câu trả lời Q3 (mục 6). Mặc định: tìm model CC0 cùng nguồn; không có thì xóa hộp máu và ghi rõ trong báo cáo.

**Bot:** cập nhật não bot: không còn đi tìm giáp; dùng được mọi súng mới; luôn quay về dao khi hết đạn.

**`npm test`:**
- [ ] Không còn chuỗi `crowbar` / `armor` trong code chạy (trừ ghi chú lịch sử trong PROGRESS.md).
- [ ] Vào trận / hồi sinh / hết đạn → luôn cầm dao.
- [ ] Sát thương trừ thẳng vào máu; `state` không còn trường `armor`.
- [ ] **Mọi vật phẩm và vũ khí đặt trên map đều có model 3D trong `manifest.json`** (test duyệt toàn bộ map).
- [ ] Mỗi súng mới: có trong `weapons.js`, có đủ 2 bản model, có trong `CREDITS.md`, bắn trúng / trượt đúng như hitscan.
- [ ] Số điểm đặt súng ≥ 1.5 lần v2; mọi điểm nằm trên sàn, không kẹt trong tường.
- [ ] Luật cầm 1 món vẫn đúng với súng mới (1000 thao tác ngẫu nhiên).
- [ ] Bot nhặt và dùng được từng súng mới trong trận giả lập.
- [ ] Test v1 / v2 về xà beng, giáp, nút BẮN đã được cập nhật hoặc xóa, có ghi lý do.

**DevTools MCP:**
- [ ] D: HUD không còn ô giáp (ảnh chụp). Hồi sinh → cầm dao.
- [ ] D: `__test.teleport` tới từng súng mới → nhặt, bắn, hết đạn → về dao.
- [ ] Đi một vòng map: không thấy vật phẩm nào là hình khối (ảnh chụp vài khu).
- [ ] FPS vẫn đạt mức Phase 17 trên P / A / T.

---

### Phase 20 — Map: thùng gỗ nhỏ nhảy lên được — ✅ Xong (xem mục 8)
**MVP:** mọi thùng gỗ nhỏ đều nhảy lên đứng được; vẫn ngồi nấp sau thùng được.

- Tầm nhảy cao ≥ 1.3m (mục 2). Đặt hằng số trong `shared/constants.js`.
- Phân loại thùng trong dữ liệu map:
  - `crate_small`: cao 1.0–1.2m, nhảy lên được.
  - `crate_large`: cao > 1.6m, không nhảy lên được.
- Sửa thùng hiện có cho đúng chiều cao theo loại.
- Đứng trên thùng: va chạm đúng, không rung, không trượt; nhảy từ thùng này sang thùng khác được nếu đủ gần.
- Cập nhật mạng điểm đường đi cho bot: bot biết nhảy lên thùng nhỏ khi cần đi tắt.
- Nhảy cao hơn có thể mở ra chỗ lên mái hoặc ra ngoài map ngoài ý muốn → kiểm tra lại toàn bộ biên map, thêm tường vô hình nếu cần.

**`npm test`:**
- [ ] Mọi `crate_small` trên map: nhảy từ sàn cạnh thùng → đứng được trên mặt thùng (test duyệt từng thùng, 4 hướng).
- [ ] Mọi `crate_large` và tường: không nhảy lên được.
- [ ] Ngồi sau `crate_small` vẫn che được tia bắn ngang (test ngồi nấp của v2 vẫn xanh).
- [ ] 1000 lần nhảy / di chuyển ngẫu nhiên (cả nhảy từ thùng) → không ra khỏi map, không lên được nơi không cho phép.
- [ ] Bot tới được điểm trên thùng nhỏ khi đường đi yêu cầu.

**DevTools MCP:**
- [ ] D: `__test` đi tới một thùng nhỏ, nhảy → `__game.me.pos.y` ≈ mặt thùng (ảnh chụp đứng trên thùng).
- [ ] P: bấm NHẢY cạnh thùng nhỏ → lên được.

---

### Phase 21 — ⛔ Nghiệm thu v3 trên máy thật (vẫn chạy ở máy, CHƯA deploy) — ✅ Xong (xem mục 8)
**MVP:** v3 hoàn tất, chạy đúng trên **điện thoại và iPad thật**.

- AI chạy toàn bộ test (v1 + v2 + v3), so sánh FPS / dung lượng với mốc Phase 16, ghi `tests/reports/phase-21.md`.
- AI chuẩn bị link `http://IP-máy-tính:3000/?debug=1` và **DỪNG chờ tôi nghiệm thu**. Trong lúc tôi thử, AI đọc `logs/client-*.jsonl` để bắt lỗi.

**Kiểm tra tay — danh sách cần soi:**
- [ ] **iPhone, iPad, Android thật: thấy nhân vật, súng, vật phẩm 3D đầy đủ** (màn hình chẩn đoán: 0 lỗi).
- [ ] Chạm để bắn thoải mái; không bắn nhầm khi chỉ muốn kéo ngắm.
- [ ] Nút NGỒI đúng chỗ, dễ bấm; vừa ngồi vừa đi được.
- [ ] Chỉ còn dao, không còn giáp trên màn hình; mọi vật phẩm đều 3D.
- [ ] Nhiều súng hơn, dễ tìm súng hơn; súng mới bắn có cảm giác khác nhau.
- [ ] Nhảy lên thùng gỗ nhỏ được; không nhảy ra khỏi map được.
- [ ] Chơi 15 phút không tự tải lại trang, không nóng máy bất thường.

Lỗi tìm được thì sửa trong Phase 21, chạy lại test, rồi nghiệm thu lại.
Tôi xác nhận "**v3 hoàn tất**" thì mới sang Phase 22.

---

### Phase 22 — ⛔ Deploy v3 lên Azure — ✅ Xong (xem mục 8)
Giống Phase 15 của v2:
- Dùng App Service đã có. Gộp `v3` vào `main`, tag `v3.0`, GitHub Actions chạy `npm test` rồi deploy.
  - *(Thực tế)* Repo không có git remote nên GitHub Actions không chạy được → chạy `npm test` ở máy rồi deploy bằng `npm run zip` + `az webapp deploy` (giống cách deploy v2).
- `/api/client-log` **tắt** trên Azure (kiểm tra bằng test).
- Ghi trong `README.md` cách quay về `v2.0`.
- **Trước khi gộp và deploy: báo tôi các bước và chờ đồng ý.**

**Kiểm tra sau deploy:** `/health` = 200; `/api/client-log` = 404; DevTools MCP trên link Azure (D, P): sảnh → vào phòng → thấy 3D, chạm để bắn, ngồi đi, nhảy lên thùng. Sau đó gửi link cho 3–5 người chơi thử 10 phút.

---

## 6. Câu hỏi cần chốt (có mặc định, không chốt thì AI làm theo mặc định)

| # | Câu hỏi | Mặc định nếu không trả lời |
|---|---|---|
| Q1 | Chạm để bắn: **chạm nhanh = bắn, kéo = ngắm** (như mục 2) hay **chạm vào là bắn luôn, kéo vừa ngắm vừa bắn** (luôn bắn khi chạm, không ngắm mà không bắn được)? | Chạm nhanh = bắn, kéo = ngắm |
| Q2 | NGỒI trên mobile: giữ nguyên **giữ nút** hay đổi mặc định sang **bấm bật/tắt**? (Giữ nút + joystick + ngắm cần 3 ngón) | Đổi mặc định mobile sang **bấm bật/tắt**; PC vẫn giữ Ctrl |
| Q3 | Hộp máu chưa có model 3D thì sao? | Tìm model CC0 cùng nguồn; không có thì xóa |
| Q4 | Thêm tối đa bao nhiêu súng mới? | 6 |

---

## 7. PROMPT CHẠY MỘT LẦN — v3

Dán nguyên khối dưới đây vào **thread mới** trong tab Code của Claude Desktop (project `last-stand`):

```
Bạn là lập trình viên chính của game "LAST STAND". v2.0 đã deploy. Giờ làm bản v3 theo project_plan_v3.md.

BƯỚC 0 — CHUẨN BỊ CÔNG CỤ (làm trước mọi việc khác, đúng mục 4 của plan v3):
1. Bật ponytail mức full (/ponytail full). Chỉ áp dụng cho cách viết code, KHÔNG được cắt bớt
   tính năng, test, báo cáo hay điểm dừng của plan.
2. Codebase memory MCP: INDEX TOÀN BỘ CODEBASE TRƯỚC TIÊN. Từ đó: tra index trước khi tìm hiểu code,
   chỉ mở đúng file cần; đọc nội dung thật của file trước khi sửa; cập nhật index sau mỗi commit phase.
3. Gọi thử Chrome DevTools MCP.
Báo ngắn kết quả 3 mục. Thiếu / lỗi MCP nào → DỪNG và báo tôi.

SAU BƯỚC 0: dùng codebase memory để đọc project_plan_v3.md, và tra project_plan.md / project_plan_v2.md
khi cần. Luật v1, v2 vẫn áp dụng trừ chỗ v3 ghi rõ là thay đổi (mục 2 plan v3).
Câu hỏi ở mục 6 plan v3: dùng câu trả lời tôi đã ghi (nếu có), không có thì dùng mặc định.

MỤC TIÊU: Làm TỰ ĐỘNG lần lượt Phase 16 → Phase 20, không dừng chờ tôi.
Sau đó Phase 21 (dừng chờ nghiệm thu) và Phase 22 (dừng chờ đồng ý deploy).

VỚI MỖI PHASE N:
1. Đọc lại mục Phase N. Chỉ làm phạm vi của Phase N.
2. Viết code + toàn bộ test trong mục "npm test" của Phase N.
3. Viết tests/browser/phase-N.md từ mục "DevTools MCP" của Phase N.
4. Chạy `npm test`, sửa đến khi xanh 100% (gồm test v1, v2 và các phase v3 trước).
5. Bật `TEST_MODE=1 npm start`, chạy tests/browser/phase-N.md bằng Chrome DevTools MCP trên D/P/A/T.
   Chỉ chụp ảnh ở bước FAIL và bước cuối mỗi thiết bị. Ghi PASS/FAIL + FPS vào tests/reports/phase-N.md.
6. FAIL → sửa → chạy lại TỪ BƯỚC 4.
7. PASS hết → cập nhật PROGRESS.md, commit "Phase N: <tóm tắt>", tag phase-N,
   CẬP NHẬT INDEX codebase memory, rồi sang phase tiếp.

LUẬT BẮT BUỘC:
- Không sửa/xóa/skip test cũ. Ngoại lệ duy nhất: test mà v3 cố ý đổi luật (xà beng, giáp, nút BẮN,
  vật phẩm bị xóa) → cập nhật hoặc xóa, ghi từng test + lý do vào PROGRESS.md.
- Lỗi (3D trên mobile, nút NGỒI lệch, không ngồi đi được): tìm NGUYÊN NHÂN GỐC trước, ghi vào PROGRESS.md, rồi mới sửa.
- Mọi vật phẩm trên map phải có model 3D thật. Chỉ dùng tài nguyên CC0 cùng nguồn đã duyệt ở v2, ghi CREDITS.md.
  Không dùng tài nguyên Half-Life/Valve hay rip từ game khác.
- /api/client-log chỉ bật ở máy dev, tắt trên Azure; không ghi tên người chơi hay mật khẩu vào log.
- Không thêm thư viện ngoài `ws` và three.js (kể cả addon của three.js) nếu chưa hỏi tôi.
- Không tạo tài nguyên Azure mới, không deploy trước Phase 22.
- Một phase sửa quá 5 vòng vẫn không pass → DỪNG, ghi lỗi vào PROGRESS.md và báo tôi.
- Bắt đầu thread mới: làm BƯỚC 0, rồi đọc PROGRESS.md và làm tiếp từ phase dở dang.

ĐIỂM DỪNG BẮT BUỘC:
- Phase 21: chuẩn bị link ?debug=1, DỪNG chờ tôi nghiệm thu trên máy thật và trả lời đúng câu "v3 hoàn tất".
  Trong lúc chờ, đọc logs/client-*.jsonl để bắt lỗi.
- Phase 22: trước khi gộp vào main và deploy, báo các bước và chờ tôi đồng ý.
  Không tự đăng nhập Azure hay nhập mật khẩu/khóa thay tôi.

CUỐI MỖI PHASE, BÁO NGẮN: file đã sửa, kết quả npm test, tóm tắt báo cáo DevTools MCP (FPS so với mốc Phase 16),
và nguyên nhân gốc của lỗi đã sửa (nếu có).
```

---

## 8. Thực tế thực hiện (cập nhật 10/12/2026)

Chi tiết từng phase: `PROGRESS.md`, `tests/reports/phase-16.md` … `phase-21.md`. Mốc FPS Phase 16 (10 nhân vật, nhắm + bắn): D 61 · P 120 · A 62 (CPU ×4) · T 120.

| Phase | Commit / tag | `npm test` | Đã làm | Nguyên nhân gốc / chỗ khác plan |
|---|---|---|---|---|
| 16 | `071768f` / phase-16 | 131/131 | `?debug=1` màn hình chẩn đoán; `/api/client-log` ghi `logs/client-*.jsonl` (chỉ máy dev: `TEST_MODE` hoặc `DEBUG_LOG=1`; Azure trả 404; không ghi tên / mật khẩu); kiểm kê model `docs/v3_asset_audit.md` | Sảnh 484 KB · 191 ms |
| 17 | `db01348` / phase-17 | 134/134 | Mọi mức chất lượng đều vẽ model 3D (mức Thấp = bản nhẹ, cập nhật hoạt ảnh 1/3 khung); thiếu WebGL 2 → báo rõ thay vì treo; server trả 404 khi sai hoa-thường | **Gốc:** chế độ Tự động trên máy cảm ứng bắt đầu ở mức Vừa rồi tụt xuống Thấp, mà mức Thấp vẽ hình khối. **Giới hạn:** three.js r187 chỉ chạy WebGL 2 → máy chỉ có WebGL 1 (iOS < 15) không vẽ được 3D (ghi `ideas_v4.md`) |
| 18 | `0767ec1` / phase-18 | 141/141 | Chạm nhanh = bắn, kéo = ngắm, giữ = bắn liên tục (Q1 mặc định); bỏ nút BẮN; nút cảm ứng đặt theo `visualViewport` + safe-area; NGỒI mobile mặc định bật-tắt (Q2), PC giữ Ctrl / C | **Gốc:** nút gắn vào khung nhìn cố định nên bị thanh địa chỉ / thanh home che và NGỒI lệch dưới BẮN; trên PC Ctrl+W/S/D là phím tắt trình duyệt (làm mất focus, nhả phím) → chặn khi đang khóa chuột, khuyên dùng C |
| 19 | `748926d` / phase-19 | 148/148 | Chỉ còn dao; bỏ giáp; 6 súng mới CC0 Quaternius (poly.pizza): Súng trường, AK, Bullpup, Tiểu liên gọn, Shotgun cưa nòng, Bắn tỉa bán tự động (Q4: 6); hộp máu giữ với model CC0 "First Aid Kit" (Q3); điểm đặt súng 12 → 22 | Test cũ sửa / xóa vì đổi luật (xà beng, giáp): liệt kê trong `PROGRESS.md`. Súng CC0 còn thừa → `ideas_v4.md` |
| 20 | `60392b9` / phase-20 | 154/154 | Nhảy 6.9 m/s (≈ 1.32 m); thùng `crate_small` 1.1–1.2 m / `crate_large`; bot có cạnh nhảy trong mạng đường đi | Test tìm ra 2 lỗi map: 2 thùng nhỏ nằm chồng trong thùng lớn (dời ra x = ±26); đứng trên thùng nhỏ với tới nóc thùng 2 m (nâng thùng lớn lên 2.6 m). Không cần tường vô hình |
| 21 | `4841db6`, `ca50736` / phase-21 | 155/155 | Nghiệm thu máy thật; vòng sửa 1: **ngồi rồi nhảy** (luật mới ở mục 2); README thêm cách quay về `v2.0` | **Gốc:** vật lý chặn nhảy khi ngồi; NGỒI bật-tắt vẫn gửi "đang ngồi" sau khi nhảy. Người dùng xác nhận **"v3 hoàn tất"** |
| 22 | tag `v3.0` / phase-22 | 155/155 | Deploy Azure; `/health` 200, `/api/client-log` 404; DevTools D/P trên link Azure: 3D đủ, chạm bắn, ngồi đi, nhảy lên thùng | Deploy bằng `az webapp deploy` (không có GitHub Actions) |

**FPS cuối v3:** D 120 · P 120 · A 62,8 (CPU ×4) · T 120. Sảnh 488 KB · 216 ms; 31 model 3D (1,44 MB, tải sau sảnh).
