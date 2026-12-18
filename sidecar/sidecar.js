// Entrypoint — boots bridge + auto-resumes saved WhatsApp session
const bridge = require('./bridge_server');
const wa = require('./whatsapp');
const { exists } = require('./auth_store');

async function main() {
  bridge.start();

  if (exists()) {
    console.log('[sidecar] resuming saved session…');
    try { await wa.start(); } catch (e) { console.log('[sidecar] resume failed:', e.message); }
  } else {
    console.log('[sidecar] no session — use /pair <number> from Telegram');
  }
}

process.on('SIGINT', () => { console.log('\n[sidecar] bye'); process.exit(0); });
process.on('SIGTERM', () => { console.log('\n[sidecar] bye'); process.exit(0); });

main();
