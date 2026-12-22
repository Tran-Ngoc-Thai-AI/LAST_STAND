# PROGRESS — LAST STAND

Kế hoạch: `project_plan.md`. Phiên mới: đọc file này trước, làm tiếp phase đang dở.

Ghi chú môi trường:
- Node >= 22 (`npm test` dùng glob của `node --test`; Node 20 đã hết hỗ trợ từ 04/2026).
- Test trình duyệt chạy bằng Chrome DevTools MCP (server "chrome-devtools" trong .mcp.json ở thư mục gốc), Chrome có GPU thật trên máy Windows. Trước khi chụp ảnh, gọi resize_page đúng kích thước thiết bị (cửa sổ nhỏ hơn khung giả lập thì ảnh bị lặp ô).

| Phase | Trạng thái | Ngày | npm test | DevTools | FPS |
|---|---|---|---|---|---|
| 0 | ✅ Xong | 2026-12-08 | 5/5 | Chrome DevTools MCP: D/P/T PASS (9 bước) | — |
| 1 | ✅ Xong | 2026-12-08 | 15/15 | Chrome DevTools MCP: D/P/A/T PASS (23 bước) | D 120, P 119, A 119, T 120 (GPU thật, màn 120 Hz) |
| 2 | ✅ Xong | 2026-12-08 | 36/36 | Chrome DevTools MCP: D/P/T PASS (15 bước) | — (phase này không đo FPS) |
| 3 | ✅ Xong | 2026-12-08 | 48/48 | Chrome DevTools MCP: D/P PASS (9 bước) | D 120, P 120 (trong trận 2 người) |
| 4 | ✅ Xong | 2026-12-08 | 61/61 | Chrome DevTools MCP: D/P/A/T PASS (8 bước) | D 120, P 120, A 119, T 120 |
| 5 | ✅ Xong | 2026-12-08 | 73/73 | Chrome DevTools MCP: D/P/A/T + sảnh PASS (8 bước) | D 120, P 120, A 119, T 120 (có 8–9 bot) |
| 6 | ✅ Xong | 2026-12-08 | 76/76 | Chrome DevTools MCP: D/P/A/T PASS (6 bước) | D 120, P 120, A 119, T 120 (đồ họa mới, 10 nhân vật) |
| 7 | ✅ Xong — đã nghiệm thu | 2026-12-09 | 87/87 | Chrome DevTools MCP: D + P (4G) + sảnh PASS (4 bước) | D 120, P 120 (mạng 4G giả lập); server tick ≤ 11ms với 8 phòng × 10 |
| 8 | ✅ Đã deploy — chờ kiểm tra tay | 2026-12-09 | 91/91 | Chrome DevTools MCP trên https://last-stand-7k3q.azurewebsites.net: D + P + phòng Private PASS (9 bước) | D 120, P 120; CPU App Service ≤ 65% với 3 phòng × 10 |

## v2 (kế hoạch: `project_plan_v2.md`, nhánh `v2` tách từ tag `v1.0` = commit `79a044c`)

| Phase | Trạng thái | Ngày | npm test | DevTools | FPS |
|---|---|---|---|---|---|
| 9 | ✅ Xong — người dùng duyệt bộ nhân vật **phương án A** | 2026-12-09 | 97/97 | Chrome DevTools MCP: D/P/A/T PASS (6 bước) | D 120, P 120, A 120, T 120 (10 nhân vật) |
| 10 | ✅ Xong | 2026-12-09 | 104/104 | Chrome DevTools MCP: D/P/A/T PASS (5 bước) | D 120, P 120, A 116–120, T 120 |
| 11 | ✅ Xong | 2026-12-09 | 110/110 | Chrome DevTools MCP: D/P/A/T PASS (3 bước) | P 120, A 111–120, T 120 |
| 12 | ✅ Xong — người dùng chọn giới hạn model trên máy yếu (15 m, tối đa 2) | 2026-12-09 | 115/115 | Chrome DevTools MCP: D/P/A/T PASS (7 bước) | D 120, P 120, T 120, A ~103 (v1.0 đo cùng lúc ~106) |
| 13 | ✅ Xong | 2026-12-10 | 120/120 | Chrome DevTools MCP: D/P/A/T PASS (7 bước) | D 120, P 120, T 120, A 119 (10 nhân vật cùng bắn) |
| 14 | ✅ Xong — người dùng nghiệm thu **"v2 hoàn tất"** (2026-12-10) | 2026-12-10 | 120/120 | Chrome DevTools MCP: D/P/A/T PASS (7 bước), so cùng phiên với v1.0 | D 120, P 120, T 120, A ~114–118 (v1.0 cùng phiên ~117); server +7,9% so với v1.0 |
| 15 | ✅ Đã deploy v2 lên Azure — chờ kiểm tra tay | 2026-12-10 | 123/123 | Chrome DevTools MCP trên https://last-stand-7k3q.azurewebsites.net: D + P PASS (6 bước) | D 104–120 trên Azure; CPU App Service ≤ 64% với 3 phòng × 10 |

**Mốc v1.0 (đo ở Phase 9, các phase sau so với số này):**
- FPS phòng đủ 10 nhân vật: D 120, P 120, A 120 (CPU chậm 4 lần), T 120. Bị giới hạn bởi màn 120 Hz.
- Tổng dung lượng tải khi vào sảnh: **2.180 KB** chưa nén (v1.0). Từ Phase 9 có gzip: **453 KB**.
- Thời gian mở link → sảnh: **176 ms** local; Fast 4G **3551 ms** (v1.0) → **~1,7 s** (sau gzip).

Ghi chú Phase 9:
- Tag `v1.0` chưa có trong repo. Người dùng chọn gắn vào `main` HEAD `79a044c` (code giống `phase-8`, đã đưa ra thư mục gốc).
- GLTFLoader r187 (cùng `BufferGeometryUtils.js`, `SkeletonUtils.js`) tải từ jsDelivr `three@0.187.0`, đặt ở `public/vendor/addons/`. Chỉ sửa dòng `from 'three'` thành `/vendor/three.module.js`.
- Bộ nạp `public/js/assets.js`: chạy sau khi sảnh hiện, nạp GLTFLoader lúc cần, file thiếu hoặc hỏng → `null` (vẽ hình khối v1). `__game.assets` báo id → đã nạp được hay chưa.
- Server nén gzip file tĩnh, vì sảnh trên 4G mất 3,5 giây (lỗi có từ v1.0). Phase 15 không cần bật nén ở Azure cho `.js` / `.glb` nữa, chỉ còn cần cache dài hạn.

Ghi chú Phase 10:
- Người dùng duyệt (2026-12-09): (1) ngồi bằng Ctrl **hoặc C**, khóa bàn phím (Keyboard Lock) khi toàn màn hình vì Ctrl+W đóng tab; (2) tầm mắt đứng 1.6 → **1.65** theo plan v2 (tầm mắt = chiều cao − 0.15); (3) cập nhật test v1.
- **Test v1 đã cập nhật:** `tests/unit/settings.test.js` "lưu rồi đọc lại đúng từng giá trị". Lý do: plan v2 cố ý thêm cài đặt "NGỒI: Giữ / Bấm bật-tắt" (`crouchMode`), mà test so sánh nguyên cả bộ cài đặt với bộ ghi sẵn. Chỉ thêm `crouchMode: 'toggle'` vào bộ ghi sẵn, tiêu chí không đổi.
- Bot ngồi nấp: khi đứng sát vật cản thấp (≤ 1.5m) về phía địch thì ngồi 1 giây / đứng bắn 1 giây; máu < 35 thì ngồi. Ngồi hẳn thì đạn của bot găm vào vật cản, làm test v1 "bot kẹt quá 5 giây" đỏ (xem báo cáo).
- Map lab: 6 thùng / tường thấp 1.1m (kho giữa, hành lang), 2 lối chui cao 1.3m qua tường z = ±31 tại x = ±4. Mạng đường đi của bot dựng theo tư thế đứng nên bot không đi lối chui.
- Gói `state.players[]` có thêm `h` (chiều cao hiện tại) để client khớp lại tư thế không bị giật.

Ghi chú Phase 11:
- **Test v1 đã cập nhật vì v2 cố ý đổi luật** (plan v2 mục 2: vũ khí mặc định ngẫu nhiên xà beng / dao, hết đạn về đúng món của lượt):
  - `combat.test.js`: "hồi sinh cầm xà beng" → "cầm xà beng hoặc dao" (và `weapon === melee`); "hết đạn về crowbar" → "về `p.melee`"; test "xà beng đánh trúng / ngoài tầm / cách tường" đặt cố định `weapon = 'crowbar'` trước khi đánh, tiêu chí giữ nguyên.
  - `weapons.test.js`: 2 chỗ `DEFAULT_WEAPON` → `p.melee`.
  - `bots.test.js`: "bot cầm xà beng → nhặt được súng" → "bot cầm đồ cận chiến → nhặt được súng".
  - Đã bỏ hằng `DEFAULT_WEAPON` (không còn dùng).
- Dao: 16 sát thương, tầm 1.5 m, 320 ms/nhát, đâm sau lưng ×2 (góc > 120°). Giả lập 500 trận: dao thắng 50.2%.
- HUD: tên vũ khí có biểu tượng 🔧 / 🔪; khi cầm súng có dòng nhỏ ghi món cận chiến của lượt (người dùng duyệt).
- Sửa bot (lỗi lộ ra từ Phase 10, xem báo cáo): cầm đồ cận chiến không lao vào địch xa > 6 m; kẹt thì lùi chéo 0.6 giây và thôi để ý địch 2 giây; nhìn quanh ngay lần nghĩ đầu tiên. Test "bot không kẹt" giờ xanh với seed 1–24 (Phase 10: đỏ 11/12 seed, chỉ xanh với seed 7 mà test dùng).
- Load test v1 vẫn thỉnh thoảng đỏ khi chạy chung (1/4 lần, ~1376 < 1500 gói trạng thái), giống Phase 9.

Ghi chú Phase 12:
- Người dùng duyệt: giới hạn nhân vật 11.000 tam giác; gói Ultimate Modular Men Pack (Quaternius, CC0) do người dùng tự tải; Swat = Lính, Spacesuit = Nhà khoa học, Suit = Bảo vệ, Worker = Công nhân, Casual_2 = Thường dân (áo tô màu = vật liệu LightBrown).
- `scripts/prep-characters.js`: bỏ hoạt ảnh và UV khỏi từng mẫu, gói lại .glb; hoạt ảnh dùng chung ở `characters/anims.glb` (lấy từ Worker). Ghi `manifest.characters` và `manifest.animations`.
- Thêm sự kiện server `melee_assigned` khi hồi sinh (test nhân vật cần biết món cận chiến).
- Rig của gói: Foot/PT là đích IK gắn vào Root, không nằm dưới ống chân, nên ngồi phải hạ xương Body và kéo chân lên. GLTFLoader bỏ dấu chấm trong tên xương (`UpperLeg.L` → `UpperLegL`).
- Hiệu năng: 1 Skeleton dùng chung mỗi model; gộp lưới thành 2 (áo + màu theo đỉnh); vật liệu Lambert; biên dịch sẵn shader khi vào map; model ngoài khung nhìn gỡ khỏi cây cảnh.
- **Đổi luật LOD (người dùng duyệt sau khi bước 12.5 dừng ở vòng sửa 5):** máy yếu (cảm ứng / ≤ 4 nhân, chất lượng Tự động) chỉ vẽ model trong 15 m, tối đa 2 model gần nhất trong khung nhìn. Máy khác: 30 m, không giới hạn số model. Chất lượng Thấp: luôn hình khối.
- Đo FPS máy A: tab không ở phía trước bị trình duyệt hạ còn ~1 FPS, nên phải đưa tab đo lên trước. Nhiễu trên máy đo lớn (v1.0 chạy cùng lúc dao động 96–114), nên so với v1.0 đo cùng phiên: v2 ~103 so với v1.0 ~106.
- Móc test mới: `__test.models(on)`, `__game.avatars`.

Ghi chú Phase 13:
- Người dùng duyệt: súng Quaternius (CC0, poly.pizza) gồm dao, súng lục, súng ổ quay, shotgun, "Submachine Gun", "Sniper Rifle". File gốc đã có sẵn glTF nên không cần bộ chuyển OBJ.
- Xà beng và tay góc nhìn thứ nhất dựng bằng code (ống tay theo màu áo).
- `scripts/prep-weapons.js`:
  - Bản cầm tay (view) = file gốc bỏ UV.
  - Bản nhỏ (world, ≤ 800 tam giác) giảm đa giác bằng cách gộp đỉnh theo lưới (`cluster`), tự viết, không thêm thư viện.
  - Ghi `manifest.weapons`. Tổng ~600 KB.
- `toGlb` chuyển từ prep-characters.js sang `scripts/glb-info.js` để hai script dùng chung.
- Hiệu ứng (vỏ đạn, khói, tia lửa) dùng chung một bộ hạt (`public/js/fx-pool.js`):
  - tối đa 200 hạt; đầy thì thay hạt cũ nhất;
  - vẽ bằng 1 InstancedMesh.
- Súng của người khác gắn vào xương `Wrist.R`. Model chỉ để nhìn, hộp trúng đạn không đổi.
- Móc test mới: `__game.fx` = { shell, smoke, spark, total, max, thrown, viewModel }.

Ghi chú Phase 14:
- So với v1.0 (chạy cùng lúc ở cổng 3001): FPS ngang nhau, CPU mỗi khung trên A ngang nhau (~4,4–5,6 ms). Tải tới sảnh 480 KB so với 2.255 KB; sảnh trên Fast 4G 1,7 s so với 3,5 s. Server chậm hơn 7,9% (giới hạn 10%).
- Đo CPU mỗi khung phải tắt `waitForStableDom` của DevTools MCP (`evaluate_script` với `waitForStableDom: false`). Nếu không, MCP tự gọi `setTimeout` mỗi khi DOM đổi và số đo bị đội lên (lần đầu ra +79%).
- Đổi luật model 3D theo yêu cầu người dùng: Cao = mọi người 3D, Trung bình = trong 30 m và trong khung nhìn, Thấp = hình khối, Tự động = máy mạnh từ Cao, máy yếu từ Trung bình, FPS thấp thì hạ model trước rồi mới hạ độ phân giải. Bỏ giới hạn cũ "máy yếu chỉ 2 người trong 15 m". Tiêu chí bước 14.4/14.5 trong `tests/browser/phase-14.md` cập nhật theo luật mới (lý do: người dùng đổi luật, không phải hạ tiêu chí).
- Load test server (phase7) trượt trên máy này khi Windows ở chế độ nguồn Balanced (cả commit Phase 14 cũ cũng trượt 3/3: client nhận ~1.480–1.497 gói < 1.500, có lần tick 16–18 ms). Người dùng cho phép tạm bật High performance để chạy test: 120/120, tick lâu nhất 4,5 ms; chạy xong đã trả về Balanced. Không hạ tiêu chí test.
- Cửa sổ Chrome bị che thì trình duyệt hạ tab còn ~1 FPS dù trang vẫn báo `visible`. Phải nhờ người dùng đưa cửa sổ lên trên cùng.
- **Sửa lỗi có từ v1.0:** chế độ Tự động hạ độ phân giải khi tab bị trình duyệt hạ tốc. Giờ giây nào có khung dừng quá 600 ms thì không tính là máy chậm (`public/js/main.js`).
- Mới: `scripts/bench-server.js <repo> [giây]`; móc test `__game.quality`; README có phần tính năng v2.
- Nghiệm thu tay: người dùng xác nhận "v2 hoàn tất" (2026-12-10). Nút NGỒI trên mobile giữ mặc định "Giữ".

Ghi chú Phase 15:
- Người dùng đồng ý các bước. `main` fast-forward lên v2, tag `v2.0` (`75ff58e`); tag `v1.0` (`79a044c`) giữ nguyên. Repo không có git remote nên deploy bằng `npm run zip` + `az webapp deploy` (người dùng tự `az login`).
- Cache dài hạn: manifest có `v` (10 ký tự đầu sha256 của file), bộ nạp tải `?v=<mã>`, server trả `public, max-age=31536000, immutable` cho `/assets/*?v=`. `scripts/prep-*.js` tự ghi `v`; test `phase15-cache` báo khi mã lệch file.
- README mục 8: cách quay về v1.0.
- Kiểm tra tay sau deploy: chờ người dùng.

## v3 (kế hoạch: `project_plan_v3.md`, nhánh `v3` tách từ `main` = tag `v2.0` + báo cáo Phase 15)

| Phase | Trạng thái | Ngày | npm test | DevTools | FPS |
|---|---|---|---|---|---|
| 16 | ✅ Xong | 2026-12-10 | 131/131 | Chrome DevTools MCP: D/P/A/T PASS (5 bước) | Mốc v3: D 61 (màn 60 Hz), P 120, A 62 (CPU ×4), T 120 |
| 17 | ✅ Xong | 2026-12-10 | 134/134 | Chrome DevTools MCP: P/A/T/D PASS (5 bước) | P 120, A 33,4, T 120, D 120 |
| 18 | ✅ Xong | 2026-12-10 | 141/141 | Chrome DevTools MCP: P/A/T/D PASS (5 bước, A sửa 1 vòng) | P 119,9, A 26,8, T 120, D 120 |
| 19 | ✅ Xong | 2026-12-10 | 148/148 | Chrome DevTools MCP: D/P/A/T PASS (4 bước) | P 119,9, A 62,8, T 120 |
| 20 | ✅ Xong | 2026-12-10 | 154/154 | Chrome DevTools MCP: D/P PASS (3 bước) | P 120 |
| 21 | ✅ Xong | 2026-12-10 | 155/155 | Người dùng nghiệm thu máy thật: "v3 hoàn tất" (vòng 1 bổ sung ngồi → nhảy) | P 120, A 62,8, T 120, D 120 |
| 22 | ✅ Xong | 2026-12-10 | 155/155 | Deploy Azure (tag v3.0); DevTools MCP trên link Azure: D/P PASS (5 bước) | D 120, P 120 |

**Mốc v3 (Phase 16):** FPS phòng 10 nhân vật D 61 (cửa sổ trên màn 60 Hz), P 120, A 62, T 120. Tải tới sảnh 484 KB, sảnh 191 ms (local). Model lần đầu ~1,7 MB (Phase 14), sau đó lấy từ cache 1 năm.

Câu hỏi mục 6 plan v3: người dùng chưa trả lời → dùng mặc định (Q1 chạm nhanh = bắn, kéo = ngắm; Q2 NGỒI mobile mặc định Bấm bật-tắt; Q3 tìm model CC0, có "First Aid Kit" → giữ hộp máu; Q4 6 súng).
Người dùng cho phép trong suốt v3: mỗi lần chạy `npm test` tạm bật chế độ nguồn High performance rồi trả về Balanced (ở Balanced load test và test gian lận tốc độ hay trượt vì đồng hồ hẹn giờ không đều).

Ghi chú Phase 16:
- `server/client-log.js`: `POST /api/client-log` chỉ bật khi `TEST_MODE=1` / `DEBUG_LOG=1` (tắt → 404). Gói ≤ 16 KB (413), ≤ 60 gói/phút/IP (429), file ≤ 5 MB/ngày (507). Bỏ mọi trường `name/player/password/pass/pwd/token/resume` ở mọi tầng và `name=… / password=…` trong chuỗi. Ghi `logs/client-YYYY-MM-DD.jsonl` (đã thêm `logs/` vào `.gitignore`).
- `public/js/debug.js`: màn hình chẩn đoán `?debug=1` + gửi `diag` (3 giây đầu rồi 30 giây/lần), `models_done`, `model_error`, `error`. Bộ nạp `assets.js` có `onItem(id, trạng thái, lý do)` để lỗi không bị nuốt im lặng. `render.glInfo` (WebGL, GPU, texture tối đa). Móc test `__game.debug`.
- `docs/v3_asset_audit.md`: xà beng + áo giáp không có model 3D (xóa ở Phase 19); hộp máu đang là khối hộp, có model CC0 "First Aid Kit" (Quaternius) → giữ; 6 súng mới CC0; "9mm Pistol" là CC-BY nên loại.
- Ghi sẵn cho Phase 17: three.js r187 (từ r163) **chỉ còn WebGL 2**, không chạy trên WebGL 1.

Ghi chú Phase 17 — **nguyên nhân gốc "điện thoại / iPad không thấy 3D":** mức Tự động v2 trên máy cảm ứng bắt đầu ở `medium` (chỉ người trong 30 m và trong khung nhìn có model) và khi FPS thấp tự hạ xuống `low` = mọi nhân vật thành hình khối; điện thoại thật hạ xuống `low` sau vài giây (tái hiện P + CPU ×8: 9/9 hình khối). Đã loại trừ: bộ giải nén (không dùng), texture (không có ảnh trong model), đường dẫn hoa-thường (khớp), lỗi bị nuốt (giờ báo lên `?debug=1`). Sửa: mọi mức đều vẽ model (`full` gần, `lod` xa / mức Thấp với hoạt ảnh mỗi 3 khung), hình khối chỉ khi thiếu file. Thêm: server trả 404 khi sai hoa-thường (giống Azure); máy không có WebGL 2 (three r187 bỏ WebGL 1) giờ được báo rõ thay vì kẹt "Đang tải…" — chạy được trên WebGL 1 cần hạ three.js về r162, chưa làm vì cần hỏi người dùng.

Ghi chú Phase 18 — **nguyên nhân gốc:**
- *Không ngồi-đi được trên PC:* vật lý và server đúng (ngồi + di chuyển = 3 m/s). Giữ Ctrl rồi bấm W/S/D là phím tắt trình duyệt: Ctrl+W đóng tab, Ctrl+S / Ctrl+D mở hộp thoại → mất focus → thả hết phím, đứng dậy. Sửa: chặn mặc định Ctrl+phím khi khóa chuột; Ctrl+W chỉ chặn được khi toàn màn hình nên phím C là cách chính (ghi trong cài đặt); Ctrl / C luôn là giữ.
- *Nút NGỒI lệch / không ngồi-đi được trên điện thoại:* cụm nút đặt cứng `bottom: 24px` theo layout viewport; thanh địa chỉ co giãn làm vùng nhìn thật (`visualViewport`) thấp hơn → nút NGỒI thấp nhất bị thanh trình duyệt / thanh home che, ngón cái bấm trượt; NGỒI còn lệch để canh dưới nút BẮN to hơn. Sửa: bỏ nút BẮN; `public/js/touch-layout.js` đặt nút theo `visualViewport` + safe-area thật.
- *Chạm nhanh không bắn trên máy chậm (A, phát hiện khi test):* hẹn giờ "giữ" chạy trễ, nhả ngay trước khi có khung gửi input → 0 phát. Sửa: "giữ" luôn bắn ít nhất 1 phát.
- Q2 mặc định: nút NGỒI cảm ứng mặc định "Bấm bật-tắt" (`DEFAULTS.crouchMode = 'toggle'`); người đã lưu cài đặt v2 giữ lựa chọn cũ.
- Test cũ: không sửa / xóa test nào (test v2 về nút BẮN không có).

Ghi chú Phase 19 — bỏ xà beng + giáp, 6 súng mới (CC0 Quaternius), hộp máu có model 3D (giữ, Q3), điểm đặt súng 12 → 22 (sniper 1 + marksman 1 chỗ). Súng thừa → `ideas_v4.md`.
**Test cũ cập nhật / xóa vì v3 cố ý đổi luật (xà beng, giáp):**
- `melee.test.js` "1000 lần hồi sinh → xà beng / dao mỗi món 45–55%" → **sửa** thành "luôn cầm dao" (không còn xà beng để chia tỉ lệ).
- `melee.test.js` "hết đạn → về đúng món cận chiến (cả xà beng và dao)" → **sửa**: chỉ còn dao.
- `melee.test.js` "xà beng / dao không có trên map…" → **sửa**: bỏ vật phẩm `crowbar` giả lập, chỉ kiểm dao.
- `melee.test.js` "dao đâm sau lưng x2… xà beng không có x2" → **sửa**: bỏ 2 dòng so với xà beng.
- `melee.test.js` "500 trận bot xà beng vs bot dao 45–55%" → **xóa**: không còn xà beng để so cân bằng.
- `weapons.test.js` "1000 thao tác ngẫu nhiên" → **sửa**: bỏ vật phẩm giáp, thêm 6 súng mới, kiểm không có trường `armor`.
- `weapons.test.js` "đồ xuất hiện lại đúng thời gian" → **sửa**: bỏ giáp, thêm súng mới.
- `weapons.test.js` "hộp máu…; giáp +15 và đỡ 2/3" → **sửa**: bỏ phần giáp, kiểm sát thương trừ thẳng vào máu.
- `weapons.test.js` "mọi điểm đặt đồ… đủ súng, máu, giáp" → **sửa**: bỏ yêu cầu có giáp.
- `combat.test.js` 2 chỗ "vũ khí mặc định là xà beng hoặc dao" → **sửa**: luôn là dao. "Xà beng đánh trúng trong tầm…" → **sửa** thành cùng luật với dao (tầm 1,5 m).
- `bots.test.js`, `phase7-limits.test.js`: tham số tên vũ khí `'crowbar'` → `'knife'` trong `damage()` (chỉ là nhãn).
- `weapons-assets.test.js`: `CODE_BUILT = ['crowbar']` → `[]` (không còn vũ khí dựng bằng code).

Ghi chú Phase 20 — nhảy 6.9 m/s (≈ 1,32 m); thùng `crate_small` (1,1–1,2 m, nhảy lên được) / `crate_large` (2,6 m, chồng 1,7 m); bot có cạnh nhảy trong mạng đường đi. **Nguyên nhân gốc 2 lỗi map do test phát hiện:** 2 thùng nấp ở (±20, ∓35) nằm chồng trong thùng lớn (dời ra x = ±26); cú nhảy mới từ nóc thùng nhỏ với tới nóc thùng 2 m (nâng thùng lớn lên 2,6 m). Không sửa / xóa test cũ.

Ghi chú Phase 21 (vòng nghiệm thu 1) — bổ sung: đang ngồi bấm NHẢY → đứng dậy rồi nhảy nếu không có trần thấp; có trần thì không nhảy. **Nguyên nhân gốc:** `stepBody` chặn nhảy bằng `!body.crouch`; NGỒI bật-tắt vẫn gửi `crouch: true` sau khi nhảy. **Test cũ cập nhật vì v3 đổi luật:** `crouch.test.js` "thả nút dưới trần thấp… ngồi thì không nhảy" → câu cuối "ngồi không nhảy được" ở chỗ thoáng đổi thành "đứng dậy và nhảy", thêm kiểm dưới trần thấp vẫn không nhảy. Test mới trong `phase18-touch.test.js`.

## v5 (kế hoạch: `project_plan_v5.md`, nhánh `v5` tách từ tag `v4.0` + báo cáo Phase 27 của `main`)

| Phase | Trạng thái | Ngày | npm test | DevTools | FPS |
|---|---|---|---|---|---|
| V5-1 | ✅ Xong | 2026-12-12 | 175/175 | Chrome DevTools MCP: D/P/A/T PASS (5 bước) | D 120, P 120, T 120, A 19–33 (v4.0 cùng phiên 20–21) |
| V5-2 | ✅ Xong | 2026-12-12 | 184/184 | Chrome DevTools MCP: D/P/A/T PASS (5 bước; V5-2.3 FAIL lần 1 → sửa → PASS) | D 120, P 120, A ~25 (v4.0 ~26), T ~87 (v4.0 ~81) |
| V5-3 | ✅ Nghiệm thu — người dùng: "v5 hoàn tất" | 2026-12-12 | 185/185 | Tải 8 phòng × 10 nhân vật toàn bot Khó: tick TB ~4 ms, lâu nhất 8,5 / 14,2 ms < 15 ms | link `http://192.168.1.2:3000` |
| V5-4 | ✅ Đã deploy v5.0 lên Azure | 2026-12-12 | 184/185 (phase7-load đỏ do hẹn giờ Windows 46 ms; v4.0 đỏ y hệt; người dùng chọn vẫn deploy) | Chrome DevTools MCP trên https://last-stand-7k3q.azurewebsites.net: D/P PASS; `/health` v5.0, `/api/client-log` 404 | D 121, P 121 |

Câu hỏi mục 6 plan v5: người dùng chưa ghi câu trả lời → dùng mặc định (Q1 không có "Hỗn hợp"; Q2 không có "Ác mộng"; Q3 tối đa 9 bot; Q4 Phòng chung luôn Tự động · Thường).

Ghi chú V5-1:
- Bước 0: ponytail full, codebase memory MCP index 1272 node, Chrome DevTools MCP chạy được. Lần đầu chưa có `project_plan_v5.md` → dừng hỏi; người dùng thêm file.
- `balance()` vẫn là hàm cân bằng duy nhất: Tự động `10 − người`, số N `min(N, 10 − người)`. `setBots()` cũ gọi sang `setRoomSettings()`.
- **Test cũ cập nhật vì v5 cố ý đổi luật (người dùng cho phép, 2026-12-12):** `tests/integration/phase2-online.test.js` dòng 10 kiểm danh sách trường chính xác của `/api/rooms`; thêm `'botCount'` vào danh sách mong đợi (plan v5 yêu cầu `GET /api/rooms` trả `botCount`). Tiêu chí giữ nguyên.
- Lỗi do kịch bản trình duyệt phát hiện: `<output>` mới không có `for` làm `showSettings()` gọi `$('#')` → sửa vòng lặp thành `#menu output[for]`.

Ghi chú V5-2:
- Một não bot (`server/bot.js`) đọc `C.BOT_LEVELS[level()]` mỗi lần suy nghĩ; `level()` trả `room.botLevel`. Bỏ hằng `BOT_REACT_*`, `BOT_AIM_ERROR`, `BOT_LOW_HP`, `BOT_VIEW_RANGE` (đã vào bảng).
- **Cấp Thường đổi cách chơi so với bot v1**, theo plan v5 mục 3: tầm 60m → 40m, xoay có giới hạn tốc độ, chỉ bắn khi đã ngắm tới, nấp / né theo xác suất, đổi sang súng mạnh trong 15m.
- Cân bằng (500 trận / cặp, súng trường, hòa tính là không thắng): Khó–Thường 84,2%, Thường–Dễ 69,2%; Khó trúng người chạy ngang 20m 51,1%. Chỉ chỉnh sai số ngắm Khó 1,5° → 2,2° (với 1,5° trúng 70,5%).
- Lỗi test cũ phát hiện: bản đầu cho bot chỉ chạy ngang khi bị bắn → bot đứng yên lúc đấu súng → `bots.test.js` "không kẹt quá 5 giây" đỏ. Sửa: chạy ngang như v1; né = đổi hướng khi trúng đạn.
- DevTools V5-2.3 lần 1 FAIL (Khó 26 < Thường 28 hạ gục / 60 giây): bot Khó nấp kiểu ngồi 1 giây / đứng 1 giây, mất nửa thời gian bắn. Sửa: ngồi khi chưa sẵn sàng bắn, đứng lên bắn. Lần 2: Dễ 9 < Thường 17 < Khó 19.
- Sự kiện `bots` chỉ kèm `botLevel` khi cấp độ đổi (client đọc cấp hiện tại ở `state.room`), để test V5-1 kiểm đúng nguyên gói sự kiện vẫn xanh.
- **Test cũ cập nhật vì v5 cố ý đổi luật:** `tests/integration/phase2-online.test.js` dòng 10 thêm `'botLevel'` (plan yêu cầu `GET /api/rooms` trả `botLevel`) — người dùng cho phép 2026-12-12.

Ghi chú V5-3:
- Test tải mới `tests/integration/v5-3-load-hard.test.js` (1 client giả + 9 bot Khó mỗi phòng). Đỉnh tick lẻ gặp ở cả cấp Thường lẫn Khó (đo trong tiến trình), giống ghi chú Phase 7; đỏ thì chạy lại.
- Sự cố: `git worktree remove --force` xóa xuyên junction `node_modules` → khôi phục bằng `npm ci`. Bài học: xóa junction trước (`cmd /c rmdir <junction>`), rồi mới xóa worktree.
- Người dùng nghiệm thu: "v5 hoàn tất" (2026-12-12).

Ghi chú V5-4:
- Gộp `v5` → `main` (fast-forward), tag `v5.0`, deploy zip bằng `az webapp deploy` (plan B1, không tạo tài nguyên mới, không push GitHub).
- `npm test` trên `main` 184/185: `phase7-load` đỏ vì `setInterval(33ms)` chạy mỗi 46 ms (hẹn giờ Windows) → client giả nhận ~1364 gói < 1500; server vẫn 1802 tick, lâu nhất < 10 ms. Bản v4.0 chạy cùng lúc cũng đỏ y hệt. Người dùng chọn "Vẫn deploy".

## v4 (kế hoạch: `project_plan_v4.md`, nhánh `v4` tách từ `main` = tag `v3.0` + plan v4)

| Phase | Trạng thái | Ngày | npm test | DevTools | FPS |
|---|---|---|---|---|---|
| 23 | ✅ Xong — tablet thật: nguyên nhân gốc H1 (tab giữ bản cũ) | 2026-12-11 | 160/160 | Chrome DevTools MCP: D/P/T/TP/TA PASS (4 bước) | T 120, TP 120, TA 120 |
| 24 | ✅ Xong | 2026-12-11 | 163/163 | Chrome DevTools MCP: T/TP/TA/P/A/D PASS (5 bước) | T 120, TP 120, TA 120, P 120, A 43–54 (đang bắn), D 120 |
| 25 | ✅ Xong | 2026-12-11 | 167/167 | Chrome DevTools MCP: D/T PASS (4 bước + tái hiện lỗi) | — (không đổi phần vẽ) |
| 26 | ✅ Nghiệm thu — người dùng: "v4 hoàn tất" | 2026-12-11 | 167/167 | Đo lại D/P/A/T/TP/TA; log tablet thật 0 lỗi | D 120, P 120, A ~49 (v3.0 cùng phiên 33–70), T/TP/TA 120, tablet thật 61; sảnh 491 KB |
| 27 | ✅ Đã deploy v4.0 lên Azure | 2026-12-11 | 167/167 | Chrome DevTools MCP trên https://last-stand-7k3q.azurewebsites.net: D/P/T/TP PASS; `/health` v4.0, `/api/client-log` 404 | D/P/T/TP 120 |

Câu hỏi mục 6 plan v4: người dùng chưa ghi câu trả lời → dùng mặc định (Q1 chỉ `~`; Q2 có tablet dọc; Q3 tự tải lại ngay; Q4 giữ thông báo, hỏi trước khi hạ three.js).

Ghi chú Phase 23:
- Nguyên nhân gốc lỗi #1–#3 (người dùng thử tablet thật Samsung, Chrome, 2026-12-11): **H1 — tab Chrome trên tablet giữ bản cũ** (tải từ trước khi deploy v3, không tải lại). Mở link máy dev (sảnh ghi `dev`, bản hiện tại): không còn nút BẮN, NGỒI đúng chỗ, thấy model 3D. Ba triệu chứng đúng là lỗi của v2 (đã sửa ở v3 Phase 17–18), code v3/v4 không gây lỗi.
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
- Bước 0: Chrome DevTools MCP lỗi "browser is already running" do một Chrome cũ (PID 8508) giữ profile `chrome-devtools-mcp`; người dùng cho tắt → chạy được.
- Mã phiên bản: `APP_VERSION` → file `VERSION` (do `npm run zip` = `scripts/zip.js` thêm vào zip, lấy `git describe --tags --match "v*" --always`) → `dev`. Có ở header `X-App-Version` của `/health` (thân vẫn `ok` để test cũ và Azure health check không đổi), gói `init.version`, chữ nhỏ góc dưới phải sảnh (server điền `%APP_VERSION%` trong `index.html`), dòng đầu `?debug=1`, log (`serverVersion` + `env.version`).
- Tự tải lại (`public/js/version.js`): kiểm khi nhận `init` (kết nối / kết nối lại) và mỗi `pageshow` (mở trang, khôi phục bfcache) bằng `fetch('/health')` (đọc header). Tối đa 1 lần / 30 giây; `sessionStorage` không ghi được thì **không** tải lại (không có mốc thì không chặn được vòng lặp) — test phát hiện chỗ này.
- File tĩnh có `ETag` (sha1 nội dung, bản gzip thêm `-gz`), `If-None-Match` trùng → 304.
- Giới hạn: tab đang chạy **v3** không có mã tự tải lại → cần tải lại tay 1 lần; từ v4 trở đi mới tự động.
- Load test `phase7-load` trượt 1 lần ở Balanced (xem `tests/reports/phase-23.md`): nguyên nhân gốc là số gói trạng thái = số lần `setInterval` chạy, theo đồng hồ hẹn giờ Windows; server v3 và v4 cùng 1802–1804 tick. Chạy lại → xanh. Không sửa test.

Ghi chú Phase 24:
- Nguyên nhân gốc lỗi #1–#3 là H1 (Phase 23), đã sửa bằng tự tải lại. Người dùng thử lại tablet thật (Samsung, Chrome): không còn lỗi.
- **Lỗi mới do test Phase 24 phát hiện (H3, chưa gặp trên máy thật):** Split View hẹp (507×820 có safe-area trái/phải, cỡ nút 1,3; 375×820 cỡ 1,3) → nút NHẢY lấn vào nửa trái (vùng joystick). Nguyên nhân gốc: `layoutButtons` chỉ giới hạn cỡ nút theo chiều cao màn, không theo chiều rộng; màn hẹp-cao thì 2 cột nút to + khoảng cách rộng hơn nửa phải. Sửa: cỡ nút còn bị giới hạn để 2 cột vừa nửa phải (trừ safe-area và lề).
- Không sửa / xóa test cũ. Bài học test: `TaskStop` trên `npm start` không tắt tiến trình `node` con → server cũ giữ cổng 3000; chạy `node server/index.js` trực tiếp.

Ghi chú Phase 25:
- **Nguyên nhân gốc lỗi #4 "bấm Tab lại bật menu" (tái hiện bằng DevTools MCP trên D, Tab thật):**
  1. `input-desktop.js` thoát khỏi `keydown` khi `e.repeat` **trước** khi gọi `preventDefault()` cho Tab, nên giữ Tab thì các sự kiện lặp không bị chặn.
  2. Chrome chuyển focus theo Tab. Trong trận trên PC không có phần tử nào nhận focus, nên focus ra khỏi trang (thanh địa chỉ): `document.hasFocus()` = false.
  3. Mất focus thì mất khóa chuột, và `pointerlockchange` gọi `openMenu()`.
  - Tái hiện: khóa chuột, chặn listener của game cho 1 lần Tab (giống lần lặp) → `locked: null, menu: true, focus: false`. Lần Tab đầu (đã chặn) → không sao.
- Q1 mặc định: chỉ `~` (`Backquote`) xem bảng điểm; Tab không làm gì trong trận.
- Sửa: `input-desktop.js` chặn Tab (cả sự kiện lặp) khi `opts.inGame()` (trong trận, menu đóng). Sảnh, menu và ô nhập vẫn dùng Tab chuyển ô; trước đây ở sảnh, Tab trên các nút cũng bị chặn. Giữ `Backquote` = bảng điểm. Chữ hướng dẫn: màn "bấm để chơi", menu (dòng phím PC mới), README.
- **Test cũ cập nhật vì v4 cố ý đổi luật (Tab → `~`):** `tests/browser/phase-3.md` bước 3.5 "D giữ Tab" → "D giữ `~`". Không có test `npm test` nào của v1–v3 kiểm phím Tab, nên không phải sửa test tự động nào.

## v6 (kế hoạch: `project_plan_v6.md`, nhánh `v6` tách từ `main` = `v5.0` + tài liệu)

| Phase | Trạng thái | Ngày | npm test | DevTools | FPS |
|---|---|---|---|---|---|
| V6-1 | ✅ Xong | 2026-12-13 | 193/193 | Chrome DevTools MCP: D PASS (3 bước) | D 120 |
| V6-2 | ✅ Xong | 2026-12-13 | 201/201 | Chrome DevTools MCP: D/P/A PASS (3 bước) | D 120, P 108, A 97 (CPU ×4) |
| V6-3 | ✅ Xong | 2026-12-13 | 203/203 | Chrome DevTools MCP: D/P/A/T PASS (4 bước) | D 120, P 120, A ~46 (v5.0 cùng phiên ~34), T 120 |
| V6-4 | ✅ Nghiệm thu — người dùng: "v6 hoàn tất" | 2026-12-13 | 203/203 | Tải 8 phòng × 10 nhân vật, bot Khó luôn cầm súng xuyên, 60 giây: 5396 phát (706 xuyên), tick TB ~3,0 ms, lâu nhất 8,04 ms < 15 ms | link `http://192.168.1.2:3000` |
| V6-5 | ✅ Đã deploy v6.0 lên Azure (GitHub Actions) | 2026-12-13 | 203/203 (máy + Linux Actions) | Chrome DevTools MCP trên https://last-stand-7k3q.azurewebsites.net: D PASS (vào phòng, HUD 🏃); bắn xuyên / tốc độ chỉ kiểm ở máy dev | D 120 |

Câu hỏi mục 5 plan v6: người dùng chưa ghi câu trả lời → dùng mặc định Q1–Q9.

Ghi chú V6-1:
- Bước 0: ponytail full, codebase memory MCP index 1398 node, Chrome DevTools MCP chạy được.
- Luật xuyên nằm trong `Game.trace()` (hàm tia đạn duy nhất). `rayBox(..., exit)` cho điểm ra khỏi hộp. Không test cũ nào đỏ.
- Máu có thể lẻ (Bắn tỉa bán tự động xuyên: 55 × 0.5 = 27,5); hiển thị xử lý ở V6-3.

Ghi chú V6-2:
- `stepBody()` là chỗ duy nhất tính tốc độ (× `speedMult`, × 0.6 khi zoom). Server truyền vũ khí nó đang giữ; client đoán trước cả việc nhặt súng (`weaponAfterPick` trong `shared/items.js`) để không giật khi khớp lại.
- Mạng đường đi kiểm bằng bắn tỉa: không mất cạnh nào.
- Test cũ "bot không kẹt" đỏ: hai bot cầm dao húc nhau qua cầu thang (lỗi có sẵn của bot, lộ ra khi tốc độ đổi). Sửa `server/bot.js`: cầm dao chỉ lao thẳng khi đường thẳng thông ở tầm gối. Seed 1–24 đều không kẹt. Không sửa test.

Ghi chú V6-3:
- Vệt đạn xuyên tới điểm cuối thật (người bắn cũng thấy), tia lửa 2 mặt; `⇉` ở tên súng / gợi ý nhặt / bảng tin; `🏃 NN%` cạnh tên vũ khí; máu hiện làm tròn lên.
- Cân bằng: hạ gục xuyên 0/98 (0%); Bắn tỉa vs Súng trường 21,4% (trước v6 21,8%); Tiểu liên vs Bắn tỉa 15 m 51,0% (trước v6 49,4%). Không chỉnh hệ số.
- V6-5: Actions trước đây không lấy tag (checkout 1 commit) nên mã phiên bản là mã commit; thêm `fetch-depth: 0`, dời tag `v6.0` sang commit sửa (người dùng đồng ý).
- So FPS với v5.0: worktree `../LAST STAND v5` (tag `v5.0`, `npm ci` riêng), chạy cổng 3001.

## v7 (kế hoạch: `project_plan_v7.md`, nhánh `v7` tách từ `main` = `v6.0` + tài liệu)

| Phase | Trạng thái | Ngày | npm test | DevTools | FPS |
|---|---|---|---|---|---|
| V7-1 | ✅ Xong | 2026-12-13 | 213/214 (đỏ: `phase7-load` hẹn giờ Windows, code v6 cũng đỏ y vậy) | Chrome DevTools MCP: P/D/T PASS (4 bước) | P 116, D 120, T 120 |
| V7-2 | ✅ Xong | 2026-12-13 | 215/216 (đỏ: `phase7-load` như V7-1) | Chrome DevTools MCP: D/P/T/A PASS (5 bước), so cùng phiên với v6.0 | D 120, P 120, T 120, A 119–120 (v6.0: 120/120/120/117–120) |
| V7-3 | ✅ Xong | 2026-12-13 | 221/222 (đỏ: `phase7-load` như V7-1) | Chrome DevTools MCP: D/P/T/A PASS (4 bước), 1 vòng sửa (FPS A) | D 120, P 120, T 120, A 118.5 / 116.7 (V7-2 cùng phiên: 115.2 / 96.3) |
| V7-2b | ✅ Xong | 2026-12-13 | 221/222 (đỏ: `phase7-load` như V7-1) | Chrome DevTools MCP: D/P/T/A PASS (3 bước) | D 120, P 120, T 120, A 115–120 |
| V7-4 | ✅ Xong (người dùng: "v7 hoàn tất") | 2026-12-13 | 221/222 (đỏ: `phase7-load` như V7-1) | Tải 8 phòng × 10 (map mới, `scripts/bench-server.js` 60 s): tick trung bình 3.24 ms, lớn nhất 7.5 ms | Link http://192.168.1.2:3000 |
| V7-5 | ✅ Xong | 2026-12-13 | GitHub Actions xanh (gồm `npm test` trên Linux) | Azure: `/health` ok, `X-App-Version: v7.0`; DevTools MCP vào Phòng chung OK, 38 súng + 4 hộp máu | Tag `v7.0` = `86da76e` |

Câu hỏi mục 5 plan v7: người dùng chưa ghi câu trả lời → dùng mặc định Q1–Q9.

Ghi chú V7-1:
- Bước 0: ponytail full, codebase memory MCP index 1496 node, Chrome DevTools MCP chạy được.
- Nới hộp nằm trong `Game.trace()` (tham số `touch`); `input()` chỉ nhận `msg.touch === true` và không bao giờ cho bot; dao không nới.
- Cân bằng (σ máy tính 0.8°, cảm ứng 1.2°): Súng trường 90,0 / 74,3 / 85,0%; Tiểu liên 73,8 / 63,5 / 74,1% (máy tính / cảm ứng không nới / có nới). Giữ 1.25.
- `phase7-load` đỏ trên máy này cả với code v6 (client nhận ~1358 gói < 1500, tick vẫn ≤ 11 ms): lỗi hẹn giờ Windows (plan mục 6). Không sửa test, kiểm lại ở GitHub Actions.

Ghi chú V7-2:
- Bảng vị trí tay ở `public/js/hands.js` (không dùng three.js để test đọc được). Tay: găng gộp 1 lưới + cổ tay áo + cẳng tay thon.
- Nâng súng góc nhìn thứ nhất 5 cm (`VIEW_Y` −0.26 → −0.21) vì ở v6 báng súng và tay nằm ngoài mép dưới màn hình.
- Lệnh vẽ tăng +1 … +3. So FPS với v6.0: worktree `../LAST STAND v6` (tag `v6.0`, chép `node_modules`), cổng 3001.

Ghi chú V7-3:
- 38 súng (thêm 16, dời sniper / marksman từ mái tòa xuống hành lang vì cấm súng mạnh ≤ 8 m quanh chỗ hồi sinh; dời rifle khỏi kho giữa). Bảng khu vực ở `tests/reports/phase-V7-3.md`.
- Vòng sửa 1: FPS A thấp hơn V7-2 do mỗi súng trên sàn 4–8 lệnh vẽ → gộp mỗi súng thành 1 lưới màu đỉnh (`render.js` `itemModel`). Lệnh vẽ thấp hơn V7-2.
- Gói trạng thái +21.3% (4421 → 5364 B). Bot nhặt súng 252 → 302.

Ghi chú V7-2b (người dùng không duyệt tay ở lần nghiệm thu V7-4):
- Bỏ thanh chỉnh góc nhìn, FOV cố định 60 (người dùng chỉ dùng mức thấp nhất). Bước 6.3 của Phase 6 (đổi FOV) không còn áp dụng.
- Đã thử tay từ model nhân vật và tay PSX (CC0, Drillimpact) nhưng người dùng không duyệt cả hai, nên đã gỡ hết, không thêm file model.
- Theo yêu cầu người dùng: không vẽ tay; súng kéo sát camera và hạ thấp để chỗ cầm (báng, băng đạn) ra khỏi khung hình. Súng to (dài > 0.3, tức trừ dao / súng lục / ổ quay) hạ thêm và dạt phải để thấy map nhiều hơn. Bảng `HAND_POSE` và `__game.hands` giữ nguyên (test V7-2 vẫn xanh).

## v8 (kế hoạch: `project_plan_v8.md`, nhánh `v8` tách từ `main` = `v7.0` + tài liệu)

Bằng chứng từng phase: `docs/evidence/project_plan_v8/<phase>/`. Quyết định phát sinh: mục 10 của plan.

| Phase | Trạng thái | Ngày | npm test | DevTools |
|---|---|---|---|---|
| V8-1 | ✅ Xong | 2026-12-19 | 230/231 (đỏ: `phase7-load` hẹn giờ Windows như v7) | D/P/T/A PASS |
| V8-2 | ✅ Xong | 2026-12-19 | 247/248 (đỏ: `phase7-load` hẹn giờ Windows) | D/P PASS |
| V8-3 | ✅ Xong | 2026-12-19 | 261/262 (đỏ: `phase7-load` hẹn giờ Windows) | D/P/T PASS |
| V8-4 | ✅ Xong | 2026-12-19 | 270/271 (đỏ: `phase7-load` hẹn giờ Windows; chạy chung với V8-5) | D 3 ván, P 1 ván PASS |
| V8-5 | ✅ Xong | 2026-12-19 | 270/271 (đỏ: `phase7-load` hẹn giờ Windows) | D/P/T/A đo FPS |
| V8-6 | ✅ Nghiệm thu đạt | 2026-12-19 | — | người dùng xác nhận |
| V8-7 | ✅ Đã deploy `v8.0` | 2026-12-19 | GitHub Actions xanh | D/P trên link Azure PASS |
| v8.1 | ✅ Đã deploy `v8.1` | 2026-12-19 | 270/271 (đỏ: `phase7-load` hẹn giờ Windows) | D/P PASS |
| v8.2 | ✅ Đã deploy `v8.2` | 2026-12-19 | 255/256 (đỏ: `phase7-load` hẹn giờ Windows) | D/P PASS |
| v8.3 | ✅ Đã deploy `v8.3` | 2026-12-19 | 255/256 (đỏ: `phase7-load` hẹn giờ Windows) | D/P PASS |
| v8.4 | ✅ Xong ở máy, chưa deploy (chuột phải nhấn một lần để nhắm) | 2026-12-23 | 257/258 (đỏ: `phase7-load` 15.14 ms; chạy lại riêng: xanh) | chưa thử: DevTools MCP bị phiên khác giữ |

## v1

Ghi chú Phase 3: test trình duyệt lần đầu FAIL bước 3.3 (thời gian chết 5.82 giây > 5.6). Nguyên nhân: server đếm giờ trận theo số tick, mà `setInterval(33.3ms)` trên Windows chạy ~37–39ms một lần, nên giờ trận chậm hơn giờ thật ~15% (hồi sinh, bất tử, hồi vật phẩm đều chậm; server cũng xử lý di chuyển chậm hơn client dự đoán). Đã sửa `server/index.js`: vòng tick chạy bù theo đồng hồ thật; thêm `tests/integration/tick-rate.test.js` (không có bản sửa thì test báo 54 tick thay vì 60 trong 2 giây). Chạy lại: 5.00 giây.


Ghi chú Phase 4: test cũ Phase 3 "đi qua súng lục khi cầm xà beng → tự nhặt; súng xuất hiện lại sau 20 giây" mâu thuẫn với luật mục 1 (súng cùng loại tự nhặt, cộng đạn): người chơi đứng yên trên chỗ đặt súng nên nhặt lại ngay khi súng hiện lại. Người dùng đồng ý (2026-12-08, thẻ quyết định) sửa 1 dòng: đưa người chơi ra xa trước khi chờ 20 giây. Tiêu chí không đổi.

Ghi chú Phase 5: Phòng chung luôn có bot (luôn đủ 10 nhân vật), mâu thuẫn với test cũ Phase 2–3 giả định phòng chỉ có người thật (`players.length === 2`, A đánh B không bị bot xen vào). Người dùng đồng ý (2026-12-08, thẻ quyết định): thêm tùy chọn `bots` cho `startServer` (game thật luôn bật), `tests/helpers.js` → `withServer` mặc định `bots: false`, test Phase 5 truyền `bots: true`. Không sửa file test cũ, tiêu chí giữ nguyên.

Ghi chú Phase 7:
- Load test (tick < 15ms) có thể thỉnh thoảng đỏ trên máy Windows này: khoảng 1/8 lần có 1 tick 16.9ms. Nguyên nhân là hệ điều hành tạm dừng tiến trình (tick chậm gần như không dùng CPU), không phải code. Đã nâng ưu tiên tiến trình server và tách client giả sang worker. Tiêu chí 15ms giữ nguyên. Gặp đỏ thì chạy lại `npm test`.
- Giả lập mạng của DevTools không làm chậm WebSocket. Test 4G dùng `tests/browser/netsim-4g.js` làm initScript.
- Người dùng đã xác nhận "game hoàn tất" (2026-12-09).

Ghi chú Phase 8:
- Đã deploy trên subscription **Azure for Students**: resource group `last-stand-rg` (East Asia), plan B1 Linux `last-stand-plan`, web app `last-stand-7k3q`. **Tốn tiền theo giờ** đến khi chạy `az group delete --name last-stand-rg --yes`.
- Southeast Asia không dùng được: subscription sinh viên chỉ cho centralindia/japanwest/eastasia/koreacentral/malaysiawest.
- Lần thử đầu tạo nhầm nhóm `last-stand-rg` **trống** ở subscription công ty `sub-stb-coe-sandbox-001` (hết quota B1 nên dừng). Nhóm đó còn đó, chờ người dùng bảo xóa.
- GitHub Actions chưa chạy được: chưa có GitHub remote, chưa bật publish profile.
