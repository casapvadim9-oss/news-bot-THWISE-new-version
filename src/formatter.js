// ─────────────────────────────────────────────────────────────────────────────
// formatter.js  –  Builds the Telegram post from the rewritten breakdown
// ─────────────────────────────────────────────────────────────────────────────

const { CATEGORIES } = require('./sources');

const CHANNEL_TAG = process.env.CHANNEL_TAG || '@thwisetrades';
const DIVIDER = '┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄';

const CAT_HEADER = {
  MARKETS: '📈 MARKETS',
  CRYPTO:  '🪙 CRYPTO',
  WORLD:   '🌍 WORLD',
  TRADING: '⚡️ TRADING',
};

function esc(s) {
  return (s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function buildPost(story, rewritten) {
  const header = CAT_HEADER[story.category] || '📰 NEWS';

  const bulletLines = (rewritten.bullets || [])
    .slice(0, 4)
    .map(b => `▪️ ${esc(b)}`)
    .join('\n');

  const lines = [
    `${header}`,
    ``,
    `<b>${esc(rewritten.headline)}</b>`,
    ``,
    bulletLines,
  ];

  if (rewritten.takeaway) {
    lines.push('');
    lines.push(`🎯 <i>${esc(rewritten.takeaway)}</i>`);
  }

  lines.push('');
  lines.push(`<a href="${esc(story.url)}">📖 Source: ${esc(story.source)}</a>`);
  lines.push('');
  lines.push(DIVIDER);
  lines.push(CHANNEL_TAG);

  return lines.join('\n');
}

module.exports = { buildPost };
