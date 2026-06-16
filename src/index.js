// ─────────────────────────────────────────────────────────────────────────────
// index.js  –  THWISE News Bot v3
//   ONE rewritten top-news breakdown per hour. Markets-first. Future news only.
// ─────────────────────────────────────────────────────────────────────────────

require('dotenv').config();
const cron = require('node-cron');

const { fetchAll }                       = require('./fetcher');
const { loadSeen, markSeen, pickTopStory } = require('./scorer');
const { init: initRewriter, rewriteStory } = require('./rewriter');
const { buildPost }                      = require('./formatter');
const { init: initPoster, sendMessage }  = require('./poster');

// ── Config ────────────────────────────────────────────────────────────────────
const BOT_TOKEN   = process.env.TELEGRAM_BOT_TOKEN;
const CHANNEL_ID  = process.env.TELEGRAM_CHANNEL_ID;
const ANTHRO_KEY  = process.env.ANTHROPIC_API_KEY;
const INTERVAL    = parseInt(process.env.POST_INTERVAL_MINUTES || '60', 10);
const MAX_AGE     = parseInt(process.env.MAX_STORY_AGE_MINUTES  || '90', 10);
const DRY_RUN     = process.env.DRY_RUN === 'true';

if (!BOT_TOKEN)  { console.error('❌ TELEGRAM_BOT_TOKEN not set'); process.exit(1); }
if (!CHANNEL_ID) { console.error('❌ TELEGRAM_CHANNEL_ID not set'); process.exit(1); }
if (!ANTHRO_KEY) { console.error('❌ ANTHROPIC_API_KEY not set'); process.exit(1); }

loadSeen();
initRewriter(ANTHRO_KEY);
initPoster({ token: BOT_TOKEN, channel: CHANNEL_ID, dry: DRY_RUN });

console.log(`
╔══════════════════════════════════════════╗
║   THWISE News Bot v3  🗞️                ║
║   ONE rewritten breakdown per hour       ║
║   Markets-first · future news only       ║
║   Post every: ${String(INTERVAL).padEnd(3)} min                  ║
║   Dry run: ${String(DRY_RUN).padEnd(28)}  ║
╚══════════════════════════════════════════╝
`);

async function runCycle() {
  console.log(`\n[${new Date().toUTCString()}] ── Hourly cycle ──`);
  try {
    // 1. Fetch everything
    const stories = await fetchAll();

    // 2. Pick the single most important NEW story (future-only, markets-first)
    const top = pickTopStory(stories, MAX_AGE);
    if (!top) {
      console.log('[Cycle] Nothing worth posting this hour.');
      return;
    }

    // 3. Rewrite it in THWISE style via Claude
    const rewritten = await rewriteStory(top);
    if (rewritten._fallback) {
      console.log('[Cycle] Used fallback formatting (API issue)');
    }

    // 4. Build & post
    const post = buildPost(top, rewritten);
    const ok = await sendMessage(post);

    if (ok) {
      markSeen(top.url);
      console.log('[Cycle] ✓ Posted hourly breakdown.');
    }
  } catch (err) {
    console.error('[Cycle] Error:', err.message);
  }
}

// Schedule hourly (or whatever interval)
const cronExpr = `*/${INTERVAL} * * * *`;
console.log(`[Cron] Scheduling "${cronExpr}"`);
cron.schedule(cronExpr, runCycle);

// NOTE: we do NOT run immediately on startup, because "future news only" means
// we want to wait for the first full interval so stories are genuinely fresh.
// If you want an immediate first post, uncomment the next line:
// runCycle();
console.log('[Bot] Running. First post in up to', INTERVAL, 'minutes.');
