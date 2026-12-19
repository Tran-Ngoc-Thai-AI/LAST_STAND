// Điều phối client: sảnh ↔ trận, đoán trước chuyển động (30Hz) + khớp lại với server, làm mượt người khác.
import { C } from '/shared/constants.js';
import { stepBody, lookDir, eyeHeight } from '/shared/physics.js';
import { WEAPONS } from '/shared/weapons.js';
import { inPickRange, pickMode, weaponAfterPick } from '/shared/items.js';
import { nearMap } from '/shared/cells.js';
import { useTarget } from '/shared/objectives.js';
import { createHud } from './hud.js';
import { createRenderer } from './render.js';
import { createDesktopInput } from './input-desktop.js';
import { createTouchInput } from './input-touch.js';
import { createNet } from './net.js';
import { createLobby, ERR_TEXT } from './lobby.js';
import { createAudio } from './audio.js';
import { loadSettings, saveSettings } from './settings.js';
import { loadAssets } from './assets.js';
import { startDebug } from './debug.js';
import { checkVersion } from './version.js';
import { createBotPicker, createLevelPicker } from './bot-picker.js';
const botText = (e, level) => (!e.enabled ? 'Tắt' : `${e.botCount === 'auto' ? 'Tự động' : e.botCount} · ${C.BOT_LEVELS[level]?.name ?? ''}`);

const $ = (s) => document.querySelector(s);
const params = new URLSearchParams(location.search);
const TEST = params.get('test') === '1';
const DT = 1 / C.TICK_RATE;
const INTERP_MS = 100; // người khác được vẽ trễ 100ms để nội suy mượt
const coarse = matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 0;
const low = coarse || (navigator.hardwareConcurrency || 8) <= 4;

let device = coarse ? 'touch' : 'desktop';
const setDevice = (d) => { device = d; document.body.classList.toggle('touch', d === 'touch'); updateHint(); };

// ---- Trạng thái trận ----
let screen = 'lobby';
let map = null, myId = null, room = null, body = null, prev = null;
let seq = 0, pending = [], snaps = [], viewTick = null, hitCount = 0, lastState = null, testMove = null, testFireUntil = 0, meState = null, lastOthers = [], localNextFire = 0, flashCount = 0;
const look = { yaw: 0, pitch: 0, jumpQueued: false, fire: false, score: false, pickQueued: false, use: false, alt: false, crouch: false };
let canPick = null, zoomed = false, stepAcc = 0, predWeapon = null; // predWeapon: vũ khí client đoán mình đang cầm (v6, tốc độ đi)
let canUse = null, beepAt = 0; // v8: việc làm được ở nhiệm vụ ngay chỗ đứng
let siege = null, watchId = null, watchHeld = false; // v8: trạng thái ván, đồng đội đang xem khi chết
const shotSeen = new Set(), otherSteps = new Map();
const hud = createHud();

const canvas = $('#view');
let renderer;
try { renderer = createRenderer(canvas, { low }); } catch (e) {
  // three.js r187 cần WebGL 2 (iOS ≥ 15, Android Chrome ≥ 56); máy không có thì báo rõ thay vì kẹt ở "Đang tải…"
  $('#splash p').textContent = 'Trình duyệt / máy này không hỗ trợ WebGL 2 nên không chạy được game. Hãy cập nhật iOS / trình duyệt.';
  if (params.get('debug') === '1') fetch('/api/client-log', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ kind: 'error', error: `renderer: ${e?.message ?? e}`, env: { ua: navigator.userAgent, webgl2: false } }) }).catch(() => {});
  throw e;
}
// Trợ ngắm cảm ứng: tâm ngắm nằm trong ~4° quanh một đối thủ còn sống.
function enemyUnderCrosshair() {
  if (!body) return false;
  const d = lookDir(look.yaw, look.pitch), ex = body.x, ey = body.y + eyeHeight(body), ez = body.z;
  return lastOthers.some((p) => {
    if (!p.alive || p.ally) return false;
    const vx = p.x - ex, vy = p.y + (p.crouch ? 0.7 : 1.1) - ey, vz = p.z - ez, l = Math.hypot(vx, vy, vz);
    return l < 60 && (vx * d[0] + vy * d[1] + vz * d[2]) / l > Math.cos(0.07);
  });
}
let settings = loadSettings(globalThis.localStorage);
const opts = { sensitivity: () => settings.sens, touchSensitivity: () => settings.touchSens, maxPitch: C.MAX_PITCH, onUse: (d) => d !== device && setDevice(d), slowAim: () => settings.aimAssist && enemyUnderCrosshair(),
  inGame: () => screen === 'game' && $('#menu').hidden, // Tab bị chặn trong trận; sảnh / menu vẫn dùng Tab chuyển ô
  // Ctrl / C / nút NGỒI: chế độ Giữ thì theo nút, Bấm bật-tắt thì mỗi lần nhấn đổi tư thế.
  crouch: (down, key) => { if (key || settings.crouchMode !== 'toggle') look.crouch = down; else if (down) look.crouch = !look.crouch; } };
const audio = createAudio();
let touchLayout = null; // có sau khi tạo input cảm ứng
function applySettings() {
  document.documentElement.style.setProperty('--btn', settings.btn);
  touchLayout?.();
  audio.setVolume(settings.volume);
  renderer.setQuality(settings.quality);
}
applySettings();
const desktop = createDesktopInput(canvas, look, opts);
const touch = createTouchInput($('#touch'), look, { ...opts, btnScale: () => settings.btn });
touchLayout = touch.layout;
addEventListener('mousedown', (e) => { if (!e.sourceCapabilities?.firesTouchEvents) opts.onUse('desktop'); });

// Phiên bản của trang này (server điền vào index.html); khác bản server đang chạy → tải lại.
const VERSION = $('#app-version').textContent;
const versionCheck = (v) => checkVersion(VERSION, v, sessionStorage, Date.now(), () => location.reload());
// pageshow: lúc mở trang và khi khôi phục từ bfcache (lúc đó chưa có WebSocket để nhận gói init)
addEventListener('pageshow', () => fetch('/health', { cache: 'no-store' }).then((r) => versionCheck(r.headers.get('x-app-version'))).catch(() => {}));

const NOTE = { lead: (e) => `${e.name} đang dẫn con tin ${e.i + 1}`, lost: (e) => `Con tin ${e.i + 1} đứng lại, cần người dẫn tiếp`, rescued: (e) => `Con tin ${e.i + 1} đã về trại`, planted: (e) => `${e.name} đã đặt bom ở điểm ${e.site}!`, defused: (e) => `${e.name} đã gỡ bom` };
let pendingEnter = null;
const net = createNet({
  onInit(m) {
    if (versionCheck(m.version)) return; // kết nối / kết nối lại vào server bản mới
    myId = m.id; map = m.map; room = m.room;
    renderer.setMap(map);
    body = null; pending = []; snaps = []; seq = 0; viewTick = null; siege = null; watchId = null;
    showGame();
    pendingEnter?.resolve(); pendingEnter = null;
  },
  onState(m) {
    lastState = m;
    room = { ...room, ...m.room };
    snaps.push({ t: performance.now(), tick: m.tick, players: m.players, hostages: m.siege?.hostages });
    if (snaps.length > 30) snaps.shift();
    renderer.setItems(m.items);
    for (const e of m.events) {
      if (e.type === 'shot') { renderer.shot(e, e.id === myId); if (e.id !== myId && !shotSeen.has(e.id + ':' + m.tick)) { shotSeen.add(e.id + ':' + m.tick); audio.play('shot', e.from, e.weapon); } }
      else if (e.type === 'hit') { if (e.by === myId && e.id !== myId) { hitCount++; hud.hitMarker(); audio.play('hitmark'); } if (e.id === myId) audio.play('hit'); else renderer.hitReact(e.id); }
      else if (e.type === 'kill') { hud.kill(e, myId); if (e.victim === myId) audio.play('death'); }
      else if (e.type === 'boom') { renderer.boom(e.x, e.y, e.z); audio.play('boom', [e.x, e.y, e.z]); }
      else if (NOTE[e.type]) { hud.note(NOTE[e.type](e)); audio.play('pickup'); }
      else if (e.type === 'pickup' && e.id === myId) audio.play('pickup');
      else if (e.type === 'drop' && e.id === myId && e.reason === 'empty') { renderer.throwWeapon(e.weapon); audio.play('drop'); }
      // v5: mọi người trong phòng (kể cả đang chết) thấy cài đặt bot mới; menu đang mở thì cập nhật luôn
      else if (e.type === 'bots') { lobby.toast(`Chủ phòng đổi bot: ${botText(e, room.botLevel)}`); if (!$('#menu').hidden) openMenu(); }
    }
    shotSeen.clear(); // shotgun: nhiều viên cùng 1 tick chỉ kêu 1 tiếng
    const me = m.players.find((p) => p.id === myId);
    if (!me) return;
    meState = me; siege = m.siege ?? null;
    hud.update(me, siege);
    hud.siege(siege, me.team);
    if (me.alive) renderer.weapon(me.weapon);
    if (!me.alive) { body = { x: me.x, y: me.y, z: me.z, vy: me.vy, onGround: me.og, h: me.h, crouch: me.crouch, dead: true }; pending = []; prev = { ...body }; return; }
    const respawned = body && body.dead;
    // Khớp lại: lấy vị trí server, chạy lại các input server chưa xử lý.
    const first = !body;
    body = { x: me.x, y: me.y, z: me.z, vy: me.vy, onGround: me.og, h: me.h, crouch: me.crouch };
    pending = pending.filter((i) => i.seq > m.ackSeq);
    predWeapon = me.weapon; // v6: chạy lại bằng vũ khí server đang giữ, kể cả đoán trước việc nhặt súng trong các input chờ
    for (const i of pending) { i.weapon = predWeapon; stepBody(nearMap(map, body.x, body.z), body, i, DT); predWeapon = predictPick(i); }
    if (first || respawned || m.events.some((e) => e.type === 'round')) { prev = { ...body }; look.yaw = me.yaw; look.pitch = 0; }
    for (const e of m.events) if (e.type === 'owner' && e.id === myId) lobby.toast('Bạn là chủ phòng');
  },
  onError(code) {
    if (pendingEnter) { pendingEnter.reject(code); pendingEnter = null; return; }
    if (code === 'not_owner' || code === 'not_allowed') lobby.toast('Chỉ chủ phòng mới đổi được cài đặt này');
    else { lobby.toast(ERR_TEXT[code] || code); backToLobby(); }
  },
  onStatus(s) { $('#hud-net').textContent = s === 'reconnecting' ? 'Đang kết nối lại…' : ''; },
});

const lobby = createLobby({
  size: C.ROOM_SIZE,
  enter(r, name, password, side) {
    return new Promise((resolve, reject) => {
      pendingEnter = { resolve, reject };
      net.join(r.id, name, password, device, { ...lobby.choice, ...side });
      renderer.setHands(lobby.choice.color);
    });
  },
});

function setUrlRoom(id) {
  const q = new URLSearchParams(location.search);
  if (id) q.set('room', id); else q.delete('room');
  history.replaceState(null, '', '?' + q.toString());
}

function showGame() {
  screen = 'game';
  lobby.hide();
  $('#game').hidden = false;
  $('#menu').hidden = true;
  $('#hud-room').textContent = room.name;
  setUrlRoom(room.id);
  updateHint();
}

function backToLobby() {
  net.leave();
  screen = 'lobby';
  myId = null; body = null; room = null; lastState = null; meState = null; look.score = false; look.alt = false; look.crouch = false; look.use = false; canPick = null;
  renderer.setPlayers([]);
  $('#game').hidden = true;
  if (document.pointerLockElement) document.exitPointerLock();
  setUrlRoom(null);
  lobby.show();
}

// ---- Menu (Esc / ☰) ----
function updateHint() { $('#click-hint').hidden = !(screen === 'game' && device === 'desktop' && !document.pointerLockElement && $('#menu').hidden); }
function openMenu() {
  if (screen !== 'game') return;
  $('#menu').hidden = false;
  $('#menu-title').textContent = room.name;
  const owner = room.ownerId === myId && !room.permanent;
  $('#m-bots').checked = room.botsEnabled;
  $('#m-bots').disabled = !owner;
  botPick.set(room.botCount ?? 'auto');
  botPick.setDisabled(!owner || !room.botsEnabled);
  levelPick.set(room.botLevel ?? 'normal');
  levelPick.setDisabled(!owner || !room.botsEnabled);
  $('#m-bots-note').textContent = room.permanent ? 'Phòng chung luôn bật bot.' : owner ? 'Bạn là chủ phòng.' : 'Chỉ chủ phòng đổi được.';
  updateHint();
}
function closeMenu() { $('#menu').hidden = true; updateHint(); }
// Cài đặt trong menu: đổi là áp dụng và lưu ngay.
const SET_INPUTS = { sens: '#s-sens', touchSens: '#s-touch', btn: '#s-btn', volume: '#s-vol', quality: '#s-quality', aimAssist: '#s-aim', crouchMode: '#s-crouch' };
function showSettings() {
  for (const [k, sel] of Object.entries(SET_INPUTS)) { const el = $(sel); if (el.type === 'checkbox') el.checked = settings[k]; else el.value = settings[k]; }
  for (const el of document.querySelectorAll('#menu output[for]')) el.value = $('#' + el.htmlFor).value;
}
for (const [k, sel] of Object.entries(SET_INPUTS)) {
  $(sel).addEventListener('input', (e) => {
    const el = e.target;
    settings = saveSettings(globalThis.localStorage, { ...settings, [k]: el.type === 'checkbox' ? el.checked : el.type === 'range' ? Number(el.value) : el.value });
    applySettings();
    showSettings();
  });
}
showSettings();
$('#btn-menu').addEventListener('click', openMenu);
$('#m-resume').addEventListener('click', () => { closeMenu(); if (device === 'desktop') Promise.resolve(canvas.requestPointerLock?.()).catch(() => {}); });
$('#m-lobby').addEventListener('click', backToLobby);
$('#m-bots').addEventListener('change', (e) => net.send({ t: 'roomSettings', botsEnabled: e.target.checked }));
const botPick = createBotPicker($('#m-botcount'), (botCount) => net.send({ t: 'roomSettings', botCount }));
const levelPick = createLevelPicker($('#m-botlevel'), (botLevel) => net.send({ t: 'roomSettings', botLevel }));
$('#m-invite').addEventListener('click', async () => {
  const link = `${location.origin}/?room=${room.id}`;
  try { await navigator.clipboard.writeText(link); lobby.toast('Đã sao chép link mời'); }
  catch { const i = $('#m-invite-text'); i.hidden = false; i.value = link; i.select(); lobby.toast('Hãy sao chép link bên dưới'); }
});
addEventListener('keydown', (e) => { if (e.code === 'Escape' && screen === 'game') ($('#menu').hidden ? openMenu() : closeMenu()); });
document.addEventListener('pointerlockchange', () => { if (!document.pointerLockElement && screen === 'game' && device === 'desktop') openMenu(); updateHint(); });

// ---- Vòng lặp ----
function currentMove() { return testMove || (touch.active() ? touch.move() : desktop.move()); }

function others(now) {
  // Nội suy giữa 2 trạng thái quanh thời điểm (now - 100ms).
  const t = now - INTERP_MS;
  let a = snaps[0], b = snaps[0];
  for (let i = snaps.length - 1; i >= 0; i--) if (snaps[i].t <= t) { a = snaps[i]; b = snaps[i + 1] || a; break; }
  const k = b === a ? 0 : Math.min(1, (t - a.t) / (b.t - a.t));
  viewTick = a.tick + (b.tick - a.tick) * k; // gửi kèm input để server bù trễ khi bắn
  const out = [];
  for (const p of b.players) {
    if (p.id === myId) continue;
    const q = a.players.find((x) => x.id === p.id) || p;
    let dy = p.yaw - q.yaw;
    dy = Math.atan2(Math.sin(dy), Math.cos(dy));
    out.push({ id: p.id, name: p.name, bot: p.bot, alive: p.alive, x: q.x + (p.x - q.x) * k, y: q.y + (p.y - q.y) * k, z: q.z + (p.z - q.z) * k, yaw: q.yaw + dy * k, crouch: p.crouch,
      character: p.character, color: p.color, team: p.team, ally: !!p.team && p.team === meState?.team, pitch: p.pitch, h: (q.h ?? p.h) + ((p.h ?? 0) - (q.h ?? p.h ?? 0)) * k, og: p.og, weapon: p.weapon });
  }
  // v8: con tin vẽ như một nhân vật, không có súng (map thường không có).
  b.hostages?.forEach((p, i) => {
    const q = a.hostages?.[i] ?? p, far = Math.hypot(p.x - q.x, p.y - q.y, p.z - q.z) > 5, m = (u, v) => (far ? v : u + (v - u) * k); // đầu ván: về phòng ngay, không trượt qua map
    out.push({ id: 'h' + i, name: 'Con tin ' + (i + 1), hostage: true, ally: true, alive: true, x: m(q.x, p.x), y: m(q.y, p.y), z: m(q.z, p.z), yaw: p.yaw, crouch: p.crouch, h: p.h, character: 'scientist', color: '#ecf0f1', pitch: 0, og: true, weapon: null });
  });
  return out;
}

// v8: nhãn chỉ đường theo phe.
function showMarks() {
  if (!siege) { renderer.setMarks([]); return; }
  const list = [], sol = meState?.team === 'sol', b = siege.bomb, z = map.rescueZone;
  if (siege.phase === 'live') {
    siege.hostages.forEach((h, i) => { if (!h.safe) { const o = lastOthers.find((p) => p.id === 'h' + i) ?? h; list.push({ id: 'h' + i, text: `Con tin ${i + 1}`, color: '#ecf0f1', x: o.x, y: o.y + 2.3, z: o.z }); } });
    if (b.state === 'planted') list.push({ id: 'bomb', text: `💣 ${Math.ceil(b.left / 1000)}`, color: '#ff5a4a', x: b.x, y: b.y + 1, z: b.z });
    else if (!sol && b.state === 'ready') for (const s of map.bombSites) list.push({ id: s.id, text: `Điểm bom ${s.id}`, color: '#ff8a7a', x: s.x, y: s.y + 1.5, z: s.z });
    if (sol && siege.hostages.some((h) => h.by != null)) list.push({ id: 'zone', text: 'Khu cứu hộ', color: '#7ddc7d', x: (z.minX + z.maxX) / 2, y: z.y + 2, z: (z.minZ + z.maxZ) / 2 });
  }
  renderer.setMarks(list); renderer.setBomb(b);
}

// v8: đã chết → xem đồng đội còn sống; bắn / chạm = đổi người. Không còn ai thì nhìn từ chỗ mình nằm.
function spectate(press) {
  const next = press && !watchHeld;
  watchHeld = press; look.fireTap = false;
  const list = lastOthers.filter((p) => p.ally && p.alive && !p.hostage).sort((a, b) => a.id - b.id);
  if (!list.length) return null;
  const i = list.findIndex((p) => p.id === watchId), t = i < 0 ? list[0] : list[(i + (next ? 1 : 0)) % list.length];
  watchId = t.id;
  return t;
}

let fps = 0, frames = 0, fpsT = performance.now(), slow = 0, acc = 0, last = performance.now(), maxGap = 0;
const predictPick = (inp) => weaponAfterPick(lastState?.items ?? [], body, { weapon: predWeapon, ammo: meState?.ammo ?? 0, hp: meState?.hp }, inp.pick);
function frame(now) {
  requestAnimationFrame(frame);
  maxGap = Math.max(maxGap, now - last);
  const dt = Math.min(0.25, (now - last) / 1000);
  last = now;
  if (screen !== 'game' || !body) { acc = 0; return; }
  acc += dt;
  const alive = meState?.alive !== false && !body.dead;
  const firing = look.fire || look.fireTap || now < testFireUntil;
  if (alive && firing && now >= localNextFire && meState) { // chớp lửa nòng hiện ngay, không chờ server
    const w = WEAPONS[meState.weapon];
    if (w.melee || meState.ammo > 0) { renderer.muzzle(w.melee, body.crouch); audio.play('shot', null, meState.weapon); localNextFire = now + w.fireMs; flashCount++; }
  }
  while (acc >= DT) {
    if (!alive) { acc -= DT; continue; }
    prev = { x: body.x, y: body.y, z: body.z, h: body.h };
    const inp = { seq: ++seq, move: currentMove(), yaw: look.yaw, pitch: look.pitch, jump: look.jumpQueued, crouch: look.crouch, fire: firing, alt: zoomed, pick: look.pickQueued && !canUse, use: look.use, view: viewTick, weapon: predWeapon, touch: device === 'touch' }; // v7: server nới hộp trúng cho người bắn cảm ứng
    look.jumpQueued = false; look.pickQueued = false; look.fireTap = false;
    stepBody(nearMap(map, body.x, body.z), body, inp, DT);
    predWeapon = predictPick(inp);
    if (inp.jump && inp.crouch && !body.crouch && settings.crouchMode === 'toggle') look.crouch = false; // nhảy từ tư thế ngồi: tắt NGỒI để không ngồi lại giữa không
    pending.push(inp);
    if (pending.length > 90) pending.shift();
    net.send({ t: 'input', ...inp });
    acc -= DT;
  }
  const a = acc / DT;
  // Nút NHẶT chỉ hiện khi đứng cạnh súng khác loại; nút ZOOM chỉ hiện khi cầm súng có zoom (luật nằm ở shared/items.js).
  const w = WEAPONS[meState?.weapon] ?? WEAPONS.knife;
  canPick = alive && meState ? (lastState?.items ?? []).find((it) => inPickRange(it, body) && pickMode(it, meState) === 'swap') ?? null : null;
  canUse = alive && siege ? useTarget(map, siege, meState.team, body) : null;
  if (canUse) canPick = null;
  zoomed = alive && !!w.zoom && look.alt;
  if (!w.zoom) look.alt = false;
  hud.actions(canPick, w, zoomed, device, canUse, siege?.acts.find((x) => x.id === myId));
  if (siege?.bomb.state === 'planted' && siege.phase === 'live' && now >= beepAt) { beepAt = now + (siege.bomb.left < 10000 ? 300 : 1000); audio.play('beep', [siege.bomb.x, siege.bomb.y, siege.bomb.z]); }
  renderer.zoom(zoomed);
  $("#scope").hidden = !zoomed; // khung ống ngắm (chỉ súng có zoom: bắn tỉa)
  if (snaps.length) lastOthers = others(now);
  showMarks();
  const watch = siege && !alive ? spectate(firing) : null;
  hud.spectate(siege ? meState : null, watch, device);
  renderer.setPlayers(watch ? lastOthers.filter((p) => p !== watch) : lastOthers);
  // Bước chân: của mình (bên tai) và người khác ở gần (âm thanh 3D); súng lắc theo tốc độ chạy.
  const moved = alive && prev ? Math.hypot(body.x - prev.x, body.z - prev.z) : 0;
  const running = alive && body.onGround && Math.hypot(...currentMove()) > 0.1;
  renderer.bob(running ? 1 : 0, dt);
  if (running && (stepAcc += moved * (dt / DT)) > 2.4) { stepAcc = 0; audio.play('step'); }
  for (const p of lastOthers) {
    const o = otherSteps.get(p.id) ?? { x: p.x, z: p.z, acc: 0 };
    o.acc += Math.hypot(p.x - o.x, p.z - o.z); o.x = p.x; o.z = p.z;
    if (o.acc > 2.4) { o.acc = 0; if (p.alive && Math.hypot(p.x - body.x, p.z - body.z) < 25) audio.play('step', [p.x, p.y, p.z]); }
    otherSteps.set(p.id, o);
  }
  if (watch) { // nhìn bằng mắt đồng đội
    renderer.weapon(watch.weapon);
    audio.listener(watch.x, watch.y + eyeHeight(watch), watch.z, watch.yaw);
  } else audio.listener(body.x, body.y + eyeHeight(body), body.z, look.yaw);
  hud.score(lastState?.players ?? [], myId, look.score, C.BOT_LEVELS[room?.botLevel]?.stars);
  const eye = eyeHeight({ h: (prev.h ?? body.h) + (body.h - (prev.h ?? body.h)) * a }); // tầm mắt đổi mượt theo tư thế
  if (watch) renderer.render(watch, eyeHeight(watch), watch.yaw, watch.pitch ?? 0, !!watch.crouch);
  else renderer.render({ x: prev.x + (body.x - prev.x) * a, y: prev.y + (body.y - prev.y) * a, z: prev.z + (body.z - prev.z) * a }, eye, look.yaw, look.pitch, !!body.crouch);
  frames++;
  if (now - fpsT >= 1000) {
    fps = Math.round((frames * 1000) / (now - fpsT));
    frames = 0; fpsT = now;
    // giây có khung dừng > 600ms (tab bị hạ tốc ~1 FPS / bị che, đang nạp map) không tính là máy chậm
    if (maxGap <= 600) slow = fps < (device === 'desktop' ? 50 : 30) ? slow + 1 : 0;
    maxGap = 0;
    if (slow >= 2 && settings.quality === 'auto' && (renderer.lowerModels() || renderer.lowerResolution())) slow = 0;
    { const ps = lastState?.players ?? [], bots = ps.filter((p) => p.bot).length; $('#hud-players').textContent = `👤 ${ps.length - bots || 1}` + (bots ? ` 🤖 ${bots}` : ''); }
    $('#hud-ping').textContent = `Ping ${net.ping}ms`;
    hud.renderFeed();
  }
}
requestAnimationFrame(frame);

// ---- Khởi động ----
$('#splash').hidden = true;
setDevice(device);
if (params.get('room')) lobby.openInvite(params.get('room'));
else lobby.show();
// Model tải nền sau khi sảnh đã hiện; chưa có / lỗi thì vẫn chơi bằng hình khối.
let assets = new Map();
const debug = params.get('debug') === '1' ? startDebug({ renderer, fps: () => fps, device: () => device, version: VERSION }) : null;
loadAssets({ onItem: (...a) => debug?.item(...a), onProgress: (done, total) => { $('#assets').hidden = done >= total; $('#assets-bar').value = total ? done / total : 1; } }).then((a) => { assets = a; renderer.setModels(a); lobby.setModels(a); });

if (TEST) {
  window.__game = {
    get screen() { return screen; },
    get id() { return myId; },
    get room() { return room && { id: room.id, name: room.name, private: room.private, ownerId: room.ownerId, botsEnabled: room.botsEnabled, botCount: room.botCount, botLevel: room.botLevel, mapId: room.mapId }; },
    get map() { return map?.id ?? null; },
    get pos() { return body && { x: body.x, y: body.y, z: body.z }; },
    get hp() { return meState?.hp ?? null; },
    get canPick() { return canPick && { id: canPick.id, type: canPick.type }; },
    get zoomed() { return zoomed; },
    get weapon() { return meState?.weapon ?? null; },
    get ammo() { return meState?.ammo ?? null; },
    get alive() { return meState?.alive ?? null; },
    get kills() { return meState?.kills ?? 0; },
    get deaths() { return meState?.deaths ?? 0; },
    get respawnIn() { return meState?.respawnIn ?? 0; },
    get items() { return lastState?.items ?? []; },
    get killfeed() { return hud.feed; },
    get flashes() { return flashCount; },
    get hud() { return { hp: $('#hp').textContent, ammo: $('#ammo').textContent, weapon: $('#wname').textContent, speed: $('#wspeed').textContent, death: $('#death').hidden ? null : $('#death').textContent.trim(), score: !$('#score').hidden }; },
    get yaw() { return look.yaw; },
    get pitch() { return look.pitch; },
    get onGround() { return body?.onGround ?? false; },
    get players() { return (lastState?.players ?? []).map((p) => ({ id: p.id, name: p.name, bot: p.bot, x: p.x, y: p.y, z: p.z, alive: p.alive, hp: p.hp, weapon: p.weapon, kills: p.kills, deaths: p.deaths, crouch: p.crouch, character: p.character, color: p.color, team: p.team, out: p.out })); },
    get siege() { return siege; },
    get canUse() { return canUse; },
    get marks() { return renderer.marks; },
    get watching() { return siege && meState && !meState.alive ? watchId : null; },
    get fx() { return renderer.fxInfo; },
    get quality() { return renderer.qualityInfo; },
    get avatars() { return renderer.avatarInfo; }, // người khác: có model không, đang vẽ model hay hình khối, hoạt ảnh nền
    get connected() { return net.connected; },
    get ping() { return net.ping; },
    get fps() { return fps; },
    get debug() { return debug?.info ?? null; },
    get device() { return device; },
    get pixelRatio() { return renderer.pixelRatio; },
    get lobbyRooms() { return lobby.rooms; },
    get settings() { return { ...settings }; },
    get audio() { return { state: audio.state, played: audio.played }; },
    get fov() { return renderer.camera.fov; },
    get others() { return lastOthers.map(({ id, x, y, z, alive }) => ({ id, x, y, z, alive })); }, // vị trí người khác đang vẽ trên màn hình
    get hits() { return hitCount; },
    get viewTick() { return viewTick; },
    get me() { return body && { crouch: !!body.crouch, h: body.h, eye: eyeHeight(body), wantCrouch: look.crouch, weapon: meState?.weapon, melee: meState?.melee }; },
    get hands() { return renderer.handInfo; }, // v7: tay góc nhìn thứ nhất
    get assets() { return Object.fromEntries([...assets].map(([id, a]) => [id, !!a])); }, // id → đã nạp được model hay chưa
  };
  window.__test = {
    move(dx, dz, ms = 1000) { testMove = [dx, dz]; return new Promise((r) => setTimeout(() => { testMove = null; r(); }, ms)); },
    look(yaw, pitch = 0) { look.yaw = yaw; look.pitch = pitch; },
    jump() { look.jumpQueued = true; },
    fire(ms = 100) { testFireUntil = performance.now() + ms; return new Promise((r) => setTimeout(r, ms)); },
    score(show = true) { look.score = show; },
    pick() { look.pickQueued = true; },
    alt(on = true) { look.alt = on; },
    crouch(on = true) { look.crouch = on; }, // đặt thẳng tư thế muốn (bỏ qua chế độ Giữ / Bấm)
    teleport(x, y, z) { net.send({ t: 'teleport', x, y, z }); }, // server chỉ chấp nhận khi chạy TEST_MODE=1
    models(on = true) { renderer.setModels(on ? assets : new Map()); }, // so FPS có / không có model ở cùng chỗ
    tracerMs(ms = 60) { renderer.setTracerMs(ms); }, // v6: giữ vệt đạn lâu hơn để chụp ảnh
  };
}
