// v8: luật đánh theo ván của map có mode 'siege'. Game gọi vào đây; map khác không dùng file này.
// phase: 'wait' (một phe chưa có ai, đi lại tự do) → 'live' → 'over' (hiện kết quả) → 'live' …
import { C } from '../shared/constants.js';

const S = C.SIEGE;

export class Siege {
  constructor(game) {
    this.g = game;
    this.phase = 'wait';
    this.round = 0;
    this.since = 0; // lúc ván bắt đầu, theo giờ trận
    this.until = 0; // lúc hết màn kết quả ('over')
    this.score = { civ: 0, sol: 0 };
    this.killed = { civ: 0, sol: 0 }; // số người bị hạ trong ván này (phân biệt với thoát phòng)
    this.result = null;
  }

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
    this.round++;
    const ready = this.members('civ').length && this.members('sol').length;
    this.phase = ready ? 'live' : 'wait';
    this.since = g.time;
    g.events.push({ type: 'round', round: this.round, phase: this.phase });
  }

  end(winner, reason) {
    if (winner) this.score[winner]++;
    this.result = { winner, reason };
    this.phase = 'over';
    this.until = this.g.time + S.OVER_MS;
    this.g.events.push({ type: 'round_end', winner, reason });
  }

  // Gọi cuối mỗi tick. v8.3: ván chỉ kết thúc khi một phe bị diệt hết, không giới hạn giờ.
  step() {
    if (!this.g.players.size) { this.phase = 'wait'; this.score = { civ: 0, sol: 0 }; return; }
    if (this.phase === 'wait') { if (this.members('civ').length && this.members('sol').length) this.reset(); return; }
    if (this.phase === 'over') { if (this.g.time >= this.until) this.reset(); return; }
    const lost = ['civ', 'sol'].filter((t) => !this.alive(t).length);
    if (lost.length === 2) return this.end(null, 'draw');
    if (lost.length === 1) return this.killed[lost[0]] ? this.end(lost[0] === 'civ' ? 'sol' : 'civ', 'wipe') : this.reset(); // phe trống vì thoát: hủy ván
  }

  snapshot() {
    return { phase: this.phase, round: this.round, age: Math.round(this.g.time - this.since), left: this.phase === 'over' ? Math.max(0, Math.round(this.until - this.g.time)) : 0, score: this.score,
      alive: { civ: this.alive('civ').length, sol: this.alive('sol').length }, result: this.result };
  }
}
