// Persistent auth state + stop-and-wipe (mirrors Xeon StopAndWipe routine)
const fs = require('fs');
const path = require('path');

const AUTH_DIR = path.resolve(__dirname, 'auth_info_baileys');

function wipe() {
  if (fs.existsSync(AUTH_DIR)) {
    for (const f of fs.readdirSync(AUTH_DIR)) {
      const p = path.join(AUTH_DIR, f);
      if (fs.statSync(p).isDirectory()) fs.rmSync(p, { recursive: true, force: true });
      else fs.unlinkSync(p);
    }
  }
}

function exists() {
  return fs.existsSync(path.join(AUTH_DIR, 'creds.json'));
}

module.exports = { AUTH_DIR, wipe, exists };
