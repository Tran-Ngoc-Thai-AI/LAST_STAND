// Não bot. Mỗi tick bot tạo một lệnh `input` giống hệt người chơi, rồi Rooms đưa vào Game.input() như người.
// Bot chỉ dùng những gì người chơi cũng thấy: vị trí người khác khi nhìn thấy được (không bị tường che),
// vị trí đồ trên map. Không đọc dữ liệu ẩn, không có luật riêng.
import { C } from '../shared/constants.js';
import { WEAPONS, isGun } from '../shared/weapons.js';
import { pickMode, inPickRange } from '../shared/items.js';
import { buildNav, findPath, nearestNode } from '../shared/nav.js';
import { rayNear } from '../shared/cells.js';
import { solids, eyeHeight } from '../shared/physics.js';

const CALL_RANGE = 42; // m: bot dân tới giúp đồng đội vừa thấy địch. Chọn bằng scripts/siege-balance.mjs
export const BOT_NAMES = ['Sói', 'Báo', 'Hổ', 'Gấu', 'Ưng', 'Rắn', 'Cáo', 'Lửa', 'Sấm', 'Bão', 'Đá', 'Thép', 'Gió', 'Mèo', 'Cú', 'Nhím'];

const chest = (b) => (b.h ?? C.PLAYER_HEIGHT) * 0.66; // ngực theo tư thế (đứng 1.2m)
// Vật cản thấp (cao 0.9–1.3m) để ngồi nấp, tính một lần cho mỗi map.
const lowCache = new WeakMap();
const lowCovers = (map) => { let c = lowCache.get(map); if (!c) lowCache.set(map, (c = solids(map).filter((s) => s.maxY - s.minY >= 0.9 && s.maxY - s.minY <= 1.3))); return c; };
const angleDiff = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
const yawTo = (a, b) => Math.atan2(-(b.x - a.x), -(b.z - a.z));
const RAD = Math.PI / 180;
const AIM_OK = 6 * RAD; // chỉ bắn khi tâm ngắm đã xoay tới gần mục tiêu (không quay 180° bắn trúng ngay)

export class Bot {
  // level(): cấp độ hiện tại của phòng ('easy' | 'normal' | 'hard'), đọc lại mỗi lần suy nghĩ nên đổi giữa trận có hiệu lực ngay.
  constructor(game, id, level = () => 'normal') {
    this.game = game;
    this.id = id;
    this.levelOf = level;
    this.nav = buildNav(game.map);
    this.seq = 0;
    this.reset();
  }

  reset() {
    Object.assign(this, { lastHp: C.MAX_HP, dodgeUntil: 0, useCover: false, avoid: {}, goal: null, path: null, k: 0, planAt: 0, target: null, fireAt: 0, aimErr: [0, 0], aimAt: 0, strafe: 1, strafeAt: 0, stuckFrom: null, stuckAt: 0, blindUntil: 0, backUntil: 0, via: null, post: null });
  }

  get level() { return this.levelOf(); }
  get cfg() { return C.BOT_LEVELS[this.level] ?? C.BOT_LEVELS.normal; }

  rand(a, b) { return a + this.game.rng() * (b - a); }

  // Đứng ở mắt a có thấy điểm (x, y, z) không (không bị tường/sàn chắn).
  sees(a, x, y, z) {
    const o = [a.x, a.y + eyeHeight(a), a.z];
    const d = [x - o[0], y - o[1], z - o[2]];
    const dist = Math.hypot(...d);
    return rayNear(this.game.map, o, d.map((v) => v / dist), dist) >= dist - 0.05;
  }

  // Vật cản thấp sát bên (≤ 1.5m) nằm về phía địch: ngồi xuống là nấp được.
  coverToward(b, q) {
    return lowCovers(this.game.map).some((c) => {
      if (c.minY > b.y + 0.1 || c.maxY < b.y + 0.8) return false;
      const dx = Math.max(c.minX - b.x, 0, b.x - c.maxX), dz = Math.max(c.minZ - b.z, 0, b.z - c.maxZ);
      return Math.hypot(dx, dz) <= 1.5 && ((c.minX + c.maxX) / 2 - b.x) * (q.x - b.x) + ((c.minZ + c.maxZ) / 2 - b.z) * (q.z - b.z) > 0;
    });
  }

  // Địch gần nhất đang nhìn thấy. Địch đang bám thì không cần nằm trong góc nhìn.
  findTarget(p) {
    let best = null, bd = Infinity;
    for (const q of this.game.players.values()) {
      if (q === p || !q.alive || (p.team && q.team === p.team)) continue;
      const b = q.body, dist = Math.hypot(b.x - p.body.x, b.y - p.body.y, b.z - p.body.z);
      if (dist > this.cfg.viewRange || dist >= bd) continue;
      if (q !== this.target && Math.abs(angleDiff(yawTo(p.body, b), p.yaw)) > C.BOT_FOV / 2) continue;
      if (!this.sees(p.body, b.x, b.y + chest(b), b.z) && !this.sees(p.body, b.x, b.y + eyeHeight(b), b.z)) continue;
      best = q; bd = dist;
    }
    return best;
  }

  // Node gần nhất mà từ chỗ đứng nhìn thấy ở tầm đầu gối (không chọn node bên kia tường).
  nodeNear(pos) {
    const { nodes, edges } = this.nav;
    let best = -1, bd = Infinity;
    nodes.forEach((n, i) => {
      if (!edges[i].length) return;
      const d = Math.hypot(n.x - pos.x, n.z - pos.z) + Math.abs(n.y - pos.y) * 4;
      if (d < bd && d < 4 && this.sees({ x: pos.x, y: pos.y + 0.5 - C.EYE_HEIGHT, z: pos.z }, n.x, n.y + 0.5, n.z)) { bd = d; best = i; } // tia ngang tầm gối
    });
    return best;
  }

  // ---- v8: nhiệm vụ ở map hai phe. Vị trí con tin, điểm bom, khu cứu hộ là thông tin ai cũng thấy. ----
  // Trả đích, hoặc null = đứng giữ chỗ.
  mission(p) {
    const s = this.game.siege, map = this.game.map, b = p.body, far = (o) => Math.hypot(o.x - b.x, o.z - b.z) + Math.abs(o.y - b.y) * 3;
    const go = (key, o) => ({ key, x: o.x, y: o.y, z: o.z });
    // súng / máu ở gần trên đường đi
    const items = this.game.items.filter((it) => it.active && !(this.avoid.key === 'item' + it.id && this.game.time < this.avoid.until));
    const near = (list, max) => { const it = list.filter((i) => far(i) <= max && Math.abs(i.y - b.y) < 2).sort((x, y) => far(x) - far(y))[0]; return it && { ...go('item' + it.id, it), item: it.id }; };
    const keep = this.goal?.item && items.find((i) => i.id === this.goal.item && pickMode(i, p));
    if (keep && far(keep) < 20) return this.goal; // giữ đích cũ: trên cầu thang, đồ ở hai tầng lúc gần lúc xa
    const leading = s.hostages.some((h) => h.by === p.id);
    const pick = leading ? null : (p.hp < this.cfg.lowHp ? near(items.filter((i) => i.type === 'health'), 20) : null)
      ?? (WEAPONS[p.weapon].melee || p.weapon === 'pistol' ? near(items.filter((i) => isGun(i.type) && i.type !== 'pistol'), 14) : null);
    if (pick) return pick;
    const mates = [...this.game.players.values()].filter((q) => q.bot && q.alive && q.team === p.team).sort((x, y) => x.id - y.id), me = mates.indexOf(p);
    if (p.team === 'civ') {
      if (s.bomb.state === 'planted' && me <= 1) return this.guard(p, s.bomb, 3); // 2 bot giữ sát quả bom
      // đồng đội vừa nhìn thấy địch trong 3 giây qua thì báo cho cả nhà tới giúp
      const call = me > 0 && mates.filter((q) => q !== p && q.spot && this.game.time - q.spot.t < 3000).map((q) => q.spot).filter((o) => far(o) < CALL_RANGE).sort((x, y) => far(x) - far(y))[0];
      const led = me > 0 && s.hostages.find((h) => h.by != null);
      if (led) { // cứu 1 con tin là thua → ai gần trại hơn người dẫn thì chặn trước khu cứu hộ, còn lại đuổi theo
        const z = map.rescueZone, zx = (z.minX + z.maxX) / 2, lead = this.game.players.get(led.by)?.body ?? led.body, toZone = (o) => Math.hypot(zx - o.x, z.minZ - o.z);
        return toZone(b) < toZone(lead) ? this.guard(p, { x: zx, y: z.y, z: z.minZ - 4 }, 6) : go(`led${Math.round(lead.x / 3)},${Math.round(lead.z / 3)}`, lead);
      }
      if (call) return go(`call${Math.round(call.x / 3)},${Math.round(call.z / 3)}`, call);
      if (s.bomb.state === 'ready' && me === 0) { const t = map.bombSites[s.round % map.bombSites.length]; return go('site' + t.id, t); } // một bot đi đặt bom; chết thì bot kế tiếp thành số 0
      return this.guard(p, s.hostages[me % s.hostages.length].body);
    }
    // ít người hơn phe dân: thôi tấn công, lui về giữ trại (số người sống hiện trên màn hình mọi người)
    if (s.bomb.state !== 'planted' && !leading && s.alive('sol').length < s.alive('civ').length) return this.guard(p, map.bombSites[me % map.bombSites.length], 8);
    if (s.bomb.state === 'planted' && [...mates].sort((x, y) => Math.hypot(x.body.x - s.bomb.x, x.body.z - s.bomb.z) - Math.hypot(y.body.x - s.bomb.x, y.body.z - s.bomb.z)).indexOf(p) < 2) return go('bomb', s.bomb);
    const z = map.rescueZone, home = { x: (z.minX + z.maxX) / 2, y: z.y, z: z.maxZ - 1.5 };
    if (leading) return go('home', home);
    const open = [0, 1].map((i) => (me + i) % s.hostages.length).filter((i) => !s.hostages[i].safe && s.hostages[i].by == null);
    if (!open.length) { const h = s.hostages.find((h) => h.by != null); return h ? this.guard(p, h.body, 5) : go('home', home); } // đi kèm con tin về
    // mỗi nhóm vào nhà bằng một lối khác nhau, đổi theo ván
    if (this.via === null && map.entries) this.via = (s.round * 2 + (me % 2)) % map.entries.length;
    const e = map.entries?.[this.via];
    if (e && far(e) > 2.5 && b.z > e.z) return go('entry' + this.via, e);
    this.via = -1;
    const h = s.hostages[open[0]].body;
    return go(`h${open[0]}:${Math.round(h.x)},${Math.round(h.z)}`, h);
  }

  // Hướng địch sẽ tới: điểm cách chỗ giữ ~6 m trên đường từ trung tâm phía địch.
  threat(p, n) {
    const from = p.team === 'civ' ? { x: 6, y: 3, z: 26 } : { x: 0, y: 3, z: -6 };
    const path = findPath(this.nav, nearestNode(this.nav, from), nearestNode(this.nav, n), true);
    return path?.length ? this.nav.nodes[path[Math.max(0, path.length - 4)]] : from;
  }

  // Giữ chỗ quanh một điểm: đứng 8–16 giây rồi đổi vị trí.
  guard(p, at, r = 5) {
    const moved = !this.post || Math.hypot(this.post.ax - at.x, this.post.az - at.z) > 4;
    if (moved || this.game.time > this.post.until) {
      const spots = this.nav.nodes.filter((n, i) => this.nav.edges[i].length && Math.abs(n.y - at.y) < 1 && Math.hypot(n.x - at.x, n.z - at.z) <= r);
      const n = spots[Math.floor(this.game.rng() * spots.length)] ?? at;
      this.post = { x: n.x, y: n.y, z: n.z, ax: at.x, az: at.z, until: this.game.time + this.rand(8000, 16000), yaw: yawTo(n, this.threat(p, n)) };
    }
    const t = this.post;
    if (Math.hypot(t.x - p.body.x, t.z - p.body.z) < 0.6 && Math.abs(t.y - p.body.y) < 1) return null;
    return { key: `g${t.x},${t.y},${t.z}`, x: t.x, y: t.y, z: t.z };
  }

  // Chọn đích khi không đánh nhau: máu thấp → hộp máu; cầm đồ cận chiến → súng gần nhất;
  // cấp Thường/Khó cầm súng thường → súng mạnh (Thường: trong 15m, Khó: cả map); còn lại → đi tuần.
  chooseGoal(p) {
    if (this.game.siege?.phase === 'live') {
      const g = this.mission(p);
      if (!g || this.avoid.key !== g.key || this.game.time >= this.avoid.until) return g;
    }
    const L = this.cfg, near15 = (it) => L.gunPriority >= 2 || Math.hypot(it.x - p.body.x, it.z - p.body.z) <= 15;
    const items = this.game.items.filter((it) => it.active && pickMode(it, p) === 'auto');
    const want = p.hp < L.lowHp ? items.filter((it) => it.type === 'health')
      : WEAPONS[p.weapon].melee ? items.filter((it) => isGun(it.type))
      : L.gunPriority && !WEAPONS[p.weapon].strong ? this.game.items.filter((it) => it.active && pickMode(it, p) === 'swap' && WEAPONS[it.type].strong && near15(it)) : [];
    const near = (list) => list.reduce((a, it) => (!a || Math.hypot(it.x - p.body.x, it.z - p.body.z) < Math.hypot(a.x - p.body.x, a.z - p.body.z) ? it : a), null);
    if (this.goal?.item && want.some((it) => it.id === this.goal.item)) return this.goal; // giữ đích cũ, không đổi qua lại
    const it = near(want.filter((it) => !(this.avoid.key === 'item' + it.id && this.game.time < this.avoid.until)));
    if (it) return { key: 'item' + it.id, x: it.x, y: it.y, z: it.z, item: it.id };
    if (this.goal && !this.goal.item) return this.goal; // đang đi tuần thì đi tiếp
    // đi tuần: lúc ghé chỗ có đồ, lúc tới điểm ngẫu nhiên
    const spots = this.game.items.filter((i) => i.active);
    const n = this.nav.nodes[Math.floor(this.game.rng() * this.nav.nodes.length)];
    const s = spots.length && this.game.rng() < 0.5 ? spots[Math.floor(this.game.rng() * spots.length)] : n;
    return { key: `p${s.x},${s.y},${s.z}`, x: s.x, y: s.y, z: s.z };
  }

  plan(p) {
    const from = this.nodeNear(p.body), to = this.nodeNear(this.goal);
    this.path = findPath(this.nav, from, to, !this.cfg.jumpCrates);
    this.k = 0;
    this.planAt = this.game.time + 3000;
    if (!this.path) this.goal = null; // không tới được: lần sau chọn đích khác
  }

  // Hướng đi theo đường A*: trả yaw, hoặc null nếu đã tới đích.
  steer(p) {
    const b = p.body, game = this.game;
    const goal = this.chooseGoal(p);
    if (!goal) { this.goal = null; this.path = null; return null; } // v8: giữ chỗ
    if (!this.goal || goal.key !== this.goal.key) { this.goal = goal; this.path = null; }
    if (this.goal.item && !game.items.some((it) => it.id === this.goal.item && it.active)) { this.goal = null; return null; }
    if (!this.path || game.time >= this.planAt) this.plan(p);
    if (!this.path) return null;
    const nodes = this.nav.nodes;
    while (this.k < this.path.length) {
      const w = nodes[this.path[this.k]];
      if (Math.hypot(w.x - b.x, w.z - b.z) < 0.6 && Math.abs(w.y - b.y) < 1) this.k++;
      else {
        // cạnh nhảy (lên thùng nhỏ): đến sát mép thì nhảy
        const from = this.path[this.k - 1];
        this.jumpNow = from != null && this.nav.jumps?.has(`${from},${this.path[this.k]}`) && b.onGround && w.y - b.y > C.STEP_HEIGHT && Math.hypot(w.x - b.x, w.z - b.z) < 2.1; // cạnh dài 2m (lưới), bị mép thùng chặn ở ~1.6m
        return yawTo(b, w);
      }
    }
    if (Math.hypot(this.goal.x - b.x, this.goal.z - b.z) < 0.3) { this.goal = null; this.path = null; return null; }
    return yawTo(b, this.goal);
  }

  works(p) {
    const k = this.goal?.key ?? '';
    if (!/^(site|bomb|h\d)/.test(k) || Math.hypot(this.goal.x - p.body.x, this.goal.z - p.body.z) > 2.5) return false;
    return !!this.game.siege.target(p);
  }

  think() {
    const p = this.game.players.get(this.id);
    if (!p) return null;
    if (!p.alive) { this.reset(); return null; }
    if (this.round !== this.game.siege?.round) { this.round = this.game.siege.round; this.reset(); } // v8: ván mới, đã về chỗ xuất phát
    const L = this.cfg;
    this.used = this.level; // test: cấp độ thật sự dùng ở lần suy nghĩ gần nhất
    const now = this.game.time, b = p.body;
    // bị bắn (máu giảm): tùy cấp mà đổi hướng chạy ngang ngay để né
    if (p.hp < this.lastHp && now >= this.dodgeUntil && this.game.rng() < L.dodgeChance) { this.strafe = -this.strafe; this.strafeAt = now + this.rand(600, 1200); this.dodgeUntil = this.strafeAt; }
    this.lastHp = p.hp;
    const msg = { seq: ++this.seq, move: [0, 0], yaw: p.yaw, pitch: 0, jump: false, crouch: false, fire: false, alt: false, pick: false };

    // nhìn quanh 10 lần/giây; mỗi bot lệch tick theo id để các bot không cùng dò tia trong một tick (tick nặng)
    if (now >= this.blindUntil && (this.seq === 1 || (this.game.tick + this.id) % 3 === 0 || (this.target && !this.target.alive))) {
      const t = this.findTarget(p);
      if (t && t !== this.target) { this.fireAt = now + this.rand(...L.reactMs); this.useCover = this.game.rng() < L.coverChance; }
      this.target = t;
      if (t && this.game.siege) p.spot = { x: t.body.x, y: t.body.y, z: t.body.z, t: now };
    }
    const t = this.target;
    // cầm đồ cận chiến mà địch còn xa: không lao thẳng (vướng thùng thấp), cứ đi đường A* tìm súng.
    // v6: đường thẳng tới địch bị chặn ở tầm gối (vd địch bên kia cầu thang) cũng vậy, kẻo húc mãi vào vật cản.
    const far = t && WEAPONS[p.weapon].melee && (Math.hypot(t.body.x - b.x, t.body.z - b.z) > 6 || !this.sees({ x: b.x, y: b.y + 0.5 - C.EYE_HEIGHT, z: b.z }, t.body.x, t.body.y + 0.5, t.body.z));
    if (t && !far) {
      const q = t.body, dist = Math.hypot(q.x - b.x, q.z - b.z);
      // sai số ngắm: luôn > 0; bot đang chạy thì cộng thêm
      const err = (L.aimErrorDeg + (this.moving ? L.moveAimErrorDeg : 0)) * RAD;
      if (now >= this.aimAt) { this.aimErr = [this.rand(-1, 1) * err, this.rand(-1, 1) * err]; this.aimAt = now + 300; }
      const w = WEAPONS[p.weapon];
      // xoay về phía mục tiêu với tốc độ giới hạn theo cấp (như kéo chuột), không quay tức thì
      const want = yawTo(b, q) + this.aimErr[0], dy = angleDiff(want, p.yaw), turn = L.turnDegPerSec * RAD / C.TICK_RATE;
      msg.yaw = p.yaw + Math.max(-turn, Math.min(turn, dy));
      const aimed = Math.abs(dy) <= Math.max(turn, AIM_OK);
      msg.pitch = Math.atan2(q.y + chest(q) - (b.y + eyeHeight(b)), dist) + this.aimErr[1];
      if (w.melee) { // dao: lao vào đánh gần
        msg.move = [0, 1];
        msg.pitch = Math.atan2(q.y + 1 - (b.y + eyeHeight(b)), dist);
        msg.fire = dist < w.range && now >= this.fireAt && aimed;
      } else {
        if (now >= this.strafeAt) { this.strafe = this.game.rng() < 0.5 ? -1 : 1; this.strafeAt = now + this.rand(600, 1200); }
        msg.move = [this.strafe, dist > w.range * 0.7 ? 1 : 0];
        msg.fire = now >= this.fireAt && dist <= w.range && aimed;
        msg.alt = !!w.zoom && dist > 12;
        // ngồi: nấp sau vật cản thấp ngay cạnh, hoặc khi máu thấp. Nấp thì ngồi 1 giây / đứng lên bắn 1 giây,
        // vì ngồi hẳn thì đạn của chính bot găm vào vật cản.
        const cover = this.useCover && this.coverToward(b, q);
        if (cover) {
          msg.move = [this.strafe, 0]; // thôi tiến lên, vẫn nhích ngang dọc vật cản
          // ngồi nấp khi chưa sẵn sàng bắn (đang phản xạ, chưa ngắm tới, vừa trúng đạn), đứng lên bắn;
          // ngồi hẳn thì đạn của chính bot găm vào vật cản
          msg.crouch = now < this.fireAt || !aimed || now < this.dodgeUntil;
          if (msg.crouch) msg.fire = false;
        } else if (p.hp < L.lowHp && this.useCover) msg.crouch = true;
      }
    } else if (this.game.siege && this.works(p)) { // v8: tới nơi → giữ nút DÙNG, đứng yên
      msg.use = true;
    } else {
      const yaw = this.steer(p);
      if (yaw != null) { msg.yaw = yaw; msg.move = [0, 1]; msg.jump = !!this.jumpNow; this.jumpNow = false; }
      else if (this.game.siege && !this.goal) msg.yaw = (this.post?.yaw ?? p.yaw) + Math.sin(now / 900) * 0.8; // đang giữ chỗ: nhìn về phía địch sẽ tới, quét qua lại
      // đích là súng phải đổi (bấm Nhặt): tới nơi thì bấm
      const it = this.goal?.item && this.game.items.find((i) => i.id === this.goal.item);
      if (it && inPickRange(it, b) && pickMode(it, p) === 'swap') msg.pick = true;
    }

    if (now < this.backUntil) msg.move = [this.strafe, -1]; // vừa kẹt: lùi chéo ra khỏi góc tường
    // kẹt: 2 giây muốn đi mà không đi được 0.5m → nhảy, lùi, bỏ đích cũ, đi hướng khác
    const moving = msg.move[0] || msg.move[1];
    this.moving = !!moving;
    if (!moving || !this.stuckFrom) { this.stuckFrom = { x: b.x, z: b.z }; this.stuckAt = now; }
    else if (Math.hypot(b.x - this.stuckFrom.x, b.z - this.stuckFrom.z) > 0.5) { this.stuckFrom = { x: b.x, z: b.z }; this.stuckAt = now; }
    else if (now - this.stuckAt >= C.BOT_STUCK_MS) {
      msg.jump = true;
      if (this.goal) this.avoid = { key: this.goal.key, until: now + 5000 }; // tạm bỏ đích làm kẹt
      this.goal = null; this.path = null; this.target = null;
      this.backUntil = now + 600;
      this.blindUntil = now + 2000; // thôi để ý địch 2 giây để đi khỏi chỗ kẹt (vd: địch ló ra thụt vào ở mép tường)
      this.strafe = -this.strafe;
      this.stuckFrom = null;
    }
    return msg;
  }
}
