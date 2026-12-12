// HUD: máu, vũ khí + đạn, kill feed, dấu trúng, màn đỏ, màn chết, bảng điểm. Chỉ hiển thị, không logic game.
import { WEAPONS } from '/shared/weapons.js';
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const ICON = { knife: '🔪' }; // biểu tượng món cận chiến
const wlabel = (w) => w.name + (w.pierce ? ' ⇉' : ''); // v6: ⇉ = súng bắn xuyên được vật cản mỏng
const tag = (name, bot, stars = 0) => (bot ? '🤖 ' : '') + esc(name ?? '?') + (bot && stars ? ` <span class="stars">${'★'.repeat(stars)}</span>` : '');

export function createHud() {
  let lastHp = 100, feed = [];
  const pulse = (el) => { el.classList.add('on'); clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('on'), 120); };
  return {
    update(me) {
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
      $('#death').hidden = me.alive;
      if (!me.alive) {
        $('#death-by').textContent = me.killedBy && me.killedBy !== me.name ? `Bạn bị hạ bởi ${me.killedBy}` : 'Bạn đã chết';
        $('#death-count').textContent = `Hồi sinh sau ${Math.max(1, Math.ceil(me.respawnIn / 1000))}…`;
      }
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
      $('#score-rows').innerHTML = rows.map((p) => `<tr class="${p.id === myId ? 'me' : ''}"><td>${tag(p.name, p.bot, stars)}</td><td>${p.kills}</td><td>${p.deaths}</td></tr>`).join('');
    },
    get feed() { return feed.map((f) => f.html.replace(/<[^>]+>/g, '')); },
  };
}
