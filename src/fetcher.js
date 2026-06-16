// ─────────────────────────────────────────────────────────────────────────────
// fetcher.js  –  Pulls stories from RSS feeds
// ─────────────────────────────────────────────────────────────────────────────

const Parser = require('rss-parser');
const { RSS_FEEDS } = require('./sources');

const parser = new Parser({ timeout: 10000 });

function normalise(raw, source, category) {
  return {
    title:       (raw.title || '').trim(),
    summary:     (raw.contentSnippet || raw.content || '').trim().slice(0, 500),
    url:         raw.link || raw.url || '',
    source,
    category,
    publishedAt: raw.isoDate || raw.pubDate || new Date().toISOString(),
  };
}

async function fetchRSS(feed) {
  try {
    const result = await parser.parseURL(feed.url);
    return (result.items || []).slice(0, 10).map(item =>
      normalise(item, feed.name, feed.category)
    );
  } catch (err) {
    console.warn(`[RSS] ${feed.name}: ${err.message}`);
    return [];
  }
}

async function fetchAll() {
  const all = (await Promise.all(RSS_FEEDS.map(fetchRSS))).flat();
  console.log(`[Fetcher] ${all.length} raw stories`);
  return all;
}

module.exports = { fetchAll };
