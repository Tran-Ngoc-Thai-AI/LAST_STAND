// HUD: máu, vũ khí + đạn, kill feed, dấu trúng, màn đỏ, màn chết, bảng điểm. Chỉ hiển thị, không logic game.
import { WEAPONS } from '/shared/weapons.js';
import { TEAMS, teamOf } from '/shared/teams.js';
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const ICON = { knife: '🔪' }; // biểu tượng món cận chiến
const wlabel = (w) => w.name + (w.pierce ? ' ⇉' : ''); // v6: ⇉ = súng bắn xuyên được vật cản mỏng
const tag = (name, bot, stars = 0) => (bot ? '🤖 ' : '') + esc(name ?? '?') + (bot && stars ? ` <span class="stars">${'★'.repeat(stars)}</span>` : '');

const REASON = { wipe: 'Đối phương bị hạ hết.', time: 'Hết giờ, nhà vẫn đứng vững.', draw: 'Cả hai phe cùng bị hạ hết.', bomb: 'Bom đã nổ ở trại lính.', rescue: 'Cả 2 con tin đã về trại.' };

export function createHud() {
  let lastHp = 100, feed = [];
  const pulse = (el) => { el.classList.add('on'); clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('on'), 120); };
  return {
    update(me, siege) {
      if (!me) return;
      $('#hp').textContent = Math.ceil(me.hp); // v6: sát thương xuyên có thể lẻ (27,5)
      const w = WEAPONS[me.weapon] ?? WEAPONS.knife;
      $('#wname').textContent = (ICON[w.id] ? ICON[w.id] + ' ' : '') + wlabel(w);
      $('#wspeed').textContent = `🏃 ${Math.round(w.speedMult * 100)}%`; // v6: tốc độ đi khi cầm vũ khí này
      // đang cầm súng: nhắc hết đạn sẽ về món cận chiến nào
      $('#wmelee').hidden = w.melee || !WEAPONS[me.melee];
      if (!w.melee && WEAPONS[me.melee]) $('#wmelee').textContent = ICON[me.melee] + ' ' + WEAPONS[me.melee].name;
      $('#ammo').textContent = w.melee ? '—' : me.ammo;
      $('#ammo').classList.toggle('low', !w.melee && me.ammo <= w.ammo * 0.2); // ≤ 20%: sắp văng súng
      if (me.hp < lastHp && me.alive) pulse($('#dmgflash'));
      lastHp = me.hp;
      $('#death').hidden = me.alive || !!siege; // v8: chết ở map hai phe thì xem đồng đội, không hiện màn hồi sinh
      if (!me.alive) {
        $('#death-by').textContent = me.killedBy && me.killedBy !== me.name ? `Bạn bị hạ bởi ${me.killedBy}` : 'Bạn đã chết';
        $('#death-count').textContent = `Hồi sinh sau ${Math.max(1, Math.ceil(me.respawnIn / 1000))}…`;
      }
    },
    // v8: đồng hồ, tỉ số, số người còn sống; biểu ngữ đầu / cuối ván. siege = null ở map thường.
    siege(s, myTeam) {
      $('#siege').hidden = !s;
      $('#sg-banner').hidden = true;
      if (!s) return;
      for (const t of TEAMS) {
        const el = $('#sg-' + t.id), txt = `${t.name} ${s.score[t.id]} · 👤${s.alive[t.id]}`;
        if (el.textContent !== txt) el.textContent = txt;
        el.classList.toggle('mine', t.id === myTeam);
      }
      const sec = Math.ceil(s.left / 1000), live = s.phase === 'live';
      $('#sg-time').textContent = live ? `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}` : '–:––';
      const b = s.phase === 'wait' ? ['Đang chờ đối thủ', 'Ván bắt đầu khi cả hai phe có người.']
        : s.phase === 'over' ? [s.result.winner ? `${teamOf(s.result.winner).name.toUpperCase()} THẮNG` : 'HÒA', `${REASON[s.result.reason]} Ván mới sau ${sec}…`]
        : s.len - s.left < 5000 ? [`Ván ${s.round} · Bạn là ${teamOf(myTeam)?.name}`, teamOf(myTeam)?.goal] : null;
      if (b) { $('#sg-banner').hidden = false; $('#sg-banner h2').textContent = b[0]; $('#sg-banner p').textContent = b[1]; }
    },
    spectate(me, target, device) {
      $('#spectate').hidden = !me || me.alive;
      if (!me || me.alive) return;
      const why = me.out ? 'Bạn vào từ ván sau' : me.killedBy ? `Bạn bị hạ bởi ${me.killedBy}` : 'Bạn đã chết';
      $('#spectate').textContent = why + (target ? ` · Đang xem ${target.name} · ${device === 'touch' ? 'Chạm nửa phải' : 'Chuột trái'}: đổi người` : '');
    },
    hitMarker() { pulse($('#hitmark')); },
    // Gợi ý Nhặt (E trên PC, nút NHẶT trên cảm ứng) và nút ZOOM.
    actions(canPick, w, zoomed, device) {
      const name = canPick && WEAPONS[canPick.type] ? wlabel(WEAPONS[canPick.type]) : '';
      $('#btn-pick').hidden = !canPick;
      $('#pick-hint').hidden = !canPick || device !== 'desktop';
      if (canPick) $('#pick-hint').textContent = `E: Nhặt ${name}`;
      $('#btn-zoom').hidden = !w.zoom;
      $('#btn-zoom').classList.toggle('active', zoomed);
      document.body.classList.toggle('zoomed', zoomed);
    },
    kill(e, myId) {
      const w = WEAPONS[e.weapon]?.name ?? '';
      const text = e.killer === e.victim || e.killer == null ? `${tag(e.victimName, e.victimBot)} tự hạ mình` : `${tag(e.killerName, e.killerBot)} <span style="color:#ff9b1a">[${esc(w)}${e.pierced ? ' ⇉' : ''}${e.head ? ' · đầu' : ''}]</span> ${tag(e.victimName, e.victimBot)}`;
      feed.push({ html: text, me: e.killer === myId || e.victim === myId, until: performance.now() + 5000 });
      feed = feed.slice(-5);
      this.renderFeed();
    },
    renderFeed() {
      const now = performance.now();
      feed = feed.filter((f) => f.until > now);
      $('#killfeed').innerHTML = feed.map((f) => `<div class="${f.me ? 'me' : ''}">${f.html}</div>`).join('');
    },
    // stars: ký hiệu cấp độ bot của phòng (v5: ★ Dễ, ★★ Thường, ★★★ Khó)
    score(players, myId, show, stars = 0) {
      $('#score').hidden = !show;
      if (!show) return;
      const rows = [...players].sort((a, b) => b.kills - a.kills || a.deaths - b.deaths);
      const row = (p) => `<tr class="${p.id === myId ? 'me' : ''}"><td>${tag(p.name, p.bot, stars)}</td><td>${p.kills}</td><td>${p.deaths}</td></tr>`;
      $('#score-rows').innerHTML = rows[0]?.team ? TEAMS.map((t) => `<tr><th colspan="3">${t.name}</th></tr>` + rows.filter((p) => p.team === t.id).map(row).join('')).join('') : rows.map(row).join('');
    },
    get feed() { return feed.map((f) => f.html.replace(/<[^>]+>/g, '')); },
  };
}
