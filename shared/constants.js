// Hằng số game dùng chung cho server và client (mục 8 project_plan.md).
export const C = {
  TICK_RATE: 30,          // lần/giây
  RUN_SPEED: 7,           // m/s
  WALK_SPEED: 3,          // m/s
  JUMP_SPEED: 6.9,        // m/s → nhảy cao v²/2g ≈ 1.32 m (v3: ≥ 1.3 m để lên thùng nhỏ)
  CRATE_SMALL_H: [1.0, 1.2], // v3: thùng nhỏ nhảy lên được
  CRATE_LARGE_MIN_H: 1.6,    // v3: thùng lớn cao hơn mức này, không nhảy lên được
  GRAVITY: 18,            // m/s²
  PLAYER_RADIUS: 0.4,     // nửa bề ngang hộp va chạm của người chơi (m)
  PLAYER_HEIGHT: 1.8,     // m
  EYE_HEIGHT: 1.65,       // m (v2: 1.6 → 1.65, người dùng duyệt 2026-12-09); tầm mắt = chiều cao − 0.15
  // Ngồi (v2, Phase 10)
  CROUCH_HEIGHT: 1.1,     // m → tầm mắt 0.95
  CROUCH_SPEED: 3,        // m/s
  CROUCH_SPREAD: 0.6,     // hệ số tản đạn / giật khi ngồi
  CROUCH_MS: 150,         // thời gian chuyển tư thế
  // Cảm ứng (v3): chạm nhanh < TAP_MS và lệch < TAP_PX = bắn 1 phát; lệch ≥ TAP_PX = kéo ngắm; giữ yên ≥ TAP_MS = bắn liên tục
  TAP_MS: 200,
  TAP_PX: 12,
  STEP_HEIGHT: 0.4,       // bậc cao nhất leo được (m)
  MAX_PITCH: 1.5,         // rad
  MAX_HP: 100,
  RESPAWN_MS: 5000,
  SPAWN_PROTECT_MS: 2000, // bất tử sau hồi sinh (bắn là mất)
  ITEM_RESPAWN_MS: 20000,
  ITEM_RESPAWN_STRONG_MS: 30000, // súng mạnh
  DROP_TTL_MS: 30000,     // súng rơi (chết / đổi súng) mất sau 30 giây
  HEALTH_PACK: 25,
  PICKUP_RADIUS: 1.2,
  HEAD_HEIGHT: 1.45,      // từ độ cao này trở lên là đầu
  INPUT_BURST: 3,         // số input tối đa server xử lý trong 1 tick (bù gói đến dồn), trung bình vẫn 1 input/tick
  ROOM_SIZE: 10,          // nhân vật mỗi phòng (người thật tối đa 10)
  MAX_ROOMS: 8,           // kể cả Phòng chung
  ROOMS_PER_IP: 2,
  ROOM_EMPTY_MS: 60000,   // phòng người tạo không còn người thật thì xóa sau 60 giây
  // Bot, mức "Thường" (Phase 5)
  BOT_REACT_MIN_MS: 250,  // thấy địch → chờ phản xạ rồi mới bắn
  BOT_REACT_MAX_MS: 400,
  BOT_AIM_ERROR: (3 * Math.PI) / 180, // sai số ngắm ±3°
  BOT_LOW_HP: 35,         // máu dưới mức này thì đi tìm hộp máu
  BOT_VIEW_RANGE: 60,     // m
  BOT_FOV: 2.4,           // góc nhìn (rad, ~140°)
  BOT_STUCK_MS: 2000,     // 2 giây không đi được → đổi hướng / đổi mục tiêu
  // Ổn định, chống gian lận (Phase 7)
  LAG_COMP_MS: 200,       // bù trễ khi bắn: tua vị trí người khác về tối đa 200ms trước
  MAX_CONNECTIONS: 80,    // tổng kết nối WebSocket trên server
  MAX_MSGS_PER_SEC: 120,  // client thật gửi ~31 gói/giây (30 input + 1 ping); quá mức này là spam → ngắt
  MAX_PACKET_BYTES: 16 * 1024,
  IDLE_KICK_MS: 60000,    // không thao tác 60 giây → đá về sảnh
  HEARTBEAT_MS: 20000,    // server ping giữ kết nối (proxy Azure cắt kết nối im lặng)
  // Giới hạn tài nguyên v2 (plan mục 2; nhân vật nâng 5.000 → 11.000 theo người dùng duyệt ở Phase 12)
  ASSET_MAX_TRIS: { character: 11000, viewWeapon: 4000, worldWeapon: 800 },
  ASSET_MAX_TEXTURE: 1024,
  ASSET_MAX_TOTAL_BYTES: 15 * 1024 * 1024,
};
