// ─────────────────────────────────────────────────────────────────────────────
// rewriter.js  –  Sends the top story to Claude, gets back a THWISE-style
//                 sharp, trader-focused mini-breakdown (headline + 3-4 bullets)
// ─────────────────────────────────────────────────────────────────────────────

const axios = require('axios');

let apiKey;
function init(key) { apiKey = key; }

const SYSTEM_PROMPT = `You are the editorial voice of THWISE, a sharp trading-focused news channel.
You rewrite a raw news story into an original, punchy breakdown. Rules:
- NEVER copy the original wording. Rewrite completely in your own words.
- Voice: sharp, confident, trader-focused. No fluff, no hedging.
- Output MUST be valid JSON only, no markdown, no preamble.
- JSON shape: {"headline": "...", "bullets": ["...", "...", "..."], "takeaway": "..."}
- headline: punchy, max 10 words, no clickbait, no emojis in the headline text itself.
- bullets: 3 to 4 short bullets, each one fact or angle, max ~15 words each. Focus on what matters to traders/markets.
- takeaway: one sharp line on why it matters for markets or what to watch. Max 20 words.
- Do not invent facts. Only use what's in the provided story. If unsure, keep it general.
- No financial advice, no "buy/sell" calls. Inform, don't advise.`;

async function rewriteStory(story) {
  const userContent = `Rewrite this story into the THWISE JSON format.

Title: ${story.title}
Summary: ${story.summary || '(no summary available)'}
Source: ${story.source}
Category: ${story.category}`;

  try {
    const { data } = await axios.post(
      'https://api.anthropic.com/v1/messages',
      {
        model: 'claude-sonnet-4-6',
        max_tokens: 500,
        system: SYSTEM_PROMPT,
        messages: [{ role: 'user', content: userContent }],
      },
      {
        headers: {
          'Content-Type':      'application/json',
          'x-api-key':         apiKey,
          'anthropic-version': '2023-06-01',
        },
        timeout: 30000,
      }
    );

    const text = (data.content || [])
      .map(c => (c.type === 'text' ? c.text : ''))
      .join('')
      .trim();

    // Strip any accidental code fences
    const clean = text.replace(/```json|```/g, '').trim();
    const parsed = JSON.parse(clean);

    // Validate shape
    if (!parsed.headline || !Array.isArray(parsed.bullets)) {
      throw new Error('Bad JSON shape from model');
    }
    return parsed;

  } catch (err) {
    console.warn(`[Rewriter] Failed: ${err.message} — falling back to raw`);
    // Fallback: simple breakdown from the raw title if the API fails
    return {
      headline: story.title.slice(0, 80),
      bullets:  [story.summary ? story.summary.slice(0, 120) : 'See source for details.'],
      takeaway: '',
      _fallback: true,
    };
  }
}

module.exports = { init, rewriteStory };
