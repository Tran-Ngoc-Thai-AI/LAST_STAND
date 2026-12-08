// Hằng số game dùng chung cho server và client (mục 8 project_plan.md).
export const C = {
  TICK_RATE: 30,          // lần/giây
  RUN_SPEED: 7,           // m/s
  WALK_SPEED: 3,          // m/s
  JUMP_SPEED: 5,          // m/s
  GRAVITY: 18,            // m/s²
  PLAYER_RADIUS: 0.4,     // nửa bề ngang hộp va chạm của người chơi (m)
  PLAYER_HEIGHT: 1.8,     // m
  EYE_HEIGHT: 1.6,        // m
  STEP_HEIGHT: 0.4,       // bậc cao nhất leo được (m)
  MAX_PITCH: 1.5,         // rad
  MAX_HP: 100,
  RESPAWN_MS: 5000,
  SPAWN_PROTECT_MS: 2000, // bất tử sau hồi sinh (bắn là mất)
  ITEM_RESPAWN_MS: 20000,
  ITEM_RESPAWN_STRONG_MS: 30000, // súng mạnh
  DROP_TTL_MS: 30000,     // súng rơi (chết / đổi súng) mất sau 30 giây
  MAX_ARMOR: 100,
  HEALTH_PACK: 25,
  ARMOR_PACK: 15,
  ARMOR_ABSORB: 2 / 3,    // giáp đỡ 2/3 sát thương
  PICKUP_RADIUS: 1.2,
  HEAD_HEIGHT: 1.45,      // từ độ cao này trở lên là đầu
  INPUT_BURST: 3,         // số input tối đa server xử lý trong 1 tick (bù gói đến dồn), trung bình vẫn 1 input/tick
  ROOM_SIZE: 10,          // nhân vật mỗi phòng (người thật tối đa 10)
  MAX_ROOMS: 8,           // kể cả Phòng chung
  ROOMS_PER_IP: 2,
  ROOM_EMPTY_MS: 60000,   // phòng người tạo không còn người thật thì xóa sau 60 giây
};
