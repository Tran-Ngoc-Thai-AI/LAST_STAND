# Kiểm kê model 3D — v3 (Phase 16, 10/12/2026)

Luật v3: vật phẩm nào xuất hiện trong game đều phải có model 3D thật trong `manifest.json`. Chỉ dùng CC0 cùng nguồn đã duyệt ở v2 (Quaternius trên quaternius.com / poly.pizza). Chỉ thêm súng bắn tức thì (hitscan), tối đa 6 súng mới.

## 1. Vũ khí và vật phẩm hiện có (nhánh `v3` = v2.0)

| Món | Nằm ở đâu | Model 3D thật? | Ghi chú | Phase 19 |
|---|---|---|---|---|
| Xà beng `crowbar` | vũ khí mặc định (50%) | ❌ dựng bằng code (khối hộp, `weapons3d.js`) | Không có model CC0 (các mẫu trên poly.pizza là CC-BY hoặc tên "Half Life Crowbar") | **Xóa** (luật v3) |
| Dao `knife` | vũ khí mặc định | ✅ `knife-view.glb`, `knife-world.glb` | Quaternius "Knife" CC0 | Giữ, thành vũ khí mặc định duy nhất |
| Súng lục `pistol` | map 4 chỗ | ✅ `pistol-*.glb` | Quaternius "Pistol" CC0 | Giữ |
| Súng ổ quay `revolver` | map 1 chỗ | ✅ `revolver-*.glb` | Quaternius "Revolver" CC0 | Giữ |
| Tiểu liên `smg` | map 3 chỗ | ✅ `smg-*.glb` | Quaternius "Submachine Gun" CC0 | Giữ |
| Shotgun `shotgun` | map 2 chỗ | ✅ `shotgun-*.glb` | Quaternius "Shotgun" CC0 | Giữ |
| Bắn tỉa `sniper` | map 2 chỗ (tầng 2) | ✅ `sniper-*.glb` | Quaternius "Sniper Rifle" CC0 | Giữ |
| Hộp máu `health` | map 4 chỗ | ❌ khối hộp trắng (`render.js`, `boxGeo`) | Có model CC0 cùng nguồn (mục 3) | **Giữ, thay bằng model 3D** (Q3 mặc định) |
| Áo giáp `armor` | map 3 chỗ + ô HUD | ❌ khối hộp xanh | Luật v3 xóa hẳn | **Xóa** |

Tổng điểm đặt súng trên map v2: **12** (pistol 4, smg 3, shotgun 2, sniper 2, revolver 1). Phase 19 cần ≥ 18 (×1,5).

## 2. Ứng viên súng mới (CC0, Quaternius, poly.pizza)

Giấy phép đọc trực tiếp trên từng trang (10/12/2026). Dung lượng / số tam giác đo khi tải ở Phase 19; giới hạn v2: bản góc nhìn 1 ≤ 4.000 tam giác, bản nhỏ ≤ 800 (giảm bằng `scripts/prep-weapons.js`).

| # | Đề xuất id | Tên trang | Trang | Giấy phép | Nhóm / kiểu bắn | Chọn cho v3 |
|---|---|---|---|---|---|---|
| 1 | `rifle` | Assault Rifle | https://poly.pizza/m/Bgvuu4CUMV | CC0 | súng trường, tự động | ✅ |
| 2 | `ak47` | Ak47 | https://poly.pizza/m/em1Hi9GuCv | CC0 | súng trường, tự động, mạnh hơn / giật hơn | ✅ |
| 3 | `bullpup` | Bullpup | https://poly.pizza/m/iKAlIbHUFD | CC0 | súng trường, bắn loạt nhanh / chính xác | ✅ |
| 4 | `smg2` | Smg | https://poly.pizza/m/HIlxGx1pPH | CC0 | tiểu liên nhỏ, bắn rất nhanh, yếu | ✅ |
| 5 | `sawedoff` | Shotgun Sawed Off | https://poly.pizza/m/29FXKu7G91 | CC0 | shotgun ngắn, tầm gần, nhiều viên | ✅ |
| 6 | `marksman` | Sniper Rifle (mẫu khác) | https://poly.pizza/m/XCIC2Ae4Rb | CC0 | súng trường bán tự động tầm xa, không ống ngắm | ✅ |
| 7 | — | Assault Rifle (mẫu khác) | https://poly.pizza/m/K2lXTYFSLC, https://poly.pizza/m/fpLucho45C | CC0 | trùng nhóm súng trường | `ideas_v4.md` |
| 8 | — | Submachine Gun (mẫu khác) | https://poly.pizza/m/nsP3JukU73 | CC0 | trùng nhóm tiểu liên | `ideas_v4.md` |
| 9 | — | Pistol (2 mẫu khác) | https://poly.pizza/m/Jyn9qex4ba, https://poly.pizza/m/ldAlSSvuqT | CC0 | trùng nhóm súng lục | `ideas_v4.md` |
| 10 | — | Sniper Rifle (mẫu khác) | https://poly.pizza/m/TKaBjAEofL | CC0 | trùng nhóm bắn tỉa | `ideas_v4.md` |
| 11 | — | Shotgun (mẫu khác) | https://poly.pizza/m/DcNE0HVdW8 | CC0 | trùng nhóm shotgun | `ideas_v4.md` |
| — | ✖ | 9mm Pistol | https://poly.pizza/m/BoZWhFdsj4 | **CC-BY 3.0** | — | **Loại** (không phải CC0) |
| — | ✖ | Grenade Launcher, Turret Gun, Bazooka | poly.pizza | — | đạn bay / không cầm tay | **Loại** (v3 chỉ hitscan) |

Không tìm được súng máy (LMG) cầm tay CC0 của Quaternius.

## 3. Hộp máu

| Tên trang | Trang | Giấy phép | Chọn |
|---|---|---|---|
| First Aid Kit | https://poly.pizza/m/Hp80p6148W | CC0 | ✅ (ưu tiên; đo kích thước lúc tải, ≤ 800 tam giác như súng nhỏ) |
| First Aid Kit (mẫu khác) | https://poly.pizza/m/wP00rePSRD | CC0 | dự phòng |
| Pickup Health | https://poly.pizza/m/ijqVDSeIM5 | CC0 | dự phòng |

Kết luận Q3: **giữ hộp máu**, thay khối hộp bằng model 3D CC0 ở Phase 19.
