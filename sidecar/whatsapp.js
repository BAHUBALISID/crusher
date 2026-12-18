// Baileys wrapper — pair, groups, presence, message send, logout
const {
  default: makeWASocket,
  useMultiFileAuthState,
  DisconnectReason,
  fetchLatestBaileysVersion,
} = require('@whiskeysockets/baileys');
const pino = require('pino');
const { AUTH_DIR, wipe } = require('./auth_store');

let sock = null;
let connected = false;
let currentPairingCode = null;
const log = pino({ level: 'warn' });

async function start(pairingNumber, pairingCode) {
  const { state, saveCreds } = await useMultiFileAuthState(AUTH_DIR);
  const { version } = await fetchLatestBaileysVersion();
  sock = makeWASocket({
    auth: state,
    version,
    logger: log,
    printQRInTerminal: false,
    browser: ['Xeon Crusher', 'Chrome', '120.0.0'],
    syncFullHistory: false,
    markOnlineOnConnect: true,
  });

  sock.ev.on('creds.update', saveCreds);
  sock.ev.on('connection.update', (u) => {
    const { connection, lastDisconnect } = u;
    if (connection === 'open') connected = true;
    if (connection === 'close') {
      connected = false;
      const code = lastDisconnect?.error?.output?.statusCode;
      if (code !== DisconnectReason.loggedOut) {
        // auto-reconnect
        setTimeout(() => start().catch(() => {}), 3000);
      }
    }
  });

  if (pairingNumber && !state.creds.registered) {
    currentPairingCode = await sock.requestPairingCode(pairingNumber, pairingCode);
    return currentPairingCode;
  }
  return null;
}

async function fetchGroups() {
  if (!sock || !connected) throw new Error('not connected');
  const groups = await sock.groupFetchAllParticipating();
  return Object.values(groups).map(g => ({
    id: g.id,
    subject: g.subject,
    participants: g.participants.length,
  }));
}

async function sendText(jid, text) {
  if (!sock || !connected) throw new Error('not connected');
  return sock.sendMessage(jid, { text });
}

async function setPresence(jid, state) {
  if (!sock || !connected) return;
  try { await sock.sendPresenceUpdate(state, jid); } catch {}
}

async function logout() {
  if (sock) { try { await sock.logout(); } catch {} }
  connected = false;
  sock = null;
  wipe();
}

function isConnected() { return connected; }
function getSocket() { return sock; }

module.exports = { start, fetchGroups, sendText, setPresence, logout, isConnected, getSocket };
