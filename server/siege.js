// v8: luật đánh theo ván của map có mode 'siege'. Game gọi vào đây; map khác không dùng file này.
// phase: 'wait' (một phe chưa có ai, đi lại tự do) → 'live' → 'over' (hiện kết quả) → 'live' …
import { C } from '../shared/constants.js';
import { newBody, stepBody } from '../shared/physics.js';
import { nearMap } from '../shared/cells.js';
import { useTarget, inZone } from '../shared/objectives.js';

const S = C.SIEGE, DT = 1 / C.TICK_RATE, TICK_MS = 1000 / C.TICK_RATE;
const TRAIL = 0.4; // khoảng cách hai dấu chân người dẫn (m)
const r3 = (v) => Math.round(v * 1e3) / 1e3;

export class Siege {
  constructor(game) {
    this.g = game;
    this.phase = 'wait';
    this.round = 0;
    this.until = 0; // hết ván ('live') hoặc hết màn kết quả ('over'), theo giờ trận
    this.score = { civ: 0, sol: 0 };
    this.killed = { civ: 0, sol: 0 }; // số người bị hạ trong ván này (phân biệt với thoát phòng)
    this.result = null;
    this.place();
  }

  // Con tin về phòng, bom về tay phe dân.
  place() {
    this.hostages = (this.g.map.hostages ?? []).map((p) => ({ body: newBody(p), yaw: 0, by: null, safe: false, trail: [], stuckMs: 0 }));
    this.bomb = { state: 'ready' }; // ready → planted → defused
  }

  // Trạng thái dạng phẳng cho useTarget().
  get view() { return { phase: this.phase, bomb: this.bomb, hostages: this.hostages.map((h) => ({ x: h.body.x, y: h.body.y, z: h.body.z, by: h.by, safe: h.safe })) }; }
  target(p) { return useTarget(this.g.map, this.view, p.team, p.body); }

  members(team) { return [...this.g.players.values()].filter((p) => p.team === team); }
  alive(team) { return this.members(team).filter((p) => p.alive); }
  // Vào giữa ván thì chờ ván sau; chỉ vào thẳng khi chưa có ván nào đang chạy.
  get joinsAlive() { return this.phase === 'wait'; }
  canHurt(by, q) { return this.phase === 'live' && by?.team !== q.team; }
  onKill(q) { this.killed[q.team]++; }

  // Đặt lại mọi thứ và đưa mọi người về chỗ xuất phát. Đủ hai phe thì bắt đầu ván, không thì chờ.
  reset() {
    const g = this.g, players = [...g.players.values()];
    g.resetItems();
    for (const p of players) p.alive = false; // để spawn() chỉ tránh những người đã đặt xong ở ván mới
    for (const p of players) g.spawn(p);
    this.killed = { civ: 0, sol: 0 };
    this.result = null;
    this.place();
    this.round++;
    const ready = this.members('civ').length && this.members('sol').length;
    this.phase = ready ? 'live' : 'wait';
    this.until = ready ? g.time + S.ROUND_MS : 0;
    g.events.push({ type: 'round', round: this.round, phase: this.phase });
  }

  end(winner, reason) {
    if (winner) this.score[winner]++;
    this.result = { winner, reason };
    this.phase = 'over';
    this.until = this.g.time + S.OVER_MS;
    this.g.events.push({ type: 'round_end', winner, reason });
  }

  // Giữ E: dẫn con tin làm ngay; đặt / gỡ bom phải đứng yên đủ thời gian, buông ra là về 0.
  use(p) {
    const t = p.alive && p.use && p.idle < C.TICK_RATE / 2 ? this.target(p) : null;
    if (t?.kind === 'lead') {
      const h = this.hostages[t.i];
      Object.assign(h, { by: p.id, trail: [this.mark(p)], stuckMs: 0 });
      this.g.events.push({ type: 'lead', id: p.id, name: p.name, i: t.i });
    }
    if (!t?.ms || !p.still) { p.act = null; return; }
    if (p.act?.kind !== t.kind) p.act = { kind: t.kind, ms: 0, need: t.ms };
    p.act.ms += TICK_MS;
    if (p.act.ms < t.ms - 1) return;
    p.act = null;
    const { x, y, z } = p.body;
    this.bomb = t.kind === 'plant' ? { state: 'planted', site: t.site, x, y, z, at: this.g.time + S.BOMB_MS } : { ...this.bomb, state: 'defused' };
    this.g.events.push({ type: t.kind === 'plant' ? 'planted' : 'defused', id: p.id, name: p.name, site: this.bomb.site });
  }

  mark(p) { return { x: p.body.x, y: p.body.y, z: p.body.z, crouch: p.body.crouch }; }

  // Con tin đi lại đúng dấu chân người dẫn (bằng stepBody) nên qua được cầu thang, hầm, cửa sổ, lỗ chui.
  follow(h, i) {
    const b = h.body, map = nearMap(this.g.map, b.x, b.z), p = this.g.players.get(h.by);
    if (h.by != null && (!p?.alive || Math.hypot(p.body.x - b.x, p.body.y - b.y, p.body.z - b.z) > S.LEAD_MAX || h.stuckMs >= S.LEAD_STUCK_MS)) {
      Object.assign(h, { by: null, trail: [] });
      this.g.events.push({ type: 'lost', i });
    }
    const input = { move: [0, 0], yaw: h.yaw };
    if (h.by != null) {
      const last = h.trail.at(-1);
      if (!last || Math.hypot(p.body.x - last.x, p.body.y - last.y, p.body.z - last.z) >= TRAIL) h.trail.push(this.mark(p));
      const gap = 4 + 3 * this.hostages.slice(0, i).filter((o) => o.by === h.by).length; // người thứ hai đi sau người thứ nhất
      if (h.trail.length > gap) {
        const w = h.trail[0];
        input.yaw = h.yaw = Math.atan2(-(w.x - b.x), -(w.z - b.z));
        input.move = [0, 1];
        input.crouch = h.trail.slice(0, 3).some((t) => t.crouch);
        input.jump = b.onGround && w.y - b.y > C.STEP_HEIGHT + 0.05;
      }
    } else input.crouch = b.crouch && !b.onGround;
    if (input.move[1] || !b.onGround || b.crouch) stepBody(map, b, input, DT);
    if (!input.move[1]) { h.stuckMs = 0; return; }
    const n = h.trail.length;
    while (h.trail.length > 1 && Math.hypot(h.trail[0].x - b.x, h.trail[0].z - b.z) < 0.35 && Math.abs(h.trail[0].y - b.y) < 1.3) h.trail.shift();
    h.stuckMs = h.trail.length < n ? 0 : h.stuckMs + TICK_MS;
  }

  objectives() {
    for (const p of this.g.players.values()) this.use(p);
    this.hostages.forEach((h, i) => {
      if (h.safe) return;
      this.follow(h, i);
      if (inZone(this.g.map.rescueZone, h.body)) { Object.assign(h, { safe: true, by: null, trail: [] }); this.g.events.push({ type: 'rescued', i }); }
    });
  }

  // Gọi cuối mỗi tick. Thứ tự kiểm tra thắng thua: mục 2C của project_plan_v8.md.
  step() {
    if (!this.g.players.size) { this.phase = 'wait'; this.score = { civ: 0, sol: 0 }; return; }
    if (this.phase === 'wait') { if (this.members('civ').length && this.members('sol').length) this.reset(); return; }
    if (this.phase === 'over') { if (this.g.time >= this.until) this.reset(); return; }
    if (this.bomb.state === 'planted' && this.g.time >= this.bomb.at) { const { x, y, z } = this.bomb; this.g.events.push({ type: 'boom', x, y, z }); return this.end('civ', 'bomb'); }
    this.objectives(); // sau khi xét nổ: gỡ xong đúng tick nổ thì vẫn nổ
    if (this.hostages.length && this.hostages.every((h) => h.safe)) return this.end('sol', 'rescue');
    const lost = ['civ', 'sol'].filter((t) => !this.alive(t).length);
    if (lost.length === 2) return this.end(null, 'draw');
    if (lost.length === 1) return this.killed[lost[0]] ? this.end(lost[0] === 'civ' ? 'sol' : 'civ', 'wipe') : this.reset(); // phe trống vì thoát: hủy ván
    if (this.g.time >= this.until) this.end('civ', 'time');
  }

  snapshot() {
    return { phase: this.phase, round: this.round, len: S.ROUND_MS, left: Math.max(0, Math.round(this.until - this.g.time)), score: this.score,
      alive: { civ: this.alive('civ').length, sol: this.alive('sol').length }, result: this.result,
      hostages: this.hostages.map((h) => ({ x: r3(h.body.x), y: r3(h.body.y), z: r3(h.body.z), yaw: r3(h.yaw), h: r3(h.body.h), crouch: h.body.crouch, by: h.by, safe: h.safe })),
      bomb: this.bomb.state === 'ready' ? this.bomb : { state: this.bomb.state, site: this.bomb.site, x: r3(this.bomb.x), y: r3(this.bomb.y), z: r3(this.bomb.z), left: Math.max(0, Math.round(this.bomb.at - this.g.time)) },
      acts: [...this.g.players.values()].filter((p) => p.act).map((p) => ({ id: p.id, kind: p.act.kind, k: r3(p.act.ms / p.act.need) })) };
  }
}
