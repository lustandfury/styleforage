/**
 * Shared types and helpers for AI sourcing ("foraging").
 *
 * Flow: Roz writes an event brief → Claude turns it into shopping searches →
 * SerpApi (Google Shopping, Canada) returns products → Claude picks and explains
 * the best ones → candidates wait in Roz's review queue until she approves or dismisses them.
 */
import { generateId } from './auth';

export type ShoppingCategory = 'tops' | 'bottoms' | 'accessories' | 'footwear' | 'outerwear' | 'uncategorized';
const CATEGORIES: ShoppingCategory[] = ['tops', 'bottoms', 'accessories', 'footwear', 'outerwear', 'uncategorized'];

export interface ClientProfile {
  sizes?: string;
  budget?: string;
  avoid?: string;
  owned?: string;
  notes?: string;
}

export interface ForageBrief {
  occasion: string;
  date?: string;
  dressCode?: string;
  notes?: string;
}

export type CandidateStatus = 'pending' | 'approved' | 'dismissed';

export interface Candidate {
  id: string;
  runId: string;
  title: string;
  source?: string;
  price?: string;
  extractedPrice?: number;
  link: string;
  image?: string;
  category: ShoppingCategory;
  reason: string;
  query: string;
  status: CandidateStatus;
  createdAt: string;
}

export interface ForageRun {
  id: string;
  status: 'running' | 'done' | 'error';
  brief: ForageBrief;
  queries?: string[];
  outfits?: string[];
  error?: string;
  startedAt: string;
  finishedAt?: string;
  /** Rough timings, for the pilot's time tracking */
  stats?: { searched: number; found: number; picked: number; seconds: number };
}

export const forageKeys = {
  profile: (slug: string) => `forage/profile/${slug}`,
  run: (slug: string) => `forage/run/${slug}`,
  candidates: (slug: string) => `forage/candidates/${slug}`,
  brands: 'forage/brands',
};

/** One product as returned by SerpApi's Google Shopping engine (fields we use). */
interface ShoppingResult {
  title?: string;
  product_link?: string;
  link?: string;
  source?: string;
  price?: string;
  extracted_price?: number;
  thumbnail?: string;
}

interface PoolItem {
  ref: string;
  title: string;
  source?: string;
  price?: string;
  extractedPrice?: number;
  link: string;
  image?: string;
  query: string;
}

const MODEL = () => process.env.ANTHROPIC_MODEL || 'claude-sonnet-5-5';

/** Call Claude and return its text reply. */
export async function askClaude(system: string, user: string, maxTokens = 2000): Promise<string> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) throw new Error('ANTHROPIC_API_KEY is not set');

  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      model: MODEL(),
      max_tokens: maxTokens,
      system,
      messages: [{ role: 'user', content: user }],
    }),
  });
  if (!res.ok) {
    throw new Error(`Claude request failed (${res.status}): ${(await res.text()).slice(0, 300)}`);
  }
  const data = (await res.json()) as { content?: { type: string; text?: string }[] };
  return (data.content || []).filter(b => b.type === 'text').map(b => b.text || '').join('');
}

/** Pull the first JSON object out of a model reply. */
export function parseJsonObject<T>(text: string): T {
  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');
  if (start === -1 || end <= start) throw new Error('No JSON found in model reply');
  return JSON.parse(text.slice(start, end + 1)) as T;
}

/** Search Google Shopping in Canada through SerpApi. */
export async function searchShopping(query: string): Promise<ShoppingResult[]> {
  const apiKey = process.env.SERPAPI_API_KEY;
  if (!apiKey) throw new Error('SERPAPI_API_KEY is not set');

  const params = new URLSearchParams({
    engine: 'google_shopping',
    q: query,
    google_domain: 'google.ca',
    gl: 'ca',
    hl: 'en',
    location: 'Toronto, Ontario, Canada',
    api_key: apiKey,
  });
  const res = await fetch(`https://serpapi.com/search.json?${params}`);
  if (!res.ok) {
    throw new Error(`Shopping search failed (${res.status})`);
  }
  const data = (await res.json()) as { shopping_results?: ShoppingResult[]; error?: string };
  if (data.error) throw new Error(`Shopping search error: ${data.error}`);
  return data.shopping_results || [];
}

function describeProfile(profile: ClientProfile): string {
  return [
    profile.sizes && `Sizes: ${profile.sizes}`,
    profile.budget && `Budget per piece: ${profile.budget}`,
    profile.avoid && `Avoid: ${profile.avoid}`,
    profile.owned && `Already owns (relevant pieces): ${profile.owned}`,
    profile.notes && `Other notes: ${profile.notes}`,
  ].filter(Boolean).join('\n') || 'No profile details yet.';
}

function describeBrief(brief: ForageBrief): string {
  return [
    `Occasion: ${brief.occasion}`,
    brief.date && `Date: ${brief.date}`,
    brief.dressCode && `Dress code: ${brief.dressCode}`,
    brief.notes && `Notes: ${brief.notes}`,
  ].filter(Boolean).join('\n');
}

const STYLIST_CONTEXT =
  'You assist Roz, a Toronto personal stylist (Style Forage). Her clients are busy professionals preparing for events where they need to look credible. ' +
  'You never contact clients; Roz reviews everything you suggest. Prefer pieces that work with what the client already owns.';

/** Step 1: turn the brief into a handful of focused shopping searches. */
export async function planQueries(brief: ForageBrief, profile: ClientProfile, brands: string): Promise<string[]> {
  const reply = await askClaude(
    STYLIST_CONTEXT,
    `Plan Google Shopping searches (Canada) to fill the gaps for this event.

CLIENT
${describeProfile(profile)}

EVENT
${describeBrief(brief)}

ROZ'S PREFERRED BRANDS AND RETAILERS (most preferred first)
${brands || 'None listed.'}

Return 4 to 6 short, specific searches (e.g. "navy wool blazer women Theory"). Mix specific brands from Roz's list with a few generic searches. Only search for pieces the client is likely missing.
Reply with JSON only: {"queries": ["...", "..."]}`,
    600
  );
  const { queries } = parseJsonObject<{ queries: string[] }>(reply);
  return (queries || []).filter(q => typeof q === 'string' && q.trim()).slice(0, 6);
}

/** Step 2: run the searches and build a de-duplicated pool of products. */
export async function gatherPool(queries: string[]): Promise<PoolItem[]> {
  const results = await Promise.allSettled(queries.map(q => searchShopping(q)));
  const pool: PoolItem[] = [];
  const seen = new Set<string>();

  results.forEach((result, i) => {
    if (result.status !== 'fulfilled') return;
    for (const item of result.value.slice(0, 12)) {
      const link = item.product_link || item.link;
      if (!item.title || !link) continue;
      const key = `${item.title.toLowerCase()}|${(item.source || '').toLowerCase()}`;
      if (seen.has(key)) continue;
      seen.add(key);
      pool.push({
        ref: `p${pool.length + 1}`,
        title: item.title,
        source: item.source,
        price: item.price,
        extractedPrice: item.extracted_price,
        link,
        image: item.thumbnail,
        query: queries[i],
      });
    }
  });

  if (pool.length === 0) {
    const firstError = results.find(r => r.status === 'rejected') as PromiseRejectedResult | undefined;
    if (firstError) throw firstError.reason;
  }
  return pool;
}

/** Step 3: have Claude choose the best products and explain each in one line. */
export async function curate(
  pool: PoolItem[],
  brief: ForageBrief,
  profile: ClientProfile,
  brands: string,
  runId: string
): Promise<{ candidates: Candidate[]; outfits: string[] }> {
  const list = pool
    .map(p => `${p.ref} | ${p.title} | ${p.source || 'unknown store'} | ${p.price || 'no price'}`)
    .join('\n');

  const reply = await askClaude(
    STYLIST_CONTEXT,
    `Choose the best pieces for this client and event from the products below.

CLIENT
${describeProfile(profile)}

EVENT
${describeBrief(brief)}

ROZ'S PREFERRED BRANDS AND RETAILERS (most preferred first)
${brands || 'None listed.'}

PRODUCTS (ref | title | store | price)
${list}

Pick 10 to 15 products. Prefer Roz's brands and the client's budget. Skip anything off-brief, poor quality-looking, or a duplicate.
For each pick, write one line (under 20 words) on why it works, naming what it pairs with from the client's wardrobe when you can.
Assign a category: tops, bottoms, accessories, footwear, outerwear, or uncategorized.
Also suggest 2 complete outfits as short sentences, using refs and owned pieces.
Reply with JSON only:
{"picks": [{"ref": "p1", "reason": "...", "category": "tops"}], "outfits": ["...", "..."]}`,
    2500
  );

  const parsed = parseJsonObject<{ picks: { ref: string; reason: string; category: string }[]; outfits?: string[] }>(reply);
  const byRef = new Map(pool.map(p => [p.ref, p]));
  const now = new Date().toISOString();

  const candidates: Candidate[] = [];
  for (const pick of parsed.picks || []) {
    const item = byRef.get(pick.ref);
    if (!item) continue;
    byRef.delete(pick.ref); // ignore repeated refs
    candidates.push({
      id: generateId(),
      runId,
      title: item.title,
      source: item.source,
      price: item.price,
      extractedPrice: item.extractedPrice,
      link: item.link,
      image: item.image,
      category: CATEGORIES.includes(pick.category as ShoppingCategory) ? (pick.category as ShoppingCategory) : 'uncategorized',
      reason: (pick.reason || '').trim().slice(0, 300),
      query: item.query,
      status: 'pending',
      createdAt: now,
    });
  }

  // Replace refs like "p3" in outfit text with product titles, so Roz can read them
  const allByRef = new Map(pool.map(p => [p.ref, p.title]));
  const outfits = (parsed.outfits || [])
    .filter(o => typeof o === 'string')
    .slice(0, 3)
    .map(o => o.replace(/\bp\d+\b/g, ref => allByRef.get(ref) || ref));

  return { candidates, outfits };
}
