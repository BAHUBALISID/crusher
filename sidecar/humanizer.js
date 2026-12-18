// Anti-detection engine — report §8.2 ka mirror
// Gaussian WPM typing, delayed read receipts, reply ratio guard, distraction pauses

function gaussian(mean, sd) {
  // Box-Muller
  let u = 0, v = 0;
  while (u === 0) u = Math.random();
  while (v === 0) v = Math.random();
  return mean + sd * Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

function clamp(n, lo, hi) { return Math.max(lo, Math.min(hi, n)); }

// circadian multiplier by local hour — low at night, peak midday
function circadian(hour) {
  const table = [0.4, 0.3, 0.25, 0.25, 0.3, 0.5, 0.8, 1.0, 1.1, 1.2, 1.2, 1.15,
                 1.1, 1.05, 1.0, 1.05, 1.1, 1.15, 1.2, 1.15, 1.0, 0.85, 0.7, 0.55];
  return table[hour % 24];
}

function typingPlan(text) {
  const words = text.trim().split(/\s+/).filter(Boolean).length || 1;
  const hour = new Date().getHours();
  const wpm = clamp(gaussian(55, 12) * circadian(hour), 10, 120);
  const perWordMs = 60000 / wpm;
  const segments = [];
  let remaining = words;
  while (remaining > 0) {
    const chunk = Math.min(remaining, clamp(Math.round(gaussian(4, 2)), 1, 8));
    const composeMs = Math.round(chunk * perWordMs);
    segments.push({ type: 'composing', ms: composeMs });
    remaining -= chunk;
    if (remaining > 0) {
      // think pause — sometimes long, rarely very long
      const pauseMs = Math.round(clamp(gaussian(1500, 900), 300, 8000));
      segments.push({ type: 'paused', ms: pauseMs });
    }
  }
  return segments;
}

// 25% reply ratio guard — keeps reply stats inside human ranges
function shouldAutoReply() { return Math.random() < 0.25; }
const REPLY_TEMPLATES = ['ok', 'noted', 'thanks', '👍', 'got it', 'sure'];

function pickReply() {
  return REPLY_TEMPLATES[Math.floor(Math.random() * REPLY_TEMPLATES.length)];
}

// distraction pause — random offline gap
async function distractionPause() {
  if (Math.random() < 0.15) {
    const ms = Math.round(clamp(gaussian(45000, 30000), 10000, 180000));
    await new Promise(r => setTimeout(r, ms));
  }
}

module.exports = { gaussian, clamp, circadian, typingPlan, shouldAutoReply, pickReply, distractionPause };
