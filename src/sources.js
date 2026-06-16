// ─────────────────────────────────────────────────────────────────────────────
// sources.js  –  All RSS feeds + API query topics
// ─────────────────────────────────────────────────────────────────────────────

const CATEGORIES = {
  MARKETS:  { label: 'Markets',  emoji: '📈' },
  CRYPTO:   { label: 'Crypto',   emoji: '🪙' },
  WORLD:    { label: 'World',    emoji: '🌍' },
  TRADING:  { label: 'Trading',  emoji: '⚡️' },
};

const RSS_FEEDS = [

  // ── Financial & Markets ──────────────────────────────────────────────────
  { url: 'https://feeds.content.dowjones.io/public/rss/mw_topstories', category: 'MARKETS', name: 'MarketWatch' },
  { url: 'https://feeds.bloomberg.com/markets/news.rss',                category: 'MARKETS', name: 'Bloomberg Markets' },
  { url: 'https://www.investing.com/rss/news.rss',                      category: 'MARKETS', name: 'Investing.com' },
  { url: 'https://feeds.finance.yahoo.com/rss/2.0/headline?s=^GSPC,^DJI,^IXIC&region=US&lang=en-US', category: 'MARKETS', name: 'Yahoo Finance' },
  { url: 'https://finance.yahoo.com/news/rssindex',                     category: 'MARKETS', name: 'Yahoo Finance News' },
  { url: 'https://www.cnbc.com/id/10000664/device/rss/rss.html',        category: 'MARKETS', name: 'CNBC Markets' },
  { url: 'https://www.cnbc.com/id/100003114/device/rss/rss.html',       category: 'MARKETS', name: 'CNBC Finance' },
  { url: 'https://feeds.a.dj.com/rss/RSSMarketsMain.xml',               category: 'MARKETS', name: 'WSJ Markets' },
  { url: 'https://www.ft.com/rss/home',                                 category: 'MARKETS', name: 'Financial Times' },
  { url: 'https://seekingalpha.com/feed.xml',                           category: 'MARKETS', name: 'Seeking Alpha' },

  // ── Crypto & Web3 ────────────────────────────────────────────────────────
  { url: 'https://cointelegraph.com/rss',                               category: 'CRYPTO', name: 'CoinTelegraph' },
  { url: 'https://coindesk.com/arc/outboundfeeds/rss/',                 category: 'CRYPTO', name: 'CoinDesk' },
  { url: 'https://cryptonews.com/news/feed',                            category: 'CRYPTO', name: 'CryptoNews' },
  { url: 'https://decrypt.co/feed',                                     category: 'CRYPTO', name: 'Decrypt' },
  { url: 'https://bitcoinmagazine.com/.rss/full/',                      category: 'CRYPTO', name: 'Bitcoin Magazine' },
  { url: 'https://www.coindesk.com/arc/outboundfeeds/rss/category/markets/', category: 'CRYPTO', name: 'CoinDesk Markets' },
  { url: 'https://cryptopotato.com/feed/',                              category: 'CRYPTO', name: 'CryptoPotato' },
  { url: 'https://thedefiant.io/api/feed',                              category: 'CRYPTO', name: 'The Defiant' },
  { url: 'https://blockworks.co/feed',                                  category: 'CRYPTO', name: 'Blockworks' },
  { url: 'https://www.newsbtc.com/feed/',                               category: 'CRYPTO', name: 'NewsBTC' },

  // ── Breaking World News ──────────────────────────────────────────────────
  { url: 'http://feeds.bbci.co.uk/news/world/rss.xml',                  category: 'WORLD', name: 'BBC World' },
  { url: 'https://feeds.reuters.com/reuters/topNews',                   category: 'WORLD', name: 'Reuters' },
  { url: 'https://rss.nytimes.com/services/xml/rss/nyt/World.xml',      category: 'WORLD', name: 'NYT World' },
  { url: 'https://www.aljazeera.com/xml/rss/all.xml',                   category: 'WORLD', name: 'Al Jazeera' },
  { url: 'https://feeds.skynews.com/feeds/rss/world.xml',               category: 'WORLD', name: 'Sky News World' },
  { url: 'https://www.theguardian.com/world/rss',                       category: 'WORLD', name: 'The Guardian World' },
  { url: 'https://rss.dw.com/rdf/rss-en-world',                         category: 'WORLD', name: 'DW World' },
  { url: 'https://feeds.npr.org/1004/rss.xml',                          category: 'WORLD', name: 'NPR World' },
  { url: 'https://www.euronews.com/rss?format=mrss&level=theme&name=news', category: 'WORLD', name: 'Euronews' },
  { url: 'https://abcnews.go.com/abcnews/internationalheadlines',        category: 'WORLD', name: 'ABC News World' },

  // ── Trading-specific (XAUUSD, US30, oil, forex) ──────────────────────────
  { url: 'https://www.forexlive.com/feed/news',                         category: 'TRADING', name: 'ForexLive' },
  { url: 'https://www.fxstreet.com/rss/news',                           category: 'TRADING', name: 'FXStreet' },
  { url: 'https://www.dailyfx.com/feeds/all',                           category: 'TRADING', name: 'DailyFX' },
  { url: 'https://www.forexfactory.com/ff_calendar_thisweek.xml',       category: 'TRADING', name: 'ForexFactory Calendar' },
  { url: 'https://www.babypips.com/learn/forex.xml',                    category: 'TRADING', name: 'BabyPips' },
  { url: 'https://www.financemagnates.com/feed/',                        category: 'TRADING', name: 'Finance Magnates' },
  { url: 'https://oilprice.com/rss/main',                               category: 'TRADING', name: 'OilPrice.com' },
  { url: 'https://www.kitco.com/rss/kitconews.xml',                     category: 'TRADING', name: 'Kitco (Gold/Silver)' },
  { url: 'https://www.gold.org/goldhub/research/rss',                   category: 'TRADING', name: 'World Gold Council' },

];

const NEWSAPI_QUERIES = [
  { q: 'gold price XAUUSD',              category: 'TRADING',  name: 'NewsAPI: Gold' },
  { q: 'US30 Dow Jones index',           category: 'TRADING',  name: 'NewsAPI: US30' },
  { q: 'oil crude WTI Brent',            category: 'TRADING',  name: 'NewsAPI: Oil' },
  { q: 'Federal Reserve interest rates', category: 'MARKETS',  name: 'NewsAPI: Fed' },
  { q: 'bitcoin ethereum crypto',        category: 'CRYPTO',   name: 'NewsAPI: Crypto' },
];

const GNEWS_QUERIES = [
  { q: 'breaking news world',            category: 'WORLD',    name: 'GNews: World' },
  { q: 'stock market crash rally',       category: 'MARKETS',  name: 'GNews: Markets' },
  { q: 'bitcoin crypto news',            category: 'CRYPTO',   name: 'GNews: Crypto' },
];

const PRIORITY_KEYWORDS = [
  'gold', 'xauusd', 'us30', 'dow', 'fed', 'rate', 'inflation',
  'bitcoin', 'btc', 'ethereum', 'eth', 'crypto',
  'oil', 'crude', 'brent', 'wti',
  'war', 'attack', 'sanctions', 'crash', 'surge', 'record',
  'breaking', 'urgent', 'trump', 'iran', 'china', 'dollar',
  'rally', 'plunge', 'spike', 'collapse', 'ban', 'halt',
];

const BLOCKED_KEYWORDS = [
  'sponsored', 'advertisement', 'promo', 'subscribe to read',
  'sign up to read', 'register to read',
];

module.exports = { CATEGORIES, RSS_FEEDS, NEWSAPI_QUERIES, GNEWS_QUERIES, PRIORITY_KEYWORDS, BLOCKED_KEYWORDS };
