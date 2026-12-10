# PROJECT PLAN v2 — LAST STAND (nâng cấp sau bản v1.0)

> Tài liệu cho Claude Code thực hiện bản **v2**. Đi kèm với `project_plan.md` (v1), **không thay thế** file đó.
> Đánh số phase tiếp theo v1: **Phase 9 → Phase 15**.
> **Trạng thái (10/12/2026):** Phase 9–14 xong, người dùng đã nghiệm thu "v2 hoàn tất". Phase 15: v2 đã deploy lên Azure (tag `v2.0`), chờ kiểm tra tay. Những gì đã làm và chỗ khác plan: xem **mục 6**.
> **Cổng qua phase (giống v1):** `npm test` xanh 100% (gồm **toàn bộ test v1**) **và** báo cáo Chrome DevTools MCP đạt hết → mới sang phase kế tiếp.

---

## 0. Điều kiện bắt đầu

- [x] v1 đã xong Phase 0–8, đã deploy lên Azure, có tag git `v1.0`.
- [x] `project_plan.md` (v1) **giữ nguyên, không sửa**. Mọi luật của v1 (luật vũ khí, luật phòng / bot, bản quyền, Azure) **vẫn áp dụng**, trừ những chỗ v2 ghi rõ là thay đổi.
- [x] Làm trên nhánh git riêng `v2` (tách từ `v1.0`). Chỉ gộp vào `main` khi v2 đã nghiệm thu (Phase 14) và bạn đồng ý deploy (Phase 15).
- [x] Chrome DevTools MCP đã kết nối trong phiên Claude Code (`/mcp` thấy `chrome-devtools` connected).

---

## 1. Phạm vi v2 (đã chốt 09/12/2026)

| # | Tính năng | Quyết định |
|---|---|---|
| 1 | **Ngồi** | Giữ để ngồi, thả ra thì đứng (PC giữ Ctrl, mobile giữ nút NGỒI). Không có nằm sấp. |
| 2 | **Vũ khí mặc định** | Ngẫu nhiên **xà beng** hoặc **dao**, mỗi lần vào trận / hồi sinh. |
| 3 | **Đồ họa nhân vật** | Model 3D có khung xương + hoạt ảnh; **chọn mẫu nhân vật ở sảnh**. |
| 4 | **Đồ họa vũ khí** | Model đẹp cho toàn bộ vũ khí v1 + dao, hiệu ứng bắn. |

**Ngoài phạm vi v2** (để đợt sau): vũ khí mới (súng trường, shotgun 2 nòng, súng máy, **lựu đạn**, tên lửa, súng năng lượng), map mới, nằm sấp.
Riêng lựu đạn đã chốt sẵn: khi làm sẽ là **1 vũ khí cầm tay như súng**.

---

## 2. Thay đổi so với v1

**Luật vũ khí (cập nhật mục 1 của v1):**
- Vũ khí mặc định **không còn luôn là xà beng**. Mỗi lần vào trận hoặc hồi sinh, server chọn ngẫu nhiên 50/50 **xà beng** hoặc **dao** (gọi là "vũ khí cận chiến của lượt này").
- Hết đạn súng → quay về **đúng vũ khí cận chiến của lượt này**, không chọn lại.
- Xà beng và dao **không nằm trên map**, không nhặt được, không rơi khi chết.
- Các luật khác giữ nguyên: chỉ cầm 1 món, không nạp đạn, hết đạn văng súng, súng khác loại phải bấm Nhặt.

**Điều khiển (bổ sung mục 3 của v1):**

| Thao tác | PC | Điện thoại / iPad |
|---|---|---|
| Ngồi | **Giữ Ctrl**, thả ra thì đứng | **Giữ nút NGỒI**, thả ra thì đứng. Nút đặt sát nút BẮN, để ngón cái phải vừa giữ NGỒI vừa vuốt ngắm được |

- Cài đặt có thêm tùy chọn "NGỒI: Giữ / Bấm bật-tắt", **mặc định là Giữ**. Tùy chọn này dự phòng cho trường hợp giữ nút khó dùng trên điện thoại.

**Giao thức mạng (bổ sung mục 9 của v1):**

| Gói | Thêm trường |
|---|---|
| `join` | `character` (id mẫu nhân vật), `color` (mã màu áo) |
| `input` | `crouch` (true/false) |
| `state.players[]` | `crouch`, `character`, `color`, `melee` (`crowbar` hoặc `knife`) |
| `events` | `melee_assigned` (lúc hồi sinh, cho client hiện đúng vũ khí) |

Server **kiểm tra hợp lệ** `character` và `color`: sai thì dùng mặc định, không báo lỗi.

**Hằng số mới (`shared/constants.js`):**

| Tên | Giá trị khởi đầu |
|---|---|
| Chiều cao đứng / ngồi | 1.8 m / 1.1 m |
| Tầm mắt đứng / ngồi | 1.65 m / 0.95 m |
| Tốc độ khi ngồi | 3 m/s |
| Hệ số tản đạn / giật khi ngồi | 0.6 |
| Tỉ lệ xà beng / dao | 50 / 50 |
| Dung lượng tải tối đa (toàn bộ game) | 15 MB |
| Số đa giác tối đa: nhân vật / súng góc nhìn 1 / súng nhỏ | 5.000 / 4.000 / 800 |
| Texture tối đa | 1024×1024 (mobile tự dùng 512×512) |

**Thư mục mới:**
```
public/assets/
├── characters/        # *.glb + ảnh xem trước
├── weapons/           # *.glb (bản góc nhìn 1 + bản nhỏ)
└── manifest.json      # danh sách tài nguyên: id, file, dung lượng, nguồn, giấy phép
CREDITS.md             # ghi nguồn + giấy phép từng tài nguyên (bắt buộc)
public/vendor/GLTFLoader.js (+ phụ thuộc)   # lấy từ chính bộ three.js, đúng phiên bản đang dùng
```

---

## 3. Cách test (giống v1, mục 6)

- `npm test`: unit + integration, gồm **toàn bộ test v1**. Cấm sửa hay bỏ test v1, trừ những test mà v2 cố ý đổi luật (ví dụ "hồi sinh luôn cầm xà beng"). Test loại này phải được **cập nhật theo luật mới**, kèm ghi chú lý do trong `PROGRESS.md`.
- Chrome DevTools MCP: ma trận thiết bị **D / P / A / T** như v1. Ghi `tests/browser/phase-N.md` và `tests/reports/phase-N.md`.
- **Không gọi được công cụ Chrome DevTools MCP → DỪNG và báo**, không được bỏ qua hay tự đánh dấu PASS.
- Test thêm **dung lượng tải**: tổng dung lượng file mà trang tải lúc vào game phải nhỏ hơn giới hạn.

---

## 4. Các phase

| Phase | Kết quả |
|---|---|
| 9 | Chuẩn bị v2: nhánh, đo mốc hiệu năng, khung tài nguyên, **đề xuất bộ model (dừng chờ duyệt)** |
| 10 | Ngồi |
| 11 | Vũ khí mặc định ngẫu nhiên xà beng / dao |
| 12 | Model nhân vật + hoạt ảnh + chọn nhân vật ở sảnh |
| 13 | Model vũ khí + hoạt ảnh góc nhìn 1 + hiệu ứng bắn |
| 14 | Tối ưu hiệu năng + **nghiệm thu v2** ✅ |
| 15 | Deploy v2 lên Azure ✅ |

---

### Phase 9 — Chuẩn bị v2
**MVP:** nhánh `v2` chạy y như v1.0, có số đo mốc, có khung để nạp model, có danh sách model đề xuất.

- Tạo nhánh `v2` từ tag `v1.0`. Chạy `npm test` + DevTools MCP để chắc mọi thứ vẫn xanh.
- **Đo mốc** và ghi vào `PROGRESS.md`: FPS trên D/P/A/T khi phòng đủ 10 nhân vật, tổng dung lượng tải, thời gian từ lúc mở link đến lúc vào được sảnh. Các phase sau so với mốc này.
- Thêm `GLTFLoader` từ đúng phiên bản three.js đang dùng vào `public/vendor/`. Đây là một phần của three.js, không tính là thư viện mới.
- Tạo `public/assets/manifest.json`, `CREDITS.md`, và **bộ nạp tài nguyên**:
  - Tải nền, có thanh tiến độ ở sảnh.
  - Thiếu hoặc lỗi file → dùng lại hình khối của v1, **game không được hỏng**.
- **Đề xuất bộ tài nguyên** → ghi `docs/assets_proposal.md`:
  - **4–6 mẫu nhân vật** (lính, nhà khoa học, bảo vệ, kỹ sư…) có sẵn hoạt ảnh: đứng, chạy, đi, ngồi, đi khi ngồi, nhảy, bắn, đánh gần, trúng đạn, chết.
  - Model cho **xà beng, dao, súng lục, súng ổ quay, tiểu liên, shotgun, nỏ / súng bắn tỉa**.
  - Mỗi mục ghi: tên, nguồn (link), **giấy phép (phải là CC0 hoặc tương đương, cho dùng thương mại, không bắt ghi công phức tạp)**, số đa giác, dung lượng, ảnh xem trước.
  - **Không** dùng tài nguyên của Half-Life / Valve hay tài nguyên "lấy lại" (rip) từ game khác.
  - Thiếu hoạt ảnh nào thì ghi rõ cách bù: dùng bộ hoạt ảnh CC0 chung cho khung xương chuẩn, hoặc dựng bằng Blender.

**`npm test`:**
- [x] Toàn bộ test v1 xanh trên nhánh `v2`.
- [x] `manifest.json` đúng cấu trúc; mọi mục đều có `license` và `source`.
- [x] Bộ nạp tài nguyên: file thiếu hoặc hỏng → trả về hình khối dự phòng, không ném lỗi.

**DevTools MCP:**
- [x] D/P/A/T: game chạy y như v1.0, không lỗi console; số đo mốc đã ghi.
- [x] Giả lập mạng chậm 4G: sảnh hiện trong ≤ 3 giây (tài nguyên nặng tải sau).

**⛔ ĐIỂM DỪNG:** gửi tôi `docs/assets_proposal.md` và **chờ tôi duyệt** bộ nhân vật / vũ khí trước khi tải bất kỳ tài nguyên nào. Tôi có thể đổi mẫu hoặc yêu cầu đề xuất lại.

---

### Phase 10 — Ngồi
**MVP:** giữ Ctrl / giữ nút NGỒI thì ngồi, thả thì đứng; ngồi nấp sau thùng thấp thì không bị bắn trúng. Lúc này nhân vật vẫn là hình khối, chỉ cần thấp xuống rõ ràng.

- Vật lý (`shared/physics.js`):
  - Chiều cao nhân vật và tầm mắt đổi theo tư thế, chuyển mượt (~150ms).
  - Thả nút khi đang dưới trần thấp → **vẫn ngồi**, ra khỏi chỗ thấp thì tự đứng.
  - Tốc độ khi ngồi 3 m/s. Nhảy khi đang ngồi: không cho nhảy.
- Bắn:
  - Hộp trúng đạn theo tư thế (đầu và thân thấp xuống).
  - Phần bù độ trễ của v1 phải lưu cả tư thế trong lịch sử.
  - Khi ngồi, tản đạn và giật × 0.6.
- Map: thêm thùng / tường thấp (cao ~1.0–1.2m) ở các khu đấu súng; thêm 1–2 lối đi thấp chỉ chui qua được khi ngồi.
- Điều khiển: PC giữ Ctrl. Mobile thêm nút NGỒI (giữ), đặt sát nút BẮN. Cài đặt có tùy chọn Giữ / Bấm bật-tắt.
- Bot: ngồi sau vật cản thấp khi đang đấu súng ở gần đó, hoặc khi máu thấp.

**`npm test`:**
- [x] Ngồi → hộp trúng đạn thấp lại; tia bắn ngang đầu người đứng thì **trượt** người đang ngồi.
- [x] Ngồi sau thùng cao 1.1m → tia bắn từ phía bên kia không trúng; đứng dậy → trúng.
- [x] Thả nút dưới trần thấp → vẫn ngồi; đi ra khỏi chỗ thấp → tự đứng.
- [x] Không chui được lối thấp khi đứng; chui được khi ngồi.
- [x] Tốc độ khi ngồi ≤ 3 m/s; client gửi tốc độ cao hơn → server chặn.
- [x] Bù độ trễ đúng với tư thế 200ms trước (đang ngồi rồi đứng lên vẫn tính đúng).
- [x] Bot ngồi đi qua đúng đường xử lý input; bot có ngồi nấp trong trận giả lập 3 phút.
- [x] Toàn bộ test v1 vẫn xanh.

**DevTools MCP:**
- [x] D: giữ Ctrl → `__game.me.crouch=true`, tầm mắt thấp; thả → đứng.
- [x] P/T: giữ nút NGỒI và vuốt ngắm cùng lúc được; thả → đứng. Ảnh chụp vị trí nút (không đè, không bị tai thỏ che).
- [x] Tab D ngồi sau thùng thấp, tab P bắn từ phía bên kia → không mất máu.
- [x] Đổi cài đặt sang "Bấm bật-tắt" → bấm 1 lần ngồi, bấm lần nữa đứng.

---

### Phase 11 — Vũ khí mặc định ngẫu nhiên xà beng / dao
**MVP:** mỗi lần vào trận / hồi sinh được chia ngẫu nhiên xà beng hoặc dao; hai món cân bằng. Dao lúc này dùng hình khối tạm, model thật ở Phase 13.

- Thêm **dao** vào `shared/weapons.js` (cận chiến): đánh nhanh hơn, sát thương thấp hơn, tầm ngắn hơn xà beng; **đâm sau lưng x2** (sau lưng = góc giữa hướng nhìn của nạn nhân và hướng tới người đâm > 120°).
- Server chọn 50/50 lúc vào trận và lúc hồi sinh (dùng số ngẫu nhiên giả lập được). Hết đạn súng → quay về đúng món của lượt này.
- HUD hiện tên và biểu tượng của món cận chiến đang có.
- **Cân bằng:** chỉnh thông số đến khi bot cầm xà beng đấu bot cầm dao có tỉ lệ thắng **45–55%**.

**`npm test`:**
- [x] 1000 lần hồi sinh (seed cố định) → tỉ lệ xà beng / dao trong khoảng 45–55%.
- [x] Hết đạn súng → quay về đúng món của lượt này (thử cả 2 trường hợp).
- [x] Xà beng / dao không xuất hiện trên map, không rơi khi chết, không nhặt được.
- [x] Dao đâm sau lưng x2; đâm trước mặt sát thương thường.
- [x] 500 trận 1-đấu-1 giả lập (bot xà beng vs bot dao, seed cố định) → tỉ lệ thắng 45–55%.
- [x] Không bao giờ cầm 2 vũ khí (1000 thao tác ngẫu nhiên, gồm cả hồi sinh).
- [x] Test v1 "hồi sinh luôn cầm xà beng" **được cập nhật** thành "hồi sinh cầm xà beng hoặc dao" (ghi lý do vào PROGRESS.md).

**DevTools MCP:**
- [x] D: chết rồi hồi sinh 10 lần → `__game.me.weapon` lúc ra xà beng, lúc ra dao; HUD hiện đúng.
- [x] Nhặt súng, bắn hết đạn → về đúng món cận chiến của lượt đó.

---

### Phase 12 — Model nhân vật + hoạt ảnh + chọn nhân vật ở sảnh
**MVP:** người chơi và bot là nhân vật 3D thật có hoạt ảnh (gồm ngồi và chết). Ở sảnh chọn được mẫu nhân vật và màu áo.

**Điều kiện:** bộ tài nguyên đã được duyệt ở Phase 9. Tải đúng các file đã duyệt, ghi `manifest.json` và `CREDITS.md`.

- Tối ưu model trước khi đưa vào game: giảm đa giác, nén texture, gộp hoạt ảnh. Mọi model phải dưới giới hạn ở mục 2.
- Hoạt ảnh gắn với trạng thái từ server:
  - đứng / chạy / đi (theo tốc độ)
  - ngồi / đi khi ngồi (theo `crouch`)
  - nhảy (đang trên không)
  - bắn / đánh gần (theo sự kiện)
  - trúng đạn (giật nhẹ)
  - chết (ngã xuống, nằm đó đến khi hồi sinh)
- Thân trên xoay theo hướng ngắm lên/xuống, để người khác thấy đang ngắm đâu.
- Màu áo đổi được bằng cách tô màu vật liệu, không cần file model riêng cho từng màu.
- **Ở xa thì dùng bản đơn giản (LOD).** Chất lượng "Thấp" thì luôn dùng bản đơn giản.
- **Sảnh:**
  - Khu chọn nhân vật cạnh ô nhập tên: model xoay 3D xem trước, nút ◀ ▶ đổi mẫu, bảng 8 màu áo.
  - Lưu localStorage. Nhận `?char=<id>` trên URL (không bắt buộc).
  - Mobile dọc: khu xem trước thu nhỏ, không đẩy danh sách phòng ra khỏi màn hình.
- `join` gửi `character`, `color`. Bot chọn mẫu và màu ngẫu nhiên.
- Hộp trúng đạn **không đổi theo model**, vẫn dùng hộp chuẩn của vật lý. Model chỉ để nhìn, không ảnh hưởng ai trúng ai.

**`npm test`:**
- [x] `join` với `character` / `color` hợp lệ → `state` trả đúng; không hợp lệ hoặc thiếu → dùng mặc định, không lỗi.
- [x] Mọi mẫu trong `manifest.json` có đủ hoạt ảnh bắt buộc (đọc file .glb, kiểm tra tên hoạt ảnh).
- [x] Mọi file model dưới giới hạn đa giác / dung lượng / texture.
- [x] `CREDITS.md` có đủ nguồn + giấy phép cho mọi file trong `public/assets/`.
- [x] Hộp trúng đạn không đổi khi đổi mẫu nhân vật (bắn cùng một tia vào 2 mẫu khác nhau → cùng kết quả).
- [x] Toàn bộ test v1 + Phase 9–11 vẫn xanh.

**DevTools MCP:**
- [x] Sảnh trên D, P (dọc + ngang), T: khu chọn nhân vật hiện đúng, đổi mẫu / màu được, ảnh chụp.
- [x] Tab D chọn mẫu "nhà khoa học" màu xanh → tab P thấy đúng mẫu và màu đó.
- [x] Ảnh chụp trong trận: nhân vật đang chạy, đang ngồi, đang chết.
- [x] FPS trong phòng đủ 10 nhân vật: D ≥ 55, P/T ≥ 30, A ≥ 25. Không thấp hơn mốc v1 quá 15%.
- [x] Tổng dung lượng tải < 15MB; giả lập 4G: sảnh hiện trong ≤ 3 giây.
- [x] Xóa thử 1 file model (giả lập lỗi) → nhân vật đó hiện hình khối dự phòng, game không hỏng.

---

### Phase 13 — Model vũ khí + hoạt ảnh góc nhìn thứ nhất + hiệu ứng bắn
**MVP:** mọi vũ khí (xà beng, dao, súng lục, súng ổ quay, tiểu liên, shotgun, nỏ / súng bắn tỉa) có model đẹp, có hoạt ảnh trên tay, hiệu ứng bắn rõ ràng.

- Mỗi vũ khí 2 bản:
  - **Bản góc nhìn thứ nhất** (có tay cầm).
  - **Bản nhỏ** cho tay người khác và súng nằm trên đất (súng trên đất xoay chậm + phát sáng nhẹ để dễ thấy).
- Hoạt ảnh góc nhìn thứ nhất:
  - rút vũ khí, đứng yên (thở nhẹ), lắc khi đi
  - bắn / giật
  - **vứt súng khi hết đạn** (súng bay ra khỏi tay), chém xà beng, đâm dao
  - ngồi (hạ súng thấp)
- Hiệu ứng: chớp lửa nòng, **vỏ đạn văng**, vệt đạn, khói nòng, vết đạn trên tường, tia lửa khi trúng kim loại.
- Hiệu ứng dùng **bộ hạt dùng chung, có giới hạn số lượng**, để không làm tụt FPS khi cả phòng xả súng.
- Ống ngắm súng bắn tỉa: khung ống ngắm khi zoom.

**`npm test`:**
- [x] Mọi vũ khí trong `shared/weapons.js` (trừ món chưa làm) có đủ 2 bản model trong `manifest.json`.
- [x] Mọi model vũ khí dưới giới hạn đa giác / dung lượng; có trong `CREDITS.md`.
- [x] Bộ hạt hiệu ứng không vượt giới hạn số lượng khi giả lập 10 người bắn liên tục 30 giây.
- [x] Toàn bộ test v1 + Phase 9–12 vẫn xanh.

**DevTools MCP:**
- [x] D: `__test.teleport` tới từng loại súng → ảnh chụp góc nhìn 1 của từng món; bắn → có chớp lửa + vỏ đạn; bắn hết đạn → có hoạt ảnh vứt súng rồi về đúng món cận chiến.
- [x] Tab khác nhìn thấy đúng súng trên tay người chơi D.
- [x] Bắn tỉa: chuột phải / nút ZOOM → hiện khung ống ngắm.
- [x] FPS khi 10 nhân vật cùng bắn: D ≥ 55, P/T ≥ 30, A ≥ 25.

---

### Phase 14 — Tối ưu hiệu năng + nghiệm thu v2 (vẫn chạy ở máy, CHƯA deploy)
**MVP:** v2 **hoàn tất**: đẹp hơn v1 nhưng vẫn mượt trên điện thoại.

- Đo lại toàn bộ so với mốc Phase 9; tối ưu chỗ tụt FPS nhiều nhất (performance trace của DevTools MCP).
- Kiểm tra lại chế độ chất lượng "Tự động" chọn đúng mức cho máy yếu.
- Load test server như v1 (8 phòng × 10 nhân vật) → server không chậm hơn v1 quá 10% (v2 chủ yếu nặng ở phía client).
- Cập nhật `README.md` (tính năng v2, nguồn tài nguyên) và `CREDITS.md`.

**`npm test`:**
- [x] Load test 8 phòng × 10 nhân vật: mỗi tick < 15ms (như v1).
- [x] Toàn bộ test v1 + v2 xanh.

**DevTools MCP:**
- [x] Bảng so sánh v1.0 ↔ v2 (FPS D/P/A/T, dung lượng tải, thời gian vào sảnh) ghi vào `tests/reports/phase-14.md`.
- [x] Chơi tự động 5 phút trên P và A → không lỗi console, RAM tab không tăng liên tục.

**Kiểm tra tay — NGHIỆM THU v2:** máy tính chạy server, 3–5 người vào `http://IP-máy-tính:3000` cùng Wi-Fi (PC, iPhone, Android, iPad), chơi 15 phút. Danh sách cần soi:
- [x] **Ngồi trên điện thoại:** giữ nút NGỒI có thoải mái không? Nếu khó thì quyết: giữ mặc định "Giữ" hay đổi mặc định sang "Bấm bật-tắt" trên mobile.
- [x] Ngồi nấp sau thùng thấp có tác dụng thật khi đấu súng.
- [x] Xà beng và dao: có ai thấy món nào yếu hẳn không.
- [x] Nhân vật, vũ khí trông đẹp hơn rõ rệt; hoạt ảnh không bị khựng, giật hay trượt chân.
- [x] Chọn nhân vật ở sảnh dễ dùng trên điện thoại.
- [x] iPhone/iPad (Safari): game không tự tải lại trang sau 15 phút (model nặng hơn nên dễ hết bộ nhớ hơn v1), FPS chấp nhận được.

Lỗi tìm được thì sửa trong Phase 14, chạy lại test, rồi nghiệm thu lại.
Bạn xác nhận "**v2 hoàn tất**" thì mới sang Phase 15.

---

### Phase 15 — Deploy v2 lên Azure
**Điều kiện:** Phase 9–14 xanh **và** bạn đã xác nhận "v2 hoàn tất". Phase này **không thêm tính năng**.

- Dùng lại App Service đã có từ v1 (không tạo tài nguyên mới, trừ khi cần nâng gói).
- Gộp nhánh `v2` vào `main`, gắn tag `v2.0`. GitHub Actions tự chạy `npm test` rồi deploy (như v1).
- Báo trước cho người chơi: lúc deploy mọi phòng sẽ bị xóa (giống v1, do không có database).
- **Kế hoạch quay về v1.0** ghi trong `README.md`: deploy lại tag `v1.0` nếu v2 lỗi nặng trên môi trường thật.
- Kiểm tra Azure: dung lượng tải lớn hơn → bật nén (gzip / brotli) cho file `.glb` và `.js`, thêm cache dài hạn cho `public/assets/` (tên file có mã phiên bản để không dính cache cũ).

**Kiểm tra sau deploy:**
- [x] `GET /health` = 200; `GET /assets/manifest.json` = 200, có nén.
- [x] DevTools MCP trên link Azure: D và P vào sảnh, chọn nhân vật, vào phòng, thấy nhau đúng mẫu, ngồi, bắn, hồi sinh với xà beng / dao.
- [x] Giả lập 4G trên link Azure: sảnh hiện ≤ 3 giây.
- [x] 3 phòng × (3 client giả + 7 bot) chạy 5 phút → mượt, CPU App Service < 70%.

**Kiểm tra tay:** gửi link cho 3–5 người (iPhone, Android, iPad, PC) chơi 10 phút.

---

## 5. PROMPT CHẠY MỘT LẦN — v2

Dán nguyên khối dưới đây cho Claude Code (trong thư mục `last-stand`, đã có Chrome DevTools MCP):

```
Bạn là lập trình viên chính của game "LAST STAND". v1.0 đã hoàn tất và deploy.
Giờ làm bản v2 theo project_plan_v2.md. Đọc kỹ CẢ project_plan_v2.md và project_plan.md (v1)
trước khi làm. Luật của v1 vẫn áp dụng, trừ chỗ v2 ghi rõ là thay đổi.

KIỂM TRA TRƯỚC KHI BẮT ĐẦU (mục 0 của plan v2):
- Có tag v1.0, tạo nhánh v2 từ v1.0 và làm trên nhánh đó.
- Gọi thử công cụ Chrome DevTools MCP. Không gọi được → DỪNG và báo tôi.

MỤC TIÊU: Làm lần lượt Phase 9 → Phase 14, rồi Phase 15 (deploy) CHỈ KHI tôi xác nhận "v2 hoàn tất".

VỚI MỖI PHASE N, LÀM ĐÚNG THỨ TỰ:
1. Đọc lại mục Phase N. Chỉ làm phạm vi của Phase N.
2. Viết code + toàn bộ test trong mục "npm test" của Phase N.
3. Viết kịch bản tests/browser/phase-N.md từ mục "DevTools MCP" của Phase N.
4. Chạy `npm test`. Sửa đến khi xanh 100%, gồm toàn bộ test v1 và các phase v2 trước.
5. Bật `TEST_MODE=1 npm start`, chạy tests/browser/phase-N.md bằng Chrome DevTools MCP trên D/P/A/T.
   Ghi PASS/FAIL + ảnh + FPS vào tests/reports/phase-N.md.
6. Có bước FAIL → sửa → chạy lại TỪ BƯỚC 4.
7. Tất cả PASS → cập nhật PROGRESS.md, git commit "Phase N: <tóm tắt>", git tag phase-N, sang phase tiếp.

LUẬT BẮT BUỘC:
- KHÔNG sửa/xóa/skip test cũ hay hạ tiêu chí cho dễ pass. Ngoại lệ duy nhất: test v1 mà v2 cố ý
  đổi luật (ví dụ "hồi sinh luôn cầm xà beng") → cập nhật theo luật mới, ghi lý do vào PROGRESS.md.
  Mọi trường hợp khác tin là test sai → ghi lý do và DỪNG hỏi tôi.
- Không gọi được Chrome DevTools MCP → DỪNG và báo, không bỏ qua bước 5, không tự đánh dấu PASS.
- Tài nguyên (model, texture, âm thanh): CHỈ dùng CC0 hoặc giấy phép tương đương cho phép dùng thương mại,
  đã được tôi duyệt ở Phase 9. Ghi đủ nguồn + giấy phép vào CREDITS.md và manifest.json.
  Không dùng tài nguyên Half-Life/Valve hay tài nguyên rip từ game khác.
- Mọi model phải dưới giới hạn đa giác / texture / dung lượng ở mục 2 của plan v2.
  Thiếu hoặc lỗi model → game vẫn chạy bằng hình khối dự phòng.
- Model chỉ để nhìn: hộp trúng đạn và vật lý vẫn do shared/physics.js quyết định.
- Không thêm thư viện ngoài `ws`, three.js (kể cả GLTFLoader của three.js) nếu chưa hỏi tôi.
- Không tạo tài nguyên Azure mới, không deploy trước Phase 15.
- Một phase sửa quá 5 vòng vẫn không pass → DỪNG, ghi lỗi vào PROGRESS.md và báo tôi.
- Bắt đầu phiên mới thì đọc PROGRESS.md trước và làm tiếp từ phase dở dang.

ĐIỂM DỪNG BẮT BUỘC (chờ tôi trả lời mới làm tiếp):
- Cuối Phase 9: gửi docs/assets_proposal.md, chờ tôi duyệt bộ nhân vật / vũ khí. Chưa duyệt thì không tải tài nguyên.
- Sau Phase 14: chờ tôi nghiệm thu và trả lời đúng câu "v2 hoàn tất".
- Phase 15, trước khi gộp vào main và deploy: báo tôi các bước sẽ làm (merge, tag, deploy, cách quay về v1.0)
  và chờ tôi đồng ý. Không tự đăng nhập Azure hay nhập mật khẩu/khóa thay tôi.

CUỐI MỖI PHASE, BÁO NGẮN: file đã tạo/sửa, kết quả npm test, tóm tắt báo cáo DevTools MCP
(kèm FPS so với mốc v1), và các bước "Kiểm tra tay" (chỉ Phase 14 và 15 có).
```

---

## 6. Kết quả thực hiện (cập nhật 10/12/2026)

Nhánh `v2` tách từ tag `v1.0` (= `main` HEAD `79a044c`). Mỗi phase có commit + tag `phase-N`; báo cáo ở `tests/reports/phase-N.md`, nhật ký chi tiết ở `PROGRESS.md`.

| Phase | Trạng thái | Commit | npm test | FPS (mốc v1 = 120) |
|---|---|---|---|---|
| 9 | ✅ | `7581f61` | 97/97 | D/P/A/T 120 |
| 10 | ✅ | `9bdbba1` | 104/104 | D 120, P 120, A 116–120, T 120 |
| 11 | ✅ | `8b43554` | 110/110 | P 120, A 111–120, T 120 |
| 12 | ✅ | `e385f9c` | 115/115 | D/P/T 120, A ~103 (v1.0 cùng phiên ~106) |
| 13 | ✅ | `36fa19a`, `44d02bd` | 120/120 | D/P/T 120, A 119 (10 người cùng bắn) |
| 14 | ✅ nghiệm thu "v2 hoàn tất" | `24d4c40`, `84b0b18` | 120/120 | D/P/T 120, A ~114–118 (v1.0 cùng phiên ~117) |
| 15 | ✅ đã deploy, chờ kiểm tra tay | `75ff58e` (tag `v2.0`) | 123/123 | D 104–120 trên Azure; CPU App Service ≤ 64% |

**Đã làm theo từng phase:**
- **Phase 9:** GLTFLoader r187 (+ `BufferGeometryUtils`, `SkeletonUtils`) ở `public/vendor/addons/`; `public/assets/manifest.json`, `CREDITS.md`; bộ nạp `public/js/assets.js` (nạp sau khi sảnh hiện, lỗi → hình khối v1). Thêm nén gzip file tĩnh ở server vì sảnh v1.0 trên 4G mất 3,5 giây. Đề xuất tài nguyên `docs/assets_proposal.md`, người dùng duyệt phương án A.
- **Phase 10:** ngồi bằng **Ctrl hoặc C** (khóa bàn phím khi toàn màn hình vì Ctrl+W đóng tab), nút NGỒI trên mobile, cài đặt Giữ / Bấm bật-tắt (mặc định Giữ). Hộp trúng đạn và bù độ trễ theo tư thế; tốc độ ngồi 3 m/s; không nhảy khi ngồi. Map lab thêm 6 thùng / tường thấp 1,1 m và 2 lối chui cao 1,3 m. Bot ngồi nấp khi đấu súng gần vật cản thấp hoặc máu < 35. Tầm mắt đứng 1,6 → 1,65 m.
- **Phase 11:** dao (16 sát thương, tầm 1,5 m, 320 ms/nhát, đâm sau lưng ×2 khi góc > 120°); server chia 50/50 xà beng / dao mỗi lượt; giả lập 500 trận: dao thắng 50,2%. HUD có biểu tượng 🔧 / 🔪. Sửa bot bị kẹt. Test v1 "hồi sinh cầm xà beng" cập nhật theo luật mới.
- **Phase 12:** 5 mẫu nhân vật CC0 của Quaternius (Lính, Nhà khoa học, Bảo vệ, Công nhân, Thường dân), hoạt ảnh dùng chung `characters/anims.glb`: đứng, đi, chạy, ngồi, bắn, chém, trúng đạn, chết. Màu áo tô theo vật liệu (8 màu). Sảnh có khu xem trước xoay 3D, ◀ ▶, bảng màu, `?char=<id>`. Script `scripts/prep-characters.js`.
- **Phase 13:** model súng CC0 (Quaternius, poly.pizza) cho dao, súng lục, súng ổ quay, tiểu liên, shotgun, súng bắn tỉa; xà beng và tay góc nhìn 1 dựng bằng code, ống tay theo màu áo. Bản nhỏ ≤ 800 tam giác (giảm đa giác bằng `cluster` tự viết). Hoạt ảnh rút súng, thở, lắc khi đi, giật, vứt súng, chém, đâm, hạ súng khi ngồi; khung ống ngắm. Hiệu ứng vỏ đạn / khói / tia lửa dùng chung 1 bộ hạt tối đa 200. Script `scripts/prep-weapons.js`.
- **Phase 14:** so v1.0 ↔ v2 cùng phiên: FPS và CPU mỗi khung ngang nhau; tải tới sảnh 480 KB (v1.0: 2.255 KB); sảnh trên Fast 4G 1,7 s (v1.0: 3,5 s); tổng tài nguyên 1,7 MB; server chậm hơn 7,9% (giới hạn 10%). Chơi tự động 5 phút trên P và A: 0 lỗi console, RAM không tăng liên tục. Thêm `scripts/bench-server.js`, móc test `__game.quality`, README phần v2.

**Chỗ khác plan gốc (đều được người dùng duyệt):**
- Giới hạn đa giác nhân vật **11.000 tam giác** (plan: 5.000), vì gói nhân vật đã duyệt nặng hơn.
- Ngồi trên PC: Ctrl **hoặc C**.
- Model 3D theo chất lượng (thay cho LOD trong Phase 12): **Cao** = mọi nhân vật là 3D; **Trung bình** = trong 30 m và trong khung nhìn; **Thấp** = hình khối; **Tự động** = máy mạnh bắt đầu ở Cao, máy yếu (cảm ứng / ≤ 4 nhân) ở Trung bình, FPS thấp thì hạ model một bậc trước rồi mới hạ độ phân giải.
- Nén gzip làm ở server ngay từ Phase 9, nên Phase 15 chỉ còn cần cache dài hạn cho `public/assets/`.
- Sửa thêm lỗi có từ v1.0: chế độ Tự động không còn hạ độ phân giải khi tab bị trình duyệt hạ tốc (giây có khung dừng > 600 ms không tính).

**Lưu ý môi trường:** load test server (8 phòng × 10) trên máy dev cần Windows ở chế độ nguồn High performance; ở Balanced, đồng hồ hẹn giờ không đều nên test hay trượt (cả ở commit cũ).

**Nghiệm thu tay:** người dùng xác nhận "v2 hoàn tất" ngày 10/12/2026. Nút NGỒI trên mobile giữ mặc định "Giữ".

**Phase 15:** cache dài hạn cho model (`?v=<mã nội dung>` trong manifest, server cache 1 năm); README mục 8 "Quay về v1.0"; `main` fast-forward lên v2, tag `v2.0`; deploy bằng `az webapp deploy` (repo không có git remote nên GitHub Actions không chạy). Sau deploy: health, nén, cache, 2 tab thấy đúng mẫu/màu, ngồi, hồi sinh xà beng/dao, sảnh 1,86 s trên Fast 4G, 3 phòng × 10 trong 5 phút CPU ≤ 64%.
