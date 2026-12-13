// v7: vị trí tay góc nhìn thứ nhất theo từng vũ khí (toạ độ trong nhóm súng: đuôi súng ở z ≈ 0.12, nòng hướng −z).
// rot = góc xoay tay phải (dao nghiêng như model). right = chỗ tay phải nắm báng / cò; left = tay trái (ốp nòng súng dài, ôm dưới tay phải với súng lục / ổ quay); dao một tay.
// File không dùng three.js để test đọc được bảng trong Node.
const PISTOL = { right: [0, -0.07, 0.08], left: [-0.03, -0.095, 0.06] };
export const HAND_POSE = {
  knife: { right: [0, -0.045, 0.115], rot: [0.3, 0, 0], left: null },
  pistol: PISTOL,
  revolver: PISTOL,
  smg: { right: [0, -0.07, 0.0], left: [0, -0.045, -0.17] },
  smg2: { right: [0, -0.07, 0.02], left: [0, -0.045, -0.14] },
  sawedoff: { right: [0, -0.06, 0.0], left: [0, -0.045, -0.22] },
  shotgun: { right: [0, -0.06, -0.1], left: [0, -0.045, -0.4] },
  rifle: { right: [0, -0.07, -0.12], left: [0, -0.045, -0.42] },
  ak47: { right: [0, -0.07, -0.1], left: [0, -0.045, -0.4] },
  bullpup: { right: [0, -0.07, -0.2], left: [0, -0.045, -0.43] },
  sniper: { right: [0, -0.06, -0.14], left: [0, -0.045, -0.45] },
  marksman: { right: [0, -0.06, -0.13], left: [0, -0.045, -0.44] },
};
