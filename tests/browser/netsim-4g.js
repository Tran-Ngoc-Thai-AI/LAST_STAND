// Giả lập mạng 4G chậm cho WebSocket (Chrome DevTools giả lập mạng không làm chậm WebSocket).
// Dùng làm initScript khi navigate_page: mỗi chiều trễ 75ms (ping ~150ms); 2% gói "mất" phải gửi lại
// (TCP) nên trễ thêm 200ms, và các gói sau phải chờ gói đó (giữ đúng thứ tự như TCP).
(() => {
  const NativeWS = window.WebSocket, ONE_WAY = 75, LOSS = 0.02, RETRANSMIT = 200;
  window.__netsim = { oneWayMs: ONE_WAY, loss: LOSS, lost: 0, open: 0 };
  const due = (last) => {
    let t = performance.now() + ONE_WAY;
    if (Math.random() < LOSS) { t += RETRANSMIT; window.__netsim.lost++; }
    return Math.max(t, last);
  };
  class SimWS extends NativeWS {
    constructor(...args) {
      super(...args);
      let handler = null, inAt = 0, outAt = 0;
      window.__netsim.open++;
      super.addEventListener('close', () => window.__netsim.open--);
      super.addEventListener('message', (e) => {
        inAt = due(inAt);
        const data = e.data;
        setTimeout(() => handler?.call(this, { data }), inAt - performance.now());
      });
      Object.defineProperty(this, 'onmessage', { get: () => handler, set: (h) => { handler = h; } });
      const send = NativeWS.prototype.send.bind(this);
      this.send = (m) => {
        outAt = due(outAt);
        setTimeout(() => { if (this.readyState === 1) send(m); }, outAt - performance.now());
      };
    }
  }
  window.WebSocket = SimWS;
})();
