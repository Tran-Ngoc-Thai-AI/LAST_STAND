// Kết nối WebSocket: vào phòng, tự kết nối lại (đổi Wi-Fi/4G, app bị ẩn lâu), đo ping. Không chứa logic game.
const FATAL = new Set(['wrong_password', 'room_full', 'team_full', 'room_not_found', 'rate_limited', 'server_full']);

export function createNet({ onInit, onState, onError, onStatus }) {
  let ws = null, target = null, token = null, connected = false, retry = 0, retryTimer = 0, lastMsg = 0, ping = 0, hiddenAt = 0;
  const url = `${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/ws`;

  function drop() { // bỏ kết nối hiện tại ngay, không chờ bắt tay đóng
    if (!ws) return;
    ws.onopen = ws.onmessage = ws.onclose = ws.onerror = null;
    try { ws.close(); } catch {}
    ws = null;
    connected = false;
  }
  function reconnectSoon(delay) {
    drop();
    if (!target) return;
    onStatus?.('reconnecting');
    clearTimeout(retryTimer);
    if (!navigator.onLine) return; // chờ sự kiện 'online' rồi mới thử lại
    retryTimer = setTimeout(open, delay ?? Math.min(5000, 500 * 2 ** retry++));
  }
  function open() {
    if (!target) return;
    drop();
    const sock = (ws = new WebSocket(url));
    sock.onopen = () => sock.send(JSON.stringify({ t: 'join', ...target, resume: token }));
    sock.onmessage = (e) => {
      lastMsg = performance.now();
      const m = JSON.parse(e.data);
      if (m.t === 'state') onState(m);
      else if (m.t === 'pong') ping = Math.round(performance.now() - m.c);
      else if (m.t === 'init') { token = m.token; connected = true; retry = 0; onStatus?.('connected'); onInit(m); }
      else if (m.t === 'error') {
        if (FATAL.has(m.code) && !connected) { const t = target; target = null; drop(); onError(m.code, t); }
        else onError(m.code, target);
      }
    };
    sock.onclose = () => reconnectSoon();
    sock.onerror = () => {};
  }

  setInterval(() => {
    if (!connected || !ws) return;
    if (performance.now() - lastMsg > 3000) return reconnectSoon(0); // im lặng 3 giây: coi như rớt mạng
    ws.send(JSON.stringify({ t: 'ping', c: performance.now() }));
  }, 1000);
  addEventListener('offline', () => target && reconnectSoon());
  addEventListener('online', () => { if (target && !connected) { retry = 0; reconnectSoon(0); } });
  // Rời trang (kể cả khi trình duyệt giữ trang trong back/forward cache): đóng socket để server bỏ người chơi, không để lại "bóng ma".
  addEventListener('pagehide', () => drop());
  addEventListener('pageshow', (e) => { if (e.persisted && target) { retry = 0; reconnectSoon(0); } });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) hiddenAt = performance.now();
    else if (target && hiddenAt && performance.now() - hiddenAt > 30000) reconnectSoon(0); // ẩn quá 30 giây: vào lại trận
  });

  return {
    join(roomId, name, password, device, extra = {} /* { character, color } */) { target = { roomId, name, password, device, ...extra }; token = null; retry = 0; open(); },
    leave() { target = null; token = null; clearTimeout(retryTimer); drop(); },
    send(m) { if (connected && ws?.readyState === 1) ws.send(JSON.stringify(m)); },
    get connected() { return connected; },
    get ping() { return ping; },
  };
}
