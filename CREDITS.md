# CREDITS — nguồn và giấy phép tài nguyên

Mọi file trong `public/assets/` phải có một dòng ở đây và một mục trong `public/assets/manifest.json` (cùng `source`, `license`).
Chỉ dùng CC0 hoặc giấy phép tương đương cho phép dùng thương mại. Không dùng tài nguyên Half-Life / Valve hay tài nguyên rip từ game khác.

Âm thanh (Web Audio trong `public/js/audio.js`) và texture map (vẽ bằng canvas trong `public/js/render.js`) là tự tạo bằng code, không có file ngoài.

| File | Tác giả | Nguồn | Giấy phép |
|---|---|---|---|
| `public/vendor/three.module.js`, `three.core.js`, `addons/**` | three.js authors | https://github.com/mrdoob/three.js (r187) | MIT |
| `public/assets/characters/soldier.glb` (Swat), `scientist.glb` (Spacesuit), `guard.glb` (Suit), `worker.glb` (Worker), `civilian.glb` (Casual_2), `anims.glb` (khung xương + 8 hoạt ảnh của Worker) | Quaternius | Ultimate Modular Men Pack, https://quaternius.com/packs/ultimatemodularcharacters.html (thư mục Google Drive trong nút Download, bản glTF). Đã đổi sang .glb, bỏ hoạt ảnh thừa và UV bằng `scripts/prep-characters.js` | CC0 1.0 |
| `public/assets/weapons/` `knife-view.glb`, `knife-world.glb`, `pistol-view.glb`, `pistol-world.glb`, `revolver-view.glb`, `revolver-world.glb`, `shotgun-view.glb`, `shotgun-world.glb`, `smg-view.glb`, `smg-world.glb`, `sniper-view.glb`, `sniper-world.glb` | Quaternius | poly.pizza: Knife https://poly.pizza/m/N9bfPFP1hr, Pistol https://poly.pizza/m/52kQzphmeF, Revolver https://poly.pizza/m/E7IaG9TptR, Shotgun https://poly.pizza/m/ZmPTnh7njL, Submachine Gun https://poly.pizza/m/7ehatxr7FY, Sniper Rifle https://poly.pizza/m/ASOMZIErq3. Bỏ UV, bản world giảm đa giác (≤ 800 tam giác) bằng `scripts/prep-weapons.js` | CC0 1.0 |
| `public/assets/weapons/` `rifle-view.glb`, `rifle-world.glb`, `ak47-view.glb`, `ak47-world.glb`, `bullpup-view.glb`, `bullpup-world.glb`, `smg2-view.glb`, `smg2-world.glb`, `sawedoff-view.glb`, `sawedoff-world.glb`, `marksman-view.glb`, `marksman-world.glb`, `health-world.glb` (v3) | Quaternius | poly.pizza: Assault Rifle https://poly.pizza/m/Bgvuu4CUMV, Ak47 https://poly.pizza/m/em1Hi9GuCv, Bullpup https://poly.pizza/m/iKAlIbHUFD, Smg https://poly.pizza/m/HIlxGx1pPH, Shotgun Sawed Off https://poly.pizza/m/29FXKu7G91, Sniper Rifle https://poly.pizza/m/XCIC2Ae4Rb, First Aid Kit https://poly.pizza/m/Hp80p6148W (trang ghi "Licence: CC0 1.0", tác giả Quaternius). Bỏ UV, bản world giảm đa giác (≤ 800 tam giác) bằng `scripts/prep-weapons.js` | CC0 1.0 |
