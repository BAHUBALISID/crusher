// Local WebSocket RPC server — mirrors Xeon sidecar on 127.0.0.1:3921
const { WebSocketServer } = require('ws');
const crypto = require('crypto');
const wa = require('./whatsapp');
const crusher = require('./crusher');

const API_TOKEN = process.env.S7_API_TOKEN || crypto.randomBytes(32).toString('hex');
const PORT = 3921;
const PATH = '/ws';

function start() {
  const wss = new WebSocketServer({ port: PORT, path: PATH });

  wss.on('connection', (ws, req) => {
    const auth = req.headers['authorization'] || '';
    if (auth !== `Bearer ${API_TOKEN}`) {
      ws.close(1008, 'unauthorized');
      return;
    }

    ws.on('message', async (raw) => {
      let req;
      try { req = JSON.parse(raw); } catch { return; }
      const { id, action, payload = {} } = req;
      const reply = (obj) => ws.send(JSON.stringify({ id, ...obj }));

      try {
        switch (action) {
          case 'health':
            reply({ ok: true, connected: wa.isConnected() });
            break;

          case 'pair': {
            const code = await wa.start(payload.number, payload.code || 'XEONKING');
            reply({ ok: true, code });
            break;
          }

          case 'groups':
            reply({ ok: true, groups: await wa.fetchGroups() });
            break;

          case 'crush': {
            // streaming: send progress events, final at end
            await crusher.crush(
              { ...payload, jobId: payload.jobId || id },
              (ev) => ws.send(JSON.stringify({ id, ...ev }))
            );
            break;
          }

          case 'cancel':
            reply({ ok: crusher.cancel(payload.jobId) });
            break;

          case 'logout':
            await wa.logout();
            reply({ ok: true });
            break;

          default:
            reply({ ok: false, err: 'unknown action' });
        }
      } catch (e) {
        reply({ ok: false, err: e.message });
      }
    });
  });

  console.log(`[bridge] ws://127.0.0.1:${PORT}${PATH} ready`);
  console.log(`[bridge] token: ${API_TOKEN}`);
  return wss;
}

module.exports = { start, API_TOKEN };
