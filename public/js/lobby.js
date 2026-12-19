// Sảnh: tên, danh sách phòng (tự cập nhật 3 giây), tạo phòng, nhập mật khẩu, link mời.
import { CHARACTERS, SHIRT_COLORS, cleanCharacter, cleanColor } from '/shared/characters.js';
import { createPreview } from './lobby-preview.js';
import { createBotPicker, createLevelPicker } from './bot-picker.js';
import { C } from '/shared/constants.js';
import { TEAMS, validTeam } from '/shared/teams.js';
import { mapList } from '/shared/maps/index.js';
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
export const ERR_TEXT = {
  wrong_password: 'Sai mật khẩu', room_full: 'Phòng đã đầy', team_full: 'Phe này đã đủ 5 người, hãy chọn phe kia', room_not_found: 'Phòng không còn tồn tại',
  rate_limited: 'Thử sai quá nhiều lần, đợi 1 phút rồi thử lại', server_full: 'Server đã đầy, thử lại sau',
  idle_kick: 'Bạn bị đưa về sảnh vì không thao tác 60 giây',
  invalid_bot_count: 'Số lượng bot không hợp lệ', invalid_bot_level: 'Cấp độ bot không hợp lệ',
};

export function createLobby({ enter, size }) {
  const nameInput = $('#name');
  const params = new URLSearchParams(location.search);
  nameInput.value = params.get('name') || localStorage.getItem('ls.name') || '';
  nameInput.addEventListener('input', () => localStorage.setItem('ls.name', nameInput.value.trim()));
  if (params.get('name')) localStorage.setItem('ls.name', nameInput.value.trim());
  const maps = mapList();
  let rooms = [], timer = 0;

  // Chọn nhân vật + màu áo (v2 Phase 12): lưu localStorage, nhận ?char=<id>
  let models = null, visible = false;
  const choice = { character: cleanCharacter(params.get('char') ?? localStorage.getItem('ls.char')), color: cleanColor(localStorage.getItem('ls.color')) };
  const preview = createPreview($('#char-view'));
  $('#char-colors').innerHTML = SHIRT_COLORS.map((c) => `<button role="radio" data-c="${c}" style="background:${c}" aria-label="Màu ${c}"></button>`).join('');
  function showChoice() {
    localStorage.setItem('ls.char', choice.character); localStorage.setItem('ls.color', choice.color);
    $('#char-name').textContent = CHARACTERS.find((c) => c.id === choice.character).name;
    for (const b of $('#char-colors').children) b.setAttribute('aria-checked', b.dataset.c === choice.color);
    $('#char-view').hidden = !(models && preview.show(models, choice.character, choice.color));
    if (visible && !$('#char-view').hidden) preview.start();
  }
  const step = (d) => { const i = CHARACTERS.findIndex((c) => c.id === choice.character); choice.character = CHARACTERS[(i + d + CHARACTERS.length) % CHARACTERS.length].id; showChoice(); };
  $('#char-prev').addEventListener('click', () => step(-1));
  $('#char-next').addEventListener('click', () => step(1));
  $('#char-colors').addEventListener('click', (e) => { const c = e.target.dataset?.c; if (c) { choice.color = c; showChoice(); } });
  showChoice();

  async function refresh() {
    try { rooms = await (await fetch('/api/rooms')).json(); } catch { return; }
    const mapName = (id) => maps.find((m) => m.id === id)?.name ?? id;
    $('#rooms').innerHTML = rooms.map((r) => `
      <li data-id="${esc(r.id)}">
        <span class="ricon">${r.private ? '🔒' : '🌐'}</span>
        <div><span class="rname">${esc(r.name)}</span><span class="rmap">${esc(mapName(r.mapId))}</span></div>
        <div class="rcount"><span>👤 ${r.humans} &nbsp;🤖 ${r.bots}${r.botsEnabled ? ' · ' + esc(C.BOT_LEVELS[r.botLevel]?.name ?? '') : ''}</span><span class="rbots">${r.botsEnabled ? 'Bot bật' : 'Bot tắt'} · ${r.humans + r.bots}/${size}</span></div>
        <button class="btn" ${r.full ? 'disabled' : ''}>${r.full ? 'Đầy' : 'Vào'}</button>
      </li>`).join('');
    showTeams();
  }
  $('#rooms').addEventListener('click', (e) => {
    const li = e.target.closest('button') && e.target.closest('li');
    const r = li && rooms.find((x) => x.id === li.dataset.id);
    if (r && !r.full) joinRoom(r);
  });

  const playerName = () => nameInput.value.trim();

  // v8: hộp chọn phe rồi màu áo, chỉ cho map hai phe. Trả { team } hoặc null nếu Hủy.
  const dlgT = $('#dlg-team');
  let team = null, teamRoom = null;
  const teamCount = (id) => rooms.find((r) => r.id === teamRoom)?.teams?.[id] ?? 0;
  function showTeams() {
    if (!dlgT.open) return;
    if (team && teamCount(team) >= C.SIEGE.TEAM_SIZE) team = null;
    $('#team-list').innerHTML = TEAMS.map((t, i) => { const n = teamCount(t.id), full = n >= C.SIEGE.TEAM_SIZE; return `<button type="button" role="radio" data-t="${t.id}" aria-checked="${t.id === team}" ${full ? 'disabled' : ''}>${i + 1} · ${t.name.toUpperCase()}<small>${n}/${C.SIEGE.TEAM_SIZE} người${full ? ' – đầy' : ''}</small></button>`; }).join('');
    $('#team-goal').textContent = TEAMS.find((t) => t.id === team)?.goal ?? '';
    $('#team-colors').innerHTML = SHIRT_COLORS.map((c) => `<button type="button" role="radio" data-c="${c}" style="background:${c}" aria-label="Màu ${c}" aria-checked="${c === choice.color}"></button>`).join('');
    $('#team-ok').disabled = !team;
  }
  const pickTeam = (id) => { if (teamCount(id) < C.SIEGE.TEAM_SIZE) { team = id; showTeams(); } };
  $('#team-list').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) pickTeam(b.dataset.t); });
  $('#team-colors').addEventListener('click', (e) => { const c = e.target.dataset?.c; if (c) { choice.color = c; showChoice(); showTeams(); } });
  dlgT.addEventListener('keydown', (e) => { const t = TEAMS[Number(e.key) - 1]; if (t) pickTeam(t.id); });
  function askTeam(r, err = '') {
    teamRoom = r.id; $('#team-err').textContent = err;
    dlgT.returnValue = ''; dlgT.showModal(); showTeams();
    return new Promise((done) => {
      dlgT.querySelector('form').onsubmit = () => { dlgT.returnValue = 'ok'; };
      dlgT.onclose = () => done(dlgT.returnValue === 'ok' && team ? { team } : null);
    });
  }
  const isSiege = (mapId) => maps.find((m) => m.id === mapId)?.mode === 'siege';
  // Vào phòng; map hai phe thì hỏi phe trước, phe vừa đầy thì hỏi lại. Hủy → ném null.
  async function enterRoom(r, password, side) {
    if (!isSiege(r.mapId)) return enter(r, playerName(), password);
    if (!side && validTeam(params.get('team'))) side = { team: params.get('team') };
    for (let err = ''; ;) {
      side ??= await askTeam(r, err);
      if (!side) throw null;
      try { return await enter(r, playerName(), password, side); }
      catch (code) { if (code !== 'team_full') throw code; err = ERR_TEXT[code]; side = null; await refresh(); }
    }
  }

  // Vào phòng: Public vào luôn (khi đã có tên), Private hỏi mật khẩu; sai thì báo ngay trong hộp.
  async function joinRoom(r, { askName = false } = {}) {
    if (!r.private && !askName) return enterRoom(r).catch((code) => code && toast(ERR_TEXT[code] || code));
    const dlg = $('#dlg-join'), f = dlg.querySelector('form');
    $('#join-title').textContent = `Vào phòng ${r.name}`;
    $('#join-name-row').hidden = !askName;
    $('#join-pw-row').hidden = !r.private;
    f.name.value = playerName();
    f.password.value = '';
    $('#join-err').textContent = '';
    dlg.showModal();
    (askName ? f.name : f.password).focus();
    f.onsubmit = async (e) => {
      e.preventDefault();
      if (askName) { nameInput.value = f.name.value.trim(); localStorage.setItem('ls.name', nameInput.value); }
      $('#join-ok').disabled = true;
      try { await enterRoom(r, r.private ? f.password.value : undefined); dlg.close(); }
      catch (code) { $('#join-err').textContent = code ? ERR_TEXT[code] || code : ''; }
      finally { $('#join-ok').disabled = false; }
    };
  }

  // Tạo phòng
  const dlgC = $('#dlg-create'), fc = dlgC.querySelector('form');
  const botPick = createBotPicker($('#c-botcount'));
  const levelPick = createLevelPicker($('#c-botlevel'));
  fc.bots.addEventListener('change', () => { botPick.setDisabled(!fc.bots.checked); levelPick.setDisabled(!fc.bots.checked); });
  fc.querySelectorAll('input[name=vis]').forEach((el) => el.addEventListener('change', () => { $('#pw-row').hidden = fc.vis.value !== 'private'; }));
  $('#btn-create').addEventListener('click', () => {
    fc.reset();
    $('#pw-row').hidden = true;
    botPick.set('auto'); botPick.setDisabled(false); levelPick.set('normal'); levelPick.setDisabled(false);
    $('#create-err').textContent = '';
    $('#map-list').innerHTML = maps.map((m, i) => `<label><input type="radio" name="map" value="${esc(m.id)}" ${i ? '' : 'checked'}><img src="${esc(m.thumb)}" alt=""><span>${esc(m.name)}</span></label>`).join('');
    dlgC.showModal();
  });
  fc.onsubmit = async (e) => {
    e.preventDefault();
    const priv = fc.vis.value === 'private';
    const body = { name: fc.elements.name.value.trim(), mapId: fc.map.value, private: priv, password: priv ? fc.password.value : undefined, bots: fc.bots.checked, botCount: botPick.value, botLevel: levelPick.value };
    const side = isSiege(body.mapId) && !validTeam(params.get('team')) ? await askTeam({ id: null }) : undefined;
    if (side === null) return;
    const res = await fetch('/api/rooms', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    const data = await res.json();
    if (data.error) { $('#create-err').textContent = data.message || data.error; return; }
    try {
      await enterRoom({ id: data.roomId, name: body.name, private: priv, mapId: body.mapId }, body.password, side);
      dlgC.close();
    } catch (code) { $('#create-err').textContent = code ? ERR_TEXT[code] || code : ''; }
  };
  document.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', () => b.closest('dialog').close()));

  function toast(text) {
    const t = $('#toast');
    t.textContent = text; t.hidden = false;
    clearTimeout(toast.timer);
    toast.timer = setTimeout(() => { t.hidden = true; }, 2500);
  }

  return {
    toast,
    get choice() { return { ...choice }; },
    setModels(m) { models = m; showChoice(); },
    async show() {
      $('#lobby').hidden = false;
      visible = true;
      if (!$('#char-view').hidden) preview.start();
      await refresh();
      clearInterval(timer);
      timer = setInterval(refresh, 3000);
    },
    hide() { $('#lobby').hidden = true; clearInterval(timer); visible = false; preview.stop(); },
    // Link mời ?room=<id>: vào thẳng phòng; chỉ hỏi tên khi chưa có, phòng Private thì hỏi mật khẩu.
    async openInvite(roomId) {
      await this.show();
      const r = rooms.find((x) => x.id === roomId);
      if (!r) return toast(ERR_TEXT.room_not_found);
      joinRoom(r, { askName: !playerName() });
    },
    get rooms() { return rooms; },
  };
}
