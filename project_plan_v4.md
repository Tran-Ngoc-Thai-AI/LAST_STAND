# PROJECT PLAN v4 — LAST STAND (sửa lỗi máy tính bảng và phím bảng điểm sau v3)

> Tài liệu cho Claude Code thực hiện bản **v4**. Đi kèm `project_plan.md` (v1), `project_plan_v2.md` (v2), `project_plan_v3.md` (v3), **không thay thế** các file đó.
> Đánh số phase tiếp theo v3: **Phase 23 → Phase 27**.
> **Cổng qua phase (giống v1–v3):** `npm test` xanh 100% **và** báo cáo Chrome DevTools MCP đạt hết, **có cả máy tính bảng (T)** → mới sang phase kế tiếp.
> **Chạy tự động** Phase 23 → Phase 25. Chỉ dừng chờ tôi ở các điểm ghi ⛔.

---

## 0. Điều kiện bắt đầu

- [ ] v3 đã deploy, có tag `v3.0`. Làm trên nhánh mới `v4` tách từ `main` (`main` = `v3` = tag `phase-22`).
- [ ] Bốn công cụ phải gọi được: **codebase memory MCP**, **Chrome DevTools MCP**, **Context7 MCP**, ponytail (skill). Thiếu cái nào thì DỪNG và báo.
- [ ] **Index codebase bằng codebase memory MCP TRƯỚC khi đọc hay sửa code** (mục 4).
- [ ] Luật v1, v2, v3 vẫn áp dụng, **trừ những chỗ v4 ghi rõ là thay đổi** (mục 2).

---

## 1. Phạm vi v4 (lỗi báo ngày 11/12/2026)

v3 chỉ được người dùng thử trên **PC và điện thoại**, chưa thử **máy tính bảng (tablet) thật**. Khi thử tablet phát hiện:

| # | Lỗi / yêu cầu | Thiết bị | Loại |
|---|---|---|---|
| 1 | **Nút NGỒI sai vị trí** | Tablet | 🔴 Lỗi |
| 2 | **Vẫn còn nút BẮN** (v3 đã bỏ) | Tablet | 🔴 Lỗi |
| 3 | **Không thấy model 3D** | Tablet | 🔴 Lỗi nghiêm trọng |
| 4 | Bấm **Tab** để xem bảng điểm thì **lại bật ra menu** | PC (bàn phím) | 🔴 Lỗi |
| 5 | **Dời phím xem bảng điểm sang `~`** (phím `` ` `` / `~`, dưới Esc) | PC (bàn phím) | Đổi điều khiển |

### Phân tích ban đầu (AI làm khi viết plan, 11/12/2026 — cần xác nhận ở Phase 23)

- **Tablet giả lập trên link Azure v3 chạy đúng:** Chrome DevTools giả lập iPad 1180×820, user-agent Safari iPadOS ("Macintosh"), cảm ứng → không có nút BẮN, nút NGỒI ở góc dưới phải (x 1088, y 728), 31/31 model 3D, nhân vật vẽ model, 120 FPS. Code v3 hiện tại **không có** `#btn-fire` ở bất kỳ file nào.
- → **Giả thuyết chính (H1): tablet thật đang chạy code cũ v2**, vì cả 3 triệu chứng #1–#3 đúng là lỗi của v2 (v2 còn nút BẮN, NGỒI lệch dưới BẮN, mức chất lượng tự động trên máy cảm ứng vẽ hình khối). Nguyên nhân có thể:
  - Tab trình duyệt trên tablet mở từ trước khi deploy v3 và chưa tải lại, hoặc được khôi phục từ **back/forward cache**. Theo MDN (tra qua Context7): `Cache-Control: no-cache` **không bảo đảm** trình duyệt kiểm tra lại khi điều hướng lịch sử / bfcache. Server hiện gửi `no-cache` nhưng **không có `ETag` / `Last-Modified`**.
  - Trang được "Thêm vào màn hình chính" (chạy như app) giữ bản cũ.
  - Hiện **không có cách nào biết** máy đang chạy bản nào: game không hiện số phiên bản.
- **Giả thuyết phụ (phải loại trừ bằng máy thật):**
  - H2: tablet thật không có WebGL 2 (iPad iOS < 15). three.js r187 chỉ chạy WebGL 2 (Context7: "WebGL 1 is not supported since r163") → v3 hiện thông báo "không hỗ trợ WebGL 2", không phải "không thấy 3D" lặng lẽ. Nếu đúng H2 thì #3 là giới hạn đã biết (ghi ở `ideas_v4.md`), phải hỏi tôi trước khi hạ three.js.
  - H3: bố cục nút sai ở kích thước tablet chưa test (dọc / ngang, 768×1024, 800×1280, 1024×1366, thanh địa chỉ Safari iPad, Split View / Slide Over) — `layoutButtons` mới được test với 3 kích thước P / A / T ngang.
  - H4: tablet bật "Yêu cầu trang web cho máy tính" khiến nhận dạng thiết bị sai (`pointer: coarse` sai, có chuột / bàn phím rời).
- **Lỗi Tab → menu (#4):** `public/js/input-desktop.js` bỏ qua sự kiện **lặp phím** (`if (e.repeat …) return;`) **trước** khi gọi `e.preventDefault()` cho Tab → giữ Tab lâu, các sự kiện lặp không bị chặn → trình duyệt chuyển focus sang nút khác. Cần tái hiện để xác nhận đường đi tới menu (mất khóa chuột → `pointerlockchange` → `openMenu()`, hoặc focus rơi vào nút ☰). Cũng có thể do trình duyệt / hệ điều hành dùng Tab (Alt+Tab, Safari iPad có bàn phím rời).

---

## 2. Thay đổi luật so với v1 / v2 / v3

**Phím bảng điểm (thay luật v1 "giữ Tab"):**
- **Giữ phím `~`** (`KeyboardEvent.code === 'Backquote'`, phím vật lý dưới Esc — không phụ thuộc kiểu bàn phím, Context7 / MDN) để xem bảng điểm, thả ra thì ẩn.
- **Tab không còn làm gì trong trận**: chặn mặc định của trình duyệt cho **mọi** sự kiện Tab trong trận (cả sự kiện lặp phím), để không chuyển focus và không mở menu. Ngoài trận (sảnh, ô nhập tên / mật khẩu) Tab vẫn chuyển ô như bình thường.
- Nút 🏆 trên cảm ứng giữ nguyên. Dòng hướng dẫn phím (màn hình "bấm để chơi", menu) đổi "Tab" → "~".

**Phiên bản (mới):**
- Mỗi bản deploy có **mã phiên bản** (tag git, ví dụ `v4.0`, hoặc commit ngắn). Hiện ở góc sảnh và trong màn hình chẩn đoán `?debug=1`, gửi kèm trong log máy thật.
- **Client cũ tự tải lại**: khi kết nối (cả lúc kết nối lại và khi trang được khôi phục từ bfcache — sự kiện `pageshow` có `persisted`), nếu phiên bản server khác phiên bản client → tải lại trang. Mỗi lần deploy mọi phòng đã bị xóa nên tải lại không làm mất gì thêm.
- File tĩnh có `ETag` hoặc `Last-Modified` để `no-cache` kiểm tra lại đúng cách (MDN).

**Test máy tính bảng (thay mục 3 v3):** máy tính bảng là **thiết bị bắt buộc** ở **mọi** phase, không được bỏ (v3 Phase 19–20 có bước chỉ test D / P).

---

## 3. Cách test

- `npm test`: unit + integration, gồm test v1 + v2 + v3.
  - Test bị v4 cố ý đổi luật (phím Tab → `~`) → **cập nhật theo luật mới**, ghi từng test + lý do vào `PROGRESS.md`. Ngoài ra không sửa, xóa, skip test cũ.
- Chrome DevTools MCP — ma trận thiết bị v4:

| Mã | Thiết bị | Giả lập |
|---|---|---|
| D | PC | 1920×1080 |
| P | Điện thoại ngang | `844x390x3,mobile,touch,landscape` |
| A | Android yếu | `915x412x2.625,mobile,touch,landscape`, CPU ×4 |
| **T** | **iPad ngang** | `1180x820x2,mobile,touch,landscape` + user-agent Safari iPadOS (`Macintosh … Version/17 Safari`) |
| **TP** | **iPad dọc** | `820x1180x2,mobile,touch` + user-agent Safari iPadOS |
| **TA** | **Tablet Android** | `1280x800x2,mobile,touch,landscape` + user-agent Chrome Android tablet |

  - Chỉ chụp ảnh ở bước FAIL và bước cuối mỗi thiết bị.
  - **Mỗi kịch bản phải kiểm có nút BẮN không, vị trí nút NGỒI, số model đã tải, số nhân vật vẽ hình khối** trên T / TP / TA.
- **Giả lập không thay được máy thật** (bài học v2, v3). Phase 23 và 26 bắt buộc thử trên tablet thật bằng `?debug=1`.

---

## 4. Bước 0 — Chuẩn bị công cụ (bắt buộc đầu mỗi thread)

1. **Ponytail** mức full: chỉ áp dụng cho cách viết code, không cắt tính năng, test, báo cáo, điểm dừng.
2. **Codebase memory MCP:** **index toàn bộ codebase trước tiên**; tra index trước khi tìm hiểu code; đọc nội dung thật của file trước khi sửa; **cập nhật index sau mỗi commit phase**.
3. **Context7 MCP:** tra tài liệu **trước khi** viết code dùng API trình duyệt / thư viện (three.js, `KeyboardEvent`, Pointer Lock, `visualViewport`, `pageshow` / bfcache, HTTP cache). Không có kết quả thì ghi rõ đã không kiểm được gì.
4. **Chrome DevTools MCP:** gọi thử 1 công cụ.

Báo ngắn kết quả 4 mục. Thiếu / lỗi MCP nào → **DỪNG và báo**.

---

## 5. Các phase

| Phase | Kết quả |
|---|---|
| 23 | ⛔ Chẩn đoán tablet: mã phiên bản, tự tải lại khi lệch phiên bản, **xác định nguyên nhân gốc trên tablet thật** |
| 24 | Sửa lỗi tablet: nút NGỒI, nút BẮN, 3D (theo nguyên nhân gốc Phase 23) |
| 25 | Bảng điểm: phím `~`, Tab không mở menu |
| 26 | ⛔ Nghiệm thu v4 trên máy thật (PC, điện thoại, **tablet**) |
| 27 | ⛔ Deploy v4 lên Azure |

---

### Phase 23 — ⛔ Chẩn đoán lỗi tablet (phiên bản + máy thật)
**MVP:** biết chắc tablet thật đang chạy bản nào, và nguyên nhân gốc của lỗi #1–#3.

- Mã phiên bản: server đọc từ biến môi trường / file tạo lúc `npm run zip` (tag git hoặc commit ngắn; chạy ở máy = `dev`). Trả trong `/health` (dạng JSON hoặc header) và trong gói chào khi vào phòng. Hiện ở sảnh (chữ nhỏ góc dưới) và màn hình chẩn đoán; thêm vào log `/api/client-log`.
- Client tự tải lại khi phiên bản server khác client (lúc kết nối, kết nối lại, `pageshow` có `persisted`). Chống vòng lặp tải lại: tối đa 1 lần / 30 giây (ghi `sessionStorage`).
- File tĩnh có `ETag` (hoặc `Last-Modified`), trả `304` khi trùng.
- Chạy `TEST_MODE=1 npm start` ở máy, gửi tôi link `http://IP-máy:3000/?debug=1&name=Test`.
- **⛔ DỪNG chờ tôi mở link trên tablet thật** (và mở lại link Azure cũ trên tablet đó để so). Trong lúc chờ đọc `logs/client-*.jsonl`: UA, kích thước màn hình / `visualViewport`, `pointer: coarse`, `maxTouchPoints`, WebGL 2 có không, GPU, mức chất lượng, số model, số hình khối, vị trí các nút, phiên bản.
- Ghi nguyên nhân gốc từng lỗi #1–#3 vào `PROGRESS.md` (H1 / H2 / H3 / H4 hay nguyên nhân khác) **trước khi sửa**.

**`npm test`:**
- [ ] `/health` có phiên bản; gói chào có phiên bản; chạy ở máy là `dev`.
- [ ] Hàm so phiên bản: khác → tải lại; giống → không; đã tải lại < 30 giây trước → không tải lại nữa.
- [ ] File tĩnh có `ETag`; gửi `If-None-Match` trùng → `304`, nội dung đổi → `200`.
- [ ] Log máy thật có phiên bản, không có tên người chơi / mật khẩu (luật v3 giữ nguyên).

**DevTools MCP:**
- [ ] D, P, T, TP, TA: sảnh hiện phiên bản; `?debug=1` hiện phiên bản.
- [ ] T: mở trang với server phiên bản A, khởi động lại server phiên bản B → trang tự tải lại, chạy bản B (ảnh).
- [ ] T, TP, TA: chạy kịch bản kiểm nút / 3D (mục 3) trên bản hiện tại.

---

### Phase 24 — Sửa lỗi tablet: nút NGỒI, nút BẮN, 3D
**MVP:** trên tablet thật (iPad và Android, cả ngang lẫn dọc): không có nút BẮN, nút NGỒI đúng chỗ và dễ bấm, nhân vật / súng / vật phẩm đều là model 3D.

- Sửa đúng nguyên nhân gốc tìm ở Phase 23:
  - H1 (bản cũ): đã giải quyết bằng tự tải lại ở Phase 23 → kiểm lại trên tablet thật có còn lỗi nào của chính v3 không.
  - H3 (bố cục): `layoutButtons` phải đúng với mọi kích thước tablet, cả dọc, cả khi Safari iPad có thanh địa chỉ / thanh tab, Split View 1/2 và 1/3; nút cỡ hợp với màn lớn (không bé xíu ở góc, không che tầm nhìn).
  - H4 (nhận dạng sai): nhận dạng máy cảm ứng dựa trên `maxTouchPoints` / `pointer: coarse` / sự kiện chạm đầu tiên, không dựa user-agent; tablet có bàn phím / chuột rời thì chuyển qua lại như PC ↔ cảm ứng hiện có.
  - H2 (không có WebGL 2): **không tự hạ three.js** — báo tôi, ghi `ideas_v4.md` (luật v3: không thêm / đổi thư viện nếu chưa hỏi).
- Mức chất lượng tự động trên tablet: vẫn luôn vẽ model 3D (luật Phase 17).

**`npm test`:**
- [ ] `layoutButtons` với tablet: 768×1024, 1024×768, 820×1180, 1180×820, 1024×1366, 1366×1024, 800×1280, 1280×800, Split View (≈ 507×820, 678×820) — có / không safe-area: mọi nút nằm trong màn hình, không chồng nhau, NGỒI ở góc dưới phải, không nút nào nằm ở nửa trái (joystick).
- [ ] Không có `#btn-fire` / nhãn BẮN trong mọi file HTML / JS / CSS (đã có ở v3, giữ).
- [ ] Mọi mức chất lượng trên thiết bị cảm ứng màn lớn đều vẽ model (mở rộng test Phase 17).

**DevTools MCP:**
- [ ] T, TP, TA: không có nút BẮN; NGỒI ở góc dưới phải trong `visualViewport`; chạm NGỒI rồi kéo joystick → ngồi đi được; chạm nửa phải → bắn 1 phát; kéo → chỉ ngắm.
- [ ] T, TP, TA: 31/31 model, 0 nhân vật vẽ hình khối; FPS ≥ 30 (ảnh mỗi thiết bị).
- [ ] D, P, A: chạy lại kịch bản Phase 18 → không hỏng.

---

### Phase 25 — Bảng điểm: phím `~`, Tab không mở menu
**MVP:** giữ `~` xem bảng điểm; bấm hay giữ Tab trong trận không làm gì (không mở menu, không mất khóa chuột).

- Tái hiện lỗi Tab → menu trước (DevTools: giữ Tab có lặp phím; Tab khi đang khóa chuột; Alt+Tab) → ghi nguyên nhân gốc vào `PROGRESS.md` → rồi mới sửa.
- `Backquote` giữ = bảng điểm. Tab: `preventDefault` cho cả sự kiện lặp, chỉ trong trận, không chặn khi đang gõ ô nhập.
- Đổi chữ hướng dẫn phím ở màn "bấm để chơi", menu, README.
- Lưu ý bộ gõ tiếng Việt (Unikey / EVKey): dùng `e.code` (phím vật lý) nên không bị đổi ký tự; kiểm lại khi bộ gõ đang bật.

**`npm test`:**
- [ ] Test v1 / v2 về "giữ Tab hiện bảng điểm" → đổi thành `Backquote` (ghi PROGRESS).
- [ ] Giữ `Backquote` → `look.score = true`; thả → `false`; mất focus → `false`.
- [ ] Sự kiện Tab (cả `repeat: true`) trong trận → bị chặn mặc định, `look.score` không đổi; Tab trong ô nhập → không bị chặn.

**DevTools MCP:**
- [ ] D: khóa chuột, giữ `~` 2 giây → bảng điểm hiện, thả → ẩn, vẫn khóa chuột, menu không mở.
- [ ] D: giữ Tab 2 giây (có lặp phím) → không mở menu, vẫn khóa chuột, focus không rời canvas.
- [ ] D: ở sảnh, Tab vẫn chuyển giữa các ô nhập.
- [ ] T (bàn phím rời giả lập): `~` hiện bảng điểm.

---

### Phase 26 — ⛔ Nghiệm thu v4 trên máy thật (chạy ở máy, CHƯA deploy)
**MVP:** v4 hoàn tất trên **PC, điện thoại và tablet thật**.

- AI chạy toàn bộ test (v1 → v4), so FPS / dung lượng với mốc cuối v3 (D 120 · P 120 · A 62,8 · T 120; sảnh 488 KB), ghi `tests/reports/phase-26.md`.
- AI chuẩn bị link `http://IP-máy:3000/?debug=1` và **DỪNG chờ tôi nghiệm thu**; trong lúc chờ đọc `logs/client-*.jsonl`.

**Kiểm tra tay:**
- [ ] **Tablet (iPad / Android), ngang và dọc:** không có nút BẮN, nút NGỒI đúng chỗ, thấy 3D đầy đủ (chẩn đoán: 0 lỗi, 0 hình khối), đúng phiên bản.
- [ ] Điện thoại: mọi thứ của v3 vẫn đúng.
- [ ] PC: giữ `~` xem bảng điểm; Tab không mở menu.
- [ ] Mở tab cũ (bản trước) trên tablet → tự tải lại lên bản mới.

Tôi xác nhận "**v4 hoàn tất**" thì mới sang Phase 27.

---

### Phase 27 — ⛔ Deploy v4 lên Azure
Giống Phase 22 v3:
- Dùng App Service đã có (`last-stand-7k3q`). Gộp `v4` vào `main`, tag `v4.0`, `npm test` ở máy rồi `npm run zip` + `az webapp deploy` (repo không có git remote / GitHub Actions). Mã phiên bản `v4.0` phải nằm trong zip.
- `/api/client-log` vẫn tắt trên Azure.
- `README.md` ghi cách quay về `v3.0`.
- **Trước khi gộp và deploy: báo tôi các bước và chờ đồng ý.** Không tự đăng nhập Azure hay nhập mật khẩu / khóa.

**Kiểm tra sau deploy:** `/health` = 200 và đúng phiên bản `v4.0`; `/api/client-log` = 404; DevTools MCP trên link Azure với **D, P, T, TP**: sảnh hiện `v4.0` → vào phòng → thấy 3D, không có nút BẮN, NGỒI đúng chỗ, chạm để bắn, `~` xem bảng điểm (D). Tablet đang mở bản v3 → tự tải lại lên v4.

---

## 6. Câu hỏi cần chốt (có mặc định, không chốt thì AI làm theo mặc định)

| # | Câu hỏi | Mặc định nếu không trả lời |
|---|---|---|
| Q1 | Bảng điểm: **chỉ `~`**, hay **cả `~` lẫn Tab** (sửa Tab không mở menu nhưng vẫn giữ)? | Chỉ `~`; Tab không làm gì trong trận |
| Q2 | Có hỗ trợ **tablet dọc** không? | Có (bố cục nút đúng cả dọc lẫn ngang) |
| Q3 | Khi phát hiện bản mới: **tự tải lại ngay** hay **hiện thông báo "Có bản mới — Tải lại"** để người chơi bấm? | Tự tải lại ngay (mỗi lần deploy phòng đã bị xóa) |
| Q4 | Nếu tablet thật không có WebGL 2 (H2): **hạ three.js về r162** (hỏi thêm thư viện) hay **giữ thông báo không hỗ trợ**? | Giữ thông báo, ghi `ideas_v4.md`, hỏi tôi |

---

## 7. PROMPT CHẠY MỘT LẦN — v4

Dán nguyên khối dưới đây vào **thread mới** trong tab Code của Claude Desktop (project `last-stand`):

```
Bạn là lập trình viên chính của game "LAST STAND". v3.0 đã deploy. Giờ làm bản v4 theo project_plan_v4.md.

BƯỚC 0 — CHUẨN BỊ CÔNG CỤ (làm trước mọi việc khác, đúng mục 4 của plan v4):
1. Bật ponytail mức full. Chỉ áp dụng cho cách viết code, KHÔNG được cắt bớt tính năng, test,
   báo cáo hay điểm dừng của plan.
2. Codebase memory MCP: INDEX TOÀN BỘ CODEBASE TRƯỚC TIÊN. Tra index trước khi tìm hiểu code,
   chỉ mở đúng file cần; đọc nội dung thật của file trước khi sửa; cập nhật index sau mỗi commit phase.
3. Context7 MCP: tra tài liệu trước khi viết code dùng API trình duyệt / thư viện.
4. Gọi thử Chrome DevTools MCP.
Báo ngắn kết quả 4 mục. Thiếu / lỗi MCP nào → DỪNG và báo tôi.

SAU BƯỚC 0: đọc project_plan_v4.md, tra project_plan_v3.md (mục 8: thực tế v3) khi cần. Luật v1–v3 vẫn áp dụng
trừ chỗ v4 ghi rõ là thay đổi (mục 2 plan v4). Câu hỏi mục 6: dùng câu trả lời tôi đã ghi (nếu có), không có thì mặc định.

MỤC TIÊU: Phase 23 (DỪNG chờ tôi thử tablet thật), rồi TỰ ĐỘNG Phase 24 → 25, sau đó Phase 26 (dừng chờ nghiệm thu)
và Phase 27 (dừng chờ đồng ý deploy).

VỚI MỖI PHASE N:
1. Đọc lại mục Phase N. Chỉ làm phạm vi của Phase N.
2. Viết code + toàn bộ test trong mục "npm test" của Phase N.
3. Viết tests/browser/phase-N.md từ mục "DevTools MCP" của Phase N.
4. Chạy `npm test`, sửa đến khi xanh 100% (gồm test v1, v2, v3 và các phase v4 trước).
5. Bật `TEST_MODE=1 npm start`, chạy tests/browser/phase-N.md bằng Chrome DevTools MCP trên D/P/A/T/TP/TA
   (đúng thiết bị phase yêu cầu; T BẮT BUỘC). Chỉ chụp ảnh ở bước FAIL và bước cuối mỗi thiết bị.
   Ghi PASS/FAIL + FPS vào tests/reports/phase-N.md.
6. FAIL → sửa → chạy lại TỪ BƯỚC 4.
7. PASS hết → cập nhật PROGRESS.md, commit "Phase N: <tóm tắt>", tag phase-N, CẬP NHẬT INDEX codebase memory,
   cập nhật mục 8 "Thực tế thực hiện" của project_plan_v4.md, rồi sang phase tiếp.

LUẬT BẮT BUỘC:
- Không sửa/xóa/skip test cũ. Ngoại lệ duy nhất: test mà v4 cố ý đổi luật (phím Tab → ~) → cập nhật,
  ghi từng test + lý do vào PROGRESS.md.
- Mọi lỗi: tìm NGUYÊN NHÂN GỐC trước (trên máy thật nếu giả lập không tái hiện được), ghi PROGRESS.md, rồi mới sửa.
- Không thêm thư viện ngoài `ws` và three.js (kể cả addon, kể cả đổi phiên bản three.js) nếu chưa hỏi tôi.
- /api/client-log chỉ bật ở máy dev, tắt trên Azure; không ghi tên người chơi hay mật khẩu vào log.
- Không tạo tài nguyên Azure mới, không deploy trước Phase 27.
- Một phase sửa quá 5 vòng vẫn không pass → DỪNG, ghi lỗi vào PROGRESS.md và báo tôi.
- Bắt đầu thread mới: làm BƯỚC 0, rồi đọc PROGRESS.md và làm tiếp từ phase dở dang.

ĐIỂM DỪNG BẮT BUỘC:
- Phase 23: chuẩn bị link ?debug=1, DỪNG chờ tôi mở trên tablet thật; đọc logs/client-*.jsonl để tìm nguyên nhân gốc.
- Phase 26: DỪNG chờ tôi nghiệm thu trên máy thật và trả lời đúng câu "v4 hoàn tất".
- Phase 27: trước khi gộp vào main và deploy, báo các bước và chờ tôi đồng ý.

CUỐI MỖI PHASE, BÁO NGẮN: file đã sửa, kết quả npm test, tóm tắt báo cáo DevTools MCP (FPS so với mốc cuối v3),
và nguyên nhân gốc của lỗi đã sửa (nếu có).
```

---

## 8. Thực tế thực hiện

_(AI cập nhật sau mỗi phase: commit / tag, `npm test`, việc đã làm, nguyên nhân gốc, chỗ làm khác plan.)_

### Phase 23 — tag `phase-23`
- `npm test` 160/160. DevTools D/P/T/TP/TA PASS; T / TP / TA 120 FPS.
- Phiên bản: `APP_VERSION` → file `VERSION` trong zip (`scripts/zip.js`, `git describe --tags --match "v*"`) → `dev`. Ở header `X-App-Version` của `/health` (thân vẫn `ok`), `init.version`, chữ góc sảnh, `?debug=1`, log.
- Tự tải lại khi `init` / `pageshow` thấy bản server khác; tối đa 1 lần / 30 giây; `sessionStorage` lỗi thì không tải lại.
- ETag theo nội dung (bản gzip có ETag riêng), 304 khi trùng.
- **Nguyên nhân gốc #1–#3: H1** — tab Chrome trên tablet Samsung giữ bản cũ; mở bản mới thì hết cả 3 lỗi.
- Khác plan: `/health` dùng header thay vì JSON (test cũ cần thân `ok`). Người dùng mở link không có `?debug=1` nên không có log thiết bị.

### Phase 24 — tag `phase-24`
- `npm test` 163/163. DevTools T/TP/TA/P/A/D PASS; FPS T / TP / TA / P / D 120, A 43–54 khi bắn.
- Lỗi #1–#3: nguyên nhân H1 đã sửa ở Phase 23, tablet thật hết lỗi.
- Lỗi mới do test phát hiện (H3): Split View hẹp + cỡ nút lớn → NHẢY lấn vùng joystick; `layoutButtons` thêm giới hạn cỡ theo chiều rộng.
- Thêm test: bố cục 13 kích thước tablet × 3 safe-area × 3 cỡ nút; không có BẮN ở mọi file client; mọi mức chất lượng trên tablet vẽ model; nhận dạng cảm ứng không dùng user-agent.

### Phase 25 — tag `phase-25`
- `npm test` 167/167. DevTools D (25.1–25.3) và T + bàn phím (25.4) PASS.
- **Nguyên nhân gốc #4:** sự kiện Tab lặp bị bỏ qua trước `preventDefault` → focus rời trang (trong trận không có phần tử nào nhận focus) → mất khóa chuột → `openMenu()`. Đã tái hiện bằng Tab thật trước khi sửa.
- Giữ `~` (`Backquote`) = bảng điểm; Tab bị chặn trong trận (cả lặp phím), sảnh / menu / ô nhập vẫn dùng Tab bình thường. Chữ hướng dẫn: màn bấm để chơi, menu, README.
- Test cũ cập nhật: `tests/browser/phase-3.md` 3.5 (Tab → `~`). Chưa thử bàn phím thật với Unikey / EVKey (để Phase 26).

### Phase 26 — tag `phase-26`
- `npm test` 167/167. FPS D/P/T/TP/TA 120; A ~49 (đo xen kẽ với v3.0 cùng phiên: 33–70, không chậm hơn; mốc v3 62,8 đo ở chế độ nguồn High performance). Tải tới sảnh 491 KB (v3 488 KB).
- Log tablet thật (Samsung, Chrome 158, Mali-G57, WebGL 2): 31/31 model, không có nút BẮN, NGỒI đúng góc, 61 FPS, 0 lỗi → xác nhận H1.
- Người dùng nghiệm thu: "v4 hoàn tất".

### Phase 27 — tag `v4.0` / `phase-27`
- README thêm cách quay về `v3.0`. Gộp `v4` vào `main` (fast-forward), tag `v4.0`, `npm test` 167/167, `npm run zip` (VERSION `v4.0`), `az webapp deploy` lên `last-stand-7k3q` (không tạo tài nguyên mới).
- Lần đầu Azure CLI đăng nhập nhầm tài khoản (không có `last-stand-rg`) → dừng, người dùng `az login` lại.
- Sau deploy: `/health` 200 + `X-App-Version: v4.0`; `/api/client-log` 404; DevTools D/P/T/TP: sảnh `v4.0`, 31/31 model, không nút BẮN, NGỒI góc dưới phải, chạm bắn, `~` bảng điểm, Tab không mở menu; 120 FPS.
- Giới hạn: tab còn mở bản v3 phải tải lại tay một lần (v3 chưa có kiểm tra phiên bản).
