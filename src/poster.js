// ─────────────────────────────────────────────────────────────────────────────
// poster.js  –  Sends a single message to Telegram
// ─────────────────────────────────────────────────────────────────────────────

const TelegramBot = require('node-telegram-bot-api');

let bot, channelId, dryRun = false;

function init({ token, channel, dry }) {
  bot = new TelegramBot(token);
  channelId = channel;
  dryRun = dry;
  console.log(`[Poster] Init — channel: ${channelId}, dry-run: ${dryRun}`);
}

async function sendMessage(text) {
  if (dryRun) {
    console.log(`\n[DRY RUN]\n${text}\n`);
    return true;
  }
  try {
    await bot.sendMessage(channelId, text, {
      parse_mode: 'HTML',
      disable_web_page_preview: false,
    });
    return true;
  } catch (err) {
    if (err.response && err.response.statusCode === 429) {
      const wait = err.response.body?.parameters?.retry_after || 10;
      console.warn(`[Poster] Rate limited — waiting ${wait}s`);
      await new Promise(r => setTimeout(r, wait * 1000));
      try { await bot.sendMessage(channelId, text, { parse_mode: 'HTML', disable_web_page_preview: false }); return true; }
      catch (e) { console.error('[Poster] Retry failed:', e.message); return false; }
    }
    console.error('[Poster] Failed:', err.message);
    return false;
  }
}

module.exports = { init, sendMessage };
