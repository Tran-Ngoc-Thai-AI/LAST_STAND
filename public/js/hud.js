// HUD: máu, vũ khí + đạn, kill feed, dấu trúng, màn đỏ, màn chết, bảng điểm. Chỉ hiển thị, không logic game.
import { WEAPONS } from '/shared/weapons.js';
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const tag = (name, bot) => (bot ? '🤖 ' : '') + esc(name ?? '?');

export function createHud() {
  let lastHp = 100, feed = [];
  const pulse = (el) => { el.classList.add('on'); clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('on'), 120); };
  return {
    update(me) {
      if (!me) return;
      $('#hp').textContent = me.hp;
      const w = WEAPONS[me.weapon] ?? WEAPONS.crowbar;
      $('#wname').textContent = w.name;
      $('#ammo').textContent = w.melee ? '—' : me.ammo;
      if (me.hp < lastHp && me.alive) pulse($('#dmgflash'));
      lastHp = me.hp;
      $('#death').hidden = me.alive;
      if (!me.alive) {
        $('#death-by').textContent = me.killedBy && me.killedBy !== me.name ? `Bạn bị hạ bởi ${me.killedBy}` : 'Bạn đã chết';
        $('#death-count').textContent = `Hồi sinh sau ${Math.max(1, Math.ceil(me.respawnIn / 1000))}…`;
      }
    },
    hitMarker() { pulse($('#hitmark')); },
    kill(e, myId) {
      const w = WEAPONS[e.weapon]?.name ?? '';
      const text = e.killer === e.victim || e.killer == null ? `${tag(e.victimName, e.victimBot)} tự hạ mình` : `${tag(e.killerName, e.killerBot)} <span style="color:#ff9b1a">[${esc(w)}${e.head ? ' · đầu' : ''}]</span> ${tag(e.victimName, e.victimBot)}`;
      feed.push({ html: text, me: e.killer === myId || e.victim === myId, until: performance.now() + 5000 });
      feed = feed.slice(-5);
      this.renderFeed();
    },
    renderFeed() {
      const now = performance.now();
      feed = feed.filter((f) => f.until > now);
      $('#killfeed').innerHTML = feed.map((f) => `<div class="${f.me ? 'me' : ''}">${f.html}</div>`).join('');
    },
    score(players, myId, show) {
      $('#score').hidden = !show;
      if (!show) return;
      const rows = [...players].sort((a, b) => b.kills - a.kills || a.deaths - b.deaths);
      $('#score-rows').innerHTML = rows.map((p) => `<tr class="${p.id === myId ? 'me' : ''}"><td>${tag(p.name, p.bot)}</td><td>${p.kills}</td><td>${p.deaths}</td></tr>`).join('');
    },
    get feed() { return feed.map((f) => f.html.replace(/<[^>]+>/g, '')); },
  };
}
