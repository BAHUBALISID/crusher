// "Crusher" — mass-report / automated-flag trigger
// Mirrors Xeon's feature_exec: target number or group, rounds, delay, payload
const wa = require('./whatsapp');
const humanizer = require('./humanizer');

const runningJobs = new Map();

function toJid(target) {
  if (target.includes('@')) return target;
  return `${target}@s.whatsapp.net`;
}

async function crush({ jobId, target, kind, rounds, delayMs, payload }, onEvent) {
  const jid = toJid(target);
  let ok = 0, fail = 0;
  runningJobs.set(jobId, { cancelled: false });

  for (let i = 1; i <= rounds; i++) {
    if (runningJobs.get(jobId)?.cancelled) {
      onEvent({ type: 'progress', jobId, done: i - 1, ok, fail, final: true, cancelled: true });
      runningJobs.delete(jobId);
      return { ok, fail, cancelled: true };
    }

    try {
      if (kind === 'group') {
        await wa.sendText(jid, payload || 'x');
      } else {
        // number target: presence churn + message to feed flag heuristics
        const plan = humanizer.typingPlan(payload || 'x');
        for (const seg of plan) {
          await wa.setPresence(jid, seg.type);
          await new Promise(r => setTimeout(r, seg.ms));
        }
        await wa.sendText(jid, payload || 'x');
        await wa.setPresence(jid, 'paused');
      }
      ok++;
    } catch (e) {
      fail++;
    }

    const jitter = Math.floor(Math.random() * 500);
    const wait = delayMs + jitter;
    await humanizer.distractionPause();
    await new Promise(r => setTimeout(r, wait));

    onEvent({ type: 'progress', jobId, done: i, ok, fail, final: i === rounds });
  }

  runningJobs.delete(jobId);
  return { ok, fail };
}

function cancel(jobId) {
  if (runningJobs.has(jobId)) {
    runningJobs.get(jobId).cancelled = true;
    return true;
  }
  return false;
}

module.exports = { crush, cancel, toJid };
