// Màn hình chẩn đoán ?debug=1 (v3): bắt lỗi trên điện thoại / iPad thật, nơi Chrome giả lập (GPU máy tính) không thấy.
// Hiện góc màn hình: WebGL, GPU, giới hạn texture, chất lượng, FPS, bộ nhớ, trạng thái từng model, lỗi JS gần nhất.
// Gửi về POST /api/client-log (chỉ bật ở máy dev; server trả 404 thì thôi gửi). Không gửi tên người chơi / mật khẩu.
export function startDebug({ renderer, fps, device, version }) {
  const models = new Map(); // id → { status, reason }
  const errors = [];
  let sendOn = true;
  const el = Object.assign(document.createElement('pre'), { id: 'debug' });
  el.style.cssText = 'position:fixed;left:calc(env(safe-area-inset-left) + 6px);top:calc(env(safe-area-inset-top) + 34px);z-index:99;margin:0;padding:6px 8px;max-width:min(60vw,420px);max-height:70vh;overflow:hidden;font:11px/1.35 monospace;color:#cfe;background:rgba(0,0,0,.7);border-radius:6px;pointer-events:none;white-space:pre-wrap';
  document.body.append(el);

  const send = (kind, data) => {
    if (!sendOn) return;
    fetch('/api/client-log', { method: 'POST', headers: { 'Content-Type': 'application/json' }, keepalive: true, body: JSON.stringify({ kind, page: location.pathname, ...data }) })
      .then((r) => { if (r.status === 404) sendOn = false; }).catch(() => {});
  };
  const env = () => {
    let gl = {};
    try { gl = renderer.glInfo; } catch (e) { gl = { error: String(e?.message ?? e) }; }
    const mem = performance.memory;
    const vv = globalThis.visualViewport;
    // v4 (chẩn đoán tablet): vùng nhìn thật, nhận dạng cảm ứng, vị trí từng nút (có nút BẮN cũ không)
    const buttons = Object.fromEntries(['btn-fire', 'btn-jump', 'btn-crouch', 'btn-pick', 'btn-zoom'].map((id) => {
      const b = document.getElementById(id), r = b?.getBoundingClientRect();
      return [id, b ? (r.width ? [Math.round(r.left), Math.round(r.top), Math.round(r.width)] : 'ẩn') : 'không có'];
    }));
    return { version, ua: navigator.userAgent, screen: `${screen.width}x${screen.height}`, view: `${innerWidth}x${innerHeight}`, vv: vv ? `${Math.round(vv.width)}x${Math.round(vv.height)}+${Math.round(vv.offsetLeft)},${Math.round(vv.offsetTop)}` : null,
      coarse: matchMedia('(pointer: coarse)').matches, fine: matchMedia('(pointer: fine)').matches, touchPoints: navigator.maxTouchPoints ?? null, buttons, dpr: devicePixelRatio, cores: navigator.hardwareConcurrency ?? null, device: device(), gl, quality: renderer.qualityInfo, boxes: renderer.avatarInfo.filter((a) => a.boxShown).length, fps: fps(), heapMB: mem ? Math.round(mem.usedJSHeapSize / 1e6) : null };
  };
  const error = (msg) => { const e = { at: Math.round(performance.now()), msg: String(msg).slice(0, 300) }; errors.push(e); if (errors.length > 5) errors.shift(); send('error', { error: e.msg, env: env() }); };
  addEventListener('error', (e) => error(`${e.message} @ ${e.filename?.split('/').pop()}:${e.lineno}`));
  addEventListener('unhandledrejection', (e) => error(`promise: ${e.reason?.message ?? e.reason}`));

  const draw = () => {
    const v = env(), q = v.quality, g = v.gl;
    const counts = { loaded: 0, loading: 0, error: 0 };
    for (const m of models.values()) counts[m.status]++;
    el.textContent = [
      `phiên bản ${v.version} · vùng nhìn ${v.vv ?? '?'} · coarse ${v.coarse} · chạm ${v.touchPoints}`,
      `nút: ${Object.entries(v.buttons).map(([id, b]) => `${id.slice(4)} ${b}`).join(' · ')}`,
      `WebGL ${g.webgl ?? '?'} · GPU ${g.gpu ?? g.error ?? '?'}`,
      `texture tối đa ${g.maxTexture ?? '?'} · vẽ ${g.calls ?? '?'} lệnh · ${g.textures ?? '?'} texture`,
      `chất lượng ${q.quality} → model ${q.models}, ×${q.pixelRatio}, xa ${q.far} m · ${v.fps} FPS${v.heapMB ? ` · RAM ${v.heapMB} MB` : ''}`,
      `${v.device} · ${v.view} ×${v.dpr} · ${v.cores ?? '?'} nhân`,
      `model: ${counts.loaded} đã tải · ${counts.loading} đang tải · ${counts.error} lỗi`,
      ...[...models].filter(([, m]) => m.status === 'error').map(([id, m]) => `  ✖ ${id}: ${m.reason}`),
      ...(v.boxes ? [`⚠ ${v.boxes} nhân vật đang vẽ hình khối (thiếu / lỗi model)`] : []),
      errors.length ? `lỗi JS gần nhất: ${errors.at(-1).msg}` : 'lỗi JS: không có',
    ].join('\n');
  };
  setInterval(draw, 1000);
  setInterval(() => send('diag', { env: env(), models: Object.fromEntries(models) }), 30000);
  setTimeout(() => send('diag', { env: env(), models: Object.fromEntries(models) }), 3000);

  return {
    // bộ nạp tài nguyên báo từng model: loading → loaded / error (kèm lý do)
    item(id, status, reason) {
      models.set(id, reason ? { status, reason } : { status });
      if (status === 'error') send('model_error', { id, reason, env: env() });
      if (status !== 'loading' && [...models.values()].every((m) => m.status !== 'loading')) send('models_done', { models: Object.fromEntries(models), env: env() });
    },
    get info() { return { env: env(), models: Object.fromEntries(models), errors: [...errors] }; },
  };
}
