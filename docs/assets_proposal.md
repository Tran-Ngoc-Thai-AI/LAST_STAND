# Đề xuất tài nguyên v2 (Phase 9)

> **2026-12-09: người dùng duyệt bộ nhân vật phương án A** (Ultimate Modular Men Pack). Câu 2–3 ở mục 4 (FBX → GLB, xà beng / hoạt ảnh làm bằng code) **chưa trả lời**, sẽ hỏi lại trước Phase 13.

Ngày 2026-12-09. Chưa tải file nào. Các trang nguồn được đọc ngày 2026-12-09.

**Luật lọc:** chỉ CC0, không Half-Life / Valve, không rip từ game khác. Loại hết các mẫu CC-BY, ví dụ 2 xà beng trên poly.pizza (Poly by Google, J-Toastie) và dao "Combat Knife" của J-Toastie. Mẫu tên "Half Life Crowbar" cũng bị loại.

**Giới hạn (plan v2, mục 2):** nhân vật ≤ 5.000 đa giác, súng góc nhìn 1 ≤ 4.000, súng nhỏ ≤ 800, texture ≤ 1024², cả game ≤ 15 MB.

> ⚠️ **Trang nguồn không công bố số đa giác, dung lượng từng file hay tên từng hoạt ảnh.** Các cột đó ghi "đo sau khi tải". Sau khi anh/chị duyệt, tôi tải gói, đo bằng script (đọc .glb: số tam giác, texture, tên hoạt ảnh) và báo bảng số thật **trước khi** đưa vào game. Mẫu nào vượt giới hạn sẽ được giảm đa giác, hoặc đổi mẫu khác và báo lại.

---

## 1. Nhân vật (cần 4–6 mẫu)

| Phương án | Nguồn | Giấy phép | Định dạng | Nội dung | Đa giác | Ghi chú |
|---|---|---|---|---|---|---|
| **A (đề xuất)** Ultimate Modular Men Pack | [quaternius.com](https://quaternius.com/packs/ultimatemodularcharacters.html) · [ảnh](https://quaternius.com/assets/images/fullres/modularcharacters.jpg) | CC0 | FBX, OBJ, **glTF**, Blend | 11 nhân vật ghép 4 phần, **24 hoạt ảnh** dùng chung khung xương | đo sau khi tải | Trang không ghi tên từng nhân vật. Tải xong tôi chọn 5 mẫu gần nhất với lính / nhà khoa học / bảo vệ / kỹ sư / công nhân |
| B. Toon Shooter Game Kit | [quaternius.com](https://quaternius.com/packs/toonshootergamekit.html) · [ảnh](https://quaternius.com/assets/images/fullres/toonshootergamekit.jpg) | CC0 | FBX, OBJ, glTF, Blend | 74 model, nhân vật có **17 hoạt ảnh**, kèm súng | đo sau khi tải | Phong cách hoạt hình, hợp game bắn súng nhưng kém "chất Half-Life" |
| C. Universal Base Characters + Universal Animation Library | [nhân vật](https://quaternius.com/packs/universalbasecharacters.html) · [hoạt ảnh](https://quaternius.com/packs/universalanimationlibrary.html) | CC0 | glTF / GLB | 6 thân người gốc (nam / nữ) + 120+ hoạt ảnh (bản miễn phí chỉ có một phần) | **~13.000** (trang ghi) | Vượt giới hạn 5.000, phải giảm đa giác. Thân người trơn, không có quần áo lính / áo blouse |

**Hoạt ảnh cần có:** đứng, chạy, đi, ngồi, đi khi ngồi, nhảy, bắn, đánh gần, trúng đạn, chết. Trang của A và B không liệt kê tên hoạt ảnh, nên tôi sẽ đối chiếu sau khi tải. Cách bù khi thiếu:
- **Ngồi / đi khi ngồi** (dễ thiếu nhất, các trang đều không nhắc): **gập khớp hông + gối bằng code** trên chính khung xương lúc chạy game (three.js xoay xương), không cần Blender. Máy này **chưa cài Blender**.
- **Trúng đạn:** giật thân trên bằng code (xoay xương ngực ~150ms).
- **Đánh gần / bắn** nếu thiếu: lấy từ Universal Animation Library (CC0) khi cùng khung xương. Nếu không cùng khung xương thì làm bằng code như trên.
- Muốn dựng trong Blender thì cần anh/chị cài Blender. Tôi không tự cài.

Màu áo: tô màu vật liệu áo theo 8 màu (plan Phase 12), không cần file riêng.

## 2. Vũ khí

| Vũ khí (id) | Đề xuất | Nguồn | Giấy phép | Định dạng | Đa giác |
|---|---|---|---|---|---|
| Xà beng (`crowbar`) | **Tự dựng bằng code** (hình trụ cong + đầu dẹt, ~200 tam giác, như v1 nhưng tròn và có màu kim loại) | — | của dự án | — | ~200 |
| Dao (`knife`) | Quaternius "Knife" | [poly.pizza/m/N9bfPFP1hr](https://poly.pizza/m/N9bfPFP1hr) | CC0 (đã kiểm tra trên trang) | FBX / glTF | đo sau khi tải |
| Súng lục (`pistol`) | Quaternius "Pistol" | [poly.pizza/m/52kQzphmeF](https://poly.pizza/m/52kQzphmeF) | ghi Quaternius, **sẽ kiểm tra CC0 trên trang trước khi tải** | glTF | đo sau khi tải |
| Súng ổ quay (`revolver`) | Quaternius "Revolver" | [poly.pizza/m/E7IaG9TptR](https://poly.pizza/m/E7IaG9TptR) | CC0 (đã kiểm tra) | FBX / glTF | đo sau khi tải |
| Tiểu liên (`smg`) | Ultimate Guns Pack (40 súng) | [quaternius.com](https://quaternius.com/packs/ultimategun.html) · [ảnh](https://quaternius.com/assets/images/fullres/ultimategun.jpg) | CC0 | FBX, OBJ, Blend (**không có glTF**) | đo sau khi tải |
| Shotgun (`shotgun`) | Quaternius "Shotgun" | [poly.pizza/m/ZmPTnh7njL](https://poly.pizza/m/ZmPTnh7njL) | sẽ kiểm tra CC0 | glTF | đo sau khi tải |
| Bắn tỉa (`sniper`) | Súng bắn tỉa trong Ultimate Guns Pack (trang itch.io có tag "sniper") | [itch.io](https://quaternius.itch.io/50-lowpoly-guns) | CC0 | FBX, OBJ, Blend, zip 7 MB | đo sau khi tải |

Ghi chú vũ khí:
- **Không tìm được xà beng CC0** (các mẫu tìm thấy đều CC-BY hoặc mang tên Half-Life), nên đề xuất tự dựng bằng code.
- **Không tìm được nỏ CC0** → dùng súng bắn tỉa (plan ghi "nỏ / súng bắn tỉa").
- **Tiểu liên + bắn tỉa chỉ có FBX/OBJ.** Đổi sang .glb cần một trong 3 cách, **anh/chị chọn**:
  1. Cài Blender, rồi tôi chạy script xuất .glb (anh/chị cài).
  2. Thêm công cụ dòng lệnh `fbx2gltf` (npm, chỉ dùng lúc chuẩn bị tài nguyên, không vào game). Đây là thư viện mới nên cần anh/chị đồng ý.
  3. Tìm bản glTF của 2 súng này trên poly.pizza (Quaternius đăng nhiều súng ở đó) khi tải.
- **Bản nhỏ** (≤ 800 đa giác, cho tay người khác và súng trên đất): giảm đa giác từ bản góc nhìn 1. Nếu bản gốc đã ≤ 800 thì dùng luôn.
- **Tay cầm góc nhìn 1:** chưa tìm được tay rời CC0. Đề xuất dùng tay của chính model nhân vật đã chọn (cắt phần cánh tay). Nếu không được thì dựng tay khối bằng code.

## 3. Ước tính dung lượng

Hiện tại game tải **453 KB** sau khi nén gzip (2,1 MB chưa nén). Gói vũ khí Quaternius khoảng 7 MB cho cả zip, mỗi súng thường dưới 200 KB. Nhân vật low-poly có hoạt ảnh thường 0,5–2 MB mỗi mẫu. Với 5 nhân vật + 7 vũ khí × 2 bản, ước tính **5–10 MB, dưới giới hạn 15 MB**. Số thật đo sau khi tải.

## 4. Cần anh/chị quyết

1. Bộ nhân vật: **A** (đề xuất), B hay C?
2. Cách đổi FBX → GLB cho tiểu liên / bắn tỉa: 1, 2 hay 3?
3. Đồng ý xà beng tự dựng bằng code, và ngồi / trúng đạn làm bằng code nếu gói không có?
4. Đồng ý cho tôi **tải các gói / file đã liệt kê ở trên** (chỉ từ quaternius.com, quaternius.itch.io, poly.pizza) vào thư mục tạm để đo, rồi báo bảng số thật trước khi đưa vào `public/assets/` (Phase 12–13)?
---

## 5. Số đo thật — Ultimate Modular Men Pack (2026-12-09)

Nguồn: thư mục Google Drive của Quaternius (`Individual Characters/glTF`), người dùng tự tải vì Google Drive chặn tải tự động. `License.txt` trong gói: **CC0 1.0**. Đo bằng `scripts/glb-info.js`.

| Mẫu | Tam giác | Đỉnh | Dữ liệu (MB) | Trong đó hoạt ảnh | Texture |
|---|---|---|---|---|---|
| Worker (công nhân áo phản quang) | 5.240 | 10.534 | 0,91 | 0,32 | không (chỉ màu vật liệu) |
| Farmer | 5.476 | 11.006 | 0,93 | 0,32 | không |
| Punk | 5.500 | 11.040 | 0,93 | 0,32 | không |
| Casual_2 | 5.776 | 11.660 | 0,98 | 0,32 | không |
| Casual_Hoodie | 6.206 | 12.518 | 1,02 | 0,32 | không |
| Beach | 6.578 | 13.296 | 1,06 | 0,32 | không |
| Suit (com-lê) | 7.674 | 15.349 | 1,17 | 0,32 | không |
| Swat (lính đặc nhiệm) | 8.794 | 16.270 | 1,21 | 0,32 | không |
| Adventurer | 10.202 | 20.571 | 1,43 | 0,32 | không |
| Spacesuit (đồ bảo hộ sci-fi) | 10.558 | 20.710 | 1,47 | 0,32 | không |
| King | 11.110 | 21.701 | 1,52 | 0,32 | không |

- **Không mẫu nào dưới giới hạn 5.000 tam giác** của plan.
- Cả 11 mẫu dùng chung 1 khung xương 62 xương và cùng 24 hoạt ảnh: Death, Gun_Shoot, HitRecieve, HitRecieve_2, Idle, Idle_Gun, Idle_Gun_Pointing, Idle_Gun_Shoot, Idle_Neutral, Idle_Sword, Interact, Kick_Left, Kick_Right, Punch_Left, Punch_Right, Roll, Run, Run_Back, Run_Left, Run_Right, Run_Shoot, Sword_Slash, Walk, Wave.
- **Thiếu:** ngồi, đi khi ngồi, nhảy → làm bằng code (đã duyệt ở Phase 9).
- **Có sẵn:** đứng, đi, chạy, bắn, đánh gần (Sword_Slash), trúng đạn, chết.
