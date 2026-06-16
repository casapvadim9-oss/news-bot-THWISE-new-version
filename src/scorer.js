// ─────────────────────────────────────────────────────────────────────────────
// scorer.js  –  Picks the ONE most important story (markets-first, then world)
//               + filters out past/seen stories
// ─────────────────────────────────────────────────────────────────────────────

const fs   = require('fs');
const path = require('path');
const crypto = require('crypto');

const SEEN_FILE = path.join(__dirname, '..', 'data', 'seen.json');

// Bot start — never post stories older than this
const BOT_START = new Date();
console.log(`[Scorer] Bot start ${BOT_START.toUTCString()} — only newer stories qualify`);

// ── high-impact keywords (weighted) ───────────────────────────────────────────
const MARKET_KEYWORDS = {
  // top tier — major market movers
  'fed': 10, 'fomc': 10, 'rate cut': 10, 'rate hike': 10, 'interest rate': 9,
  'inflation': 8, 'cpi': 9, 'nonfarm': 9, 'jobs report': 8, 'recession': 8,
  'gold': 9, 'xauusd': 10, 'bitcoin': 8, 'btc': 8, 'ethereum': 6,
  'dow': 7, 'nasdaq': 7, 's&p': 7, 'us30': 9, 'nas100': 9,
  'oil': 6, 'crude': 6, 'crash': 9, 'surge': 6, 'plunge': 7, 'rally': 6,
  'dollar': 6, 'treasury': 6, 'yield': 6, 'earnings': 5,
  // geopolitics that move markets
  'war': 7, 'sanctions': 6, 'tariff': 7, 'trump': 5, 'china': 5, 'iran': 6,
  'opec': 7, 'central bank': 7, 'ecb': 7, 'boe': 6,
};

const WORLD_KEYWORDS = {
  'breaking': 6, 'attack': 5, 'killed': 4, 'dead': 4, 'election': 5,
  'crisis': 5, 'emergency': 5, 'strike': 4, 'protest': 3, 'disaster': 5,
};

// ── seen-cache ────────────────────────────────────────────────────────────────
let seen = new Set();

function loadSeen() {
  try {
    fs.mkdirSync(path.dirname(SEEN_FILE), { recursive: true });
    if (fs.existsSync(SEEN_FILE)) {
      seen = new Set(JSON.parse(fs.readFileSync(SEEN_FILE, 'utf8')));
      console.log(`[Scorer] Loaded ${seen.size} seen`);
    }
  } catch (e) { console.warn('[Scorer] load seen failed:', e.message); }
}

function hash(url) {
  return crypto.createHash('sha1').update(url).digest('hex').slice(0, 16);
}

function markSeen(url) {
  seen.add(hash(url));
  try {
    let arr = [...seen];
    if (arr.length > 3000) arr = arr.slice(arr.length - 3000);
    fs.writeFileSync(SEEN_FILE, JSON.stringify(arr));
  } catch (e) { console.warn('[Scorer] save seen failed:', e.message); }
}

function isSeen(url) { return seen.has(hash(url)); }

// ── scoring ───────────────────────────────────────────────────────────────────
function scoreStory(story) {
  const text = (story.title + ' ' + (story.summary || '')).toLowerCase();
  let score = 0;
  let isMarket = false;

  for (const [kw, w] of Object.entries(MARKET_KEYWORDS)) {
    if (text.includes(kw)) { score += w; isMarket = true; }
  }
  for (const [kw, w] of Object.entries(WORLD_KEYWORDS)) {
    if (text.includes(kw)) score += w;
  }

  // Category bonus: markets/trading/crypto get a head start (markets-first)
  if (['MARKETS', 'TRADING', 'CRYPTO'].includes(story.category)) {
    score += 4;
    isMarket = true;
  }

  // Freshness bonus — newer = better (up to +5)
  try {
    const ageMin = (Date.now() - new Date(story.publishedAt).getTime()) / 60000;
    if (ageMin < 15)      score += 5;
    else if (ageMin < 30) score += 3;
    else if (ageMin < 60) score += 1;
  } catch {}

  return { score, isMarket };
}

// ── main: pick the single best NEW story ──────────────────────────────────────
function pickTopStory(stories, maxAgeMinutes) {
  const candidates = [];

  for (const s of stories) {
    if (!s.title || !s.url) continue;
    if (isSeen(s.url)) continue;

    // Must be published AFTER bot start (no past news)
    let pub;
    try { pub = new Date(s.publishedAt); } catch { continue; }
    if (pub < BOT_START) continue;

    // Must be within max age window
    const ageMin = (Date.now() - pub.getTime()) / 60000;
    if (ageMin > maxAgeMinutes) continue;

    const { score, isMarket } = scoreStory(s);
    candidates.push({ ...s, score, isMarket });
  }

  if (candidates.length === 0) {
    console.log('[Scorer] No qualifying new stories this cycle');
    return null;
  }

  // Sort: markets-first, then by score
  candidates.sort((a, b) => {
    if (a.isMarket !== b.isMarket) return a.isMarket ? -1 : 1;
    return b.score - a.score;
  });

  const top = candidates[0];
  console.log(`[Scorer] Picked: "${top.title.slice(0, 60)}" (score ${top.score}, market ${top.isMarket})`);
  return top;
}

module.exports = { loadSeen, markSeen, pickTopStory };
