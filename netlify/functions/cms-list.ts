import type { Handler, HandlerEvent } from '@netlify/functions';
import { getStorage } from './lib/storage';
import { checkAdminOrViewer } from './lib/auth';
import { asV2 } from './lib/v2';

type Season = 'spring' | 'summer' | 'fall' | 'winter';

export interface EditorialEntry {
  id: string;
  imageKey: string;
  /** All image blob keys for this entry (use when present; else [imageKey]) */
  imageKeys?: string[];
  /** Optional display title (serif, prominent) */
  title?: string;
  caption: string;
  order: number;
  createdAt: string;
  season?: Season;
}

/**
 * CMS List - Returns editorial entries for a specific lookbook
 * GET /api/cms-list?slug=xxx
 * Headers: X-Admin-Passcode or X-View-Passcode
 */
const handler: Handler = async (event: HandlerEvent) => {
  // Only allow GET requests
  if (event.httpMethod !== 'GET') {
    return {
      statusCode: 405,
      body: JSON.stringify({ error: 'Method not allowed' }),
    };
  }

  try {
    const slug = event.queryStringParameters?.slug;

    if (!slug) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: 'Lookbook slug is required' }),
      };
    }

    const store = getStorage('cms-editorial', event);

    // Admin passcode, or this lookbook's code or private-link token (wrong guesses are rate limited)
    const { denied } = await checkAdminOrViewer(event, slug);
    if (denied) return denied;

    // Read the entries for this lookbook
    const entriesData = await store.get(`entries/${slug}`, { type: 'json' });
    const rawEntries: EditorialEntry[] = entriesData || [];

    // Normalize imageKeys and title for client (always send array and title string)
    const entries = rawEntries.map((e) => ({
      ...e,
      imageKeys: (e.imageKeys && e.imageKeys.length > 0) ? e.imageKeys : [e.imageKey],
      title: e.title ?? '',
    }));

    // Sort by order
    entries.sort((a, b) => a.order - b.order);

    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(entries),
    };
  } catch (error) {
    console.error('List error:', error);
    return {
      statusCode: 500,
      body: JSON.stringify({ error: 'Failed to fetch entries' }),
    };
  }
};

// Functions v2, so guess counters can use strong-consistency reads (see lib/v2.ts)
export default asV2(handler);
