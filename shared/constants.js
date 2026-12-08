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
  INPUT_BURST: 3,         // số input tối đa server xử lý trong 1 tick (bù gói đến dồn), trung bình vẫn 1 input/tick
  ROOM_SIZE: 10,          // nhân vật mỗi phòng (người thật tối đa 10)
  MAX_ROOMS: 8,           // kể cả Phòng chung
  ROOMS_PER_IP: 2,
  ROOM_EMPTY_MS: 60000,   // phòng người tạo không còn người thật thì xóa sau 60 giây
};
