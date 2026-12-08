import { startServer } from '../server/index.js';
// Starts the real server on a random port; returns { server, base } and closes it after the test file.
export async function withServer(t, opts = {}) {
  const server = await startServer({ port: 0, ...opts });
  t.after(() => new Promise((r) => { server.closeAllConnections?.(); server.close(r); }));
  return { server, base: `http://127.0.0.1:${server.address().port}` };
}
