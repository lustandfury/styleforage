import type { Handler, HandlerEvent } from '@netlify/functions';
import { getStorage } from './lib/storage';
import { clientKeys, deleteKeys } from './lib/clientData';
import { generateId, generateAccessToken, requireAdmin } from './lib/auth';
import { asV2 } from './lib/v2';

export type Season = 'spring' | 'summer' | 'fall' | 'winter';

export interface Lookbook {
  id: string;
  slug: string;
  clientName: string;
  title?: string;
  description?: string;
  passcode: string;
  /** Unguessable token for the client's private link (/p/:token) */
  accessToken?: string;
  /** Optional ISO date after which the private link stops working */
  accessTokenExpiresAt?: string;
  season?: Season;
  createdAt: string;
}

/**
 * Generate a random 4-digit passcode (0000–9999)
 */
function generatePasscode(): string {
  return Math.floor(Math.random() * 10000).toString().padStart(4, '0');
}

/**
 * Convert client name to URL-safe slug
 */
function slugify(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '') // Remove special chars
    .replace(/\s+/g, '-') // Replace spaces with hyphens
    .replace(/-+/g, '-') // Replace multiple hyphens with single
    .substring(0, 50); // Limit length
}

/**
 * CMS Lookbooks - Manage client lookbooks
 * GET /api/cms-lookbooks - List all lookbooks (admin only)
 * POST /api/cms-lookbooks - Create new lookbook (admin only)
 * DELETE /api/cms-lookbooks?slug=xxx - Delete a lookbook (admin only)
 */
const handler: Handler = async (event: HandlerEvent) => {
  // Validate admin passcode for all operations (wrong guesses are rate limited)
  const denied = await requireAdmin(event);
  if (denied) return denied;

  const store = getStorage('cms-editorial', event);

  try {
    // GET - List all lookbooks
    if (event.httpMethod === 'GET') {
      const lookbooksData = await store.get('lookbooks', { type: 'json' });
      const lookbooks: Lookbook[] = lookbooksData || [];

      // Give older lookbooks a private link the first time Roz opens the admin
      let backfilled = false;
      for (const lookbook of lookbooks) {
        if (!lookbook.accessToken) {
          lookbook.accessToken = generateAccessToken();
          backfilled = true;
        }
      }
      if (backfilled) {
        await store.setJSON('lookbooks', lookbooks);
      }
      
      // Sort by creation date (newest first)
      lookbooks.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

      return {
        statusCode: 200,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(lookbooks),
      };
    }

    // POST - Create new lookbook
    if (event.httpMethod === 'POST') {
      const body = JSON.parse(event.body || '{}');
      const { clientName, title, description, season } = body;

      if (!clientName || typeof clientName !== 'string' || clientName.trim().length === 0) {
        return {
          statusCode: 400,
          body: JSON.stringify({ error: 'Client name is required' }),
        };
      }

      // Validate season
      const validSeasons: Season[] = ['spring', 'summer', 'fall', 'winter'];
      const lookbookSeason: Season | undefined = validSeasons.includes(season) ? season : undefined;

      // Generate slug from client name
      let slug = slugify(clientName);
      
      // Get existing lookbooks
      const lookbooksData = await store.get('lookbooks', { type: 'json' });
      const lookbooks: Lookbook[] = lookbooksData || [];

      // Ensure slug is unique
      const existingSlugs = new Set(lookbooks.map(l => l.slug));
      let uniqueSlug = slug;
      let counter = 1;
      while (existingSlugs.has(uniqueSlug)) {
        uniqueSlug = `${slug}-${counter}`;
        counter++;
      }
      slug = uniqueSlug;

      // Create new lookbook
      const newLookbook: Lookbook = {
        id: generateId(),
        slug,
        clientName: clientName.trim(),
        title: title?.trim() || undefined,
        description: description?.trim() || undefined,
        passcode: generatePasscode(),
        accessToken: generateAccessToken(),
        season: lookbookSeason,
        createdAt: new Date().toISOString(),
      };

      // Add to lookbooks list
      lookbooks.push(newLookbook);
      await store.setJSON('lookbooks', lookbooks);

      // Initialize empty entries for this lookbook
      await store.setJSON(`entries/${slug}`, []);

      return {
        statusCode: 200,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newLookbook),
      };
    }

    // PATCH - Update a lookbook
    if (event.httpMethod === 'PATCH') {
      const body = JSON.parse(event.body || '{}');
      const { slug, title, description, season, passcode: passcodeBody, regenerateLink, linkExpiresAt } = body;

      // Optional link expiry: ISO date string, or null to remove
      if (linkExpiresAt !== undefined && linkExpiresAt !== null && isNaN(new Date(linkExpiresAt).getTime())) {
        return {
          statusCode: 400,
          body: JSON.stringify({ error: 'Link expiry must be a valid date' }),
        };
      }

      if (!slug) {
        return {
          statusCode: 400,
          body: JSON.stringify({ error: 'Lookbook slug is required' }),
        };
      }

      // Optional passcode: must be exactly 4 digits
      if (passcodeBody !== undefined) {
        const trimmed = typeof passcodeBody === 'string' ? passcodeBody.trim() : '';
        if (!/^\d{4}$/.test(trimmed)) {
          return {
            statusCode: 400,
            body: JSON.stringify({ error: 'Passcode must be exactly 4 digits' }),
          };
        }
      }

      // Get lookbooks
      const lookbooksData = await store.get('lookbooks', { type: 'json' });
      const lookbooks: Lookbook[] = lookbooksData || [];

      // Find the lookbook
      const lookbookIndex = lookbooks.findIndex(l => l.slug === slug);
      if (lookbookIndex === -1) {
        return {
          statusCode: 404,
          body: JSON.stringify({ error: 'Lookbook not found' }),
        };
      }

      // Update fields
      if (title !== undefined) {
        lookbooks[lookbookIndex].title = title?.trim() || undefined;
      }
      if (description !== undefined) {
        lookbooks[lookbookIndex].description = description?.trim() || undefined;
      }
      if (season !== undefined) {
        const validSeasons: Season[] = ['spring', 'summer', 'fall', 'winter'];
        lookbooks[lookbookIndex].season = validSeasons.includes(season) ? season : undefined;
      }
      if (passcodeBody !== undefined) {
        lookbooks[lookbookIndex].passcode = (typeof passcodeBody === 'string' ? passcodeBody.trim() : '').padStart(4, '0');
      }

      // Replacing the link revokes the old one immediately
      if (regenerateLink === true) {
        lookbooks[lookbookIndex].accessToken = generateAccessToken();
      }
      if (linkExpiresAt !== undefined) {
        lookbooks[lookbookIndex].accessTokenExpiresAt = linkExpiresAt
          ? new Date(linkExpiresAt).toISOString()
          : undefined;
      }

      await store.setJSON('lookbooks', lookbooks);

      return {
        statusCode: 200,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(lookbooks[lookbookIndex]),
      };
    }

    // DELETE - Delete a lookbook
    if (event.httpMethod === 'DELETE') {
      const slug = event.queryStringParameters?.slug;

      if (!slug) {
        return {
          statusCode: 400,
          body: JSON.stringify({ error: 'Lookbook slug is required' }),
        };
      }

      // Get lookbooks
      const lookbooksData = await store.get('lookbooks', { type: 'json' });
      const lookbooks: Lookbook[] = lookbooksData || [];

      // Find the lookbook
      const lookbookIndex = lookbooks.findIndex(l => l.slug === slug);
      if (lookbookIndex === -1) {
        return {
          statusCode: 404,
          body: JSON.stringify({ error: 'Lookbook not found' }),
        };
      }

      // The photos first, from the newest list (a photo added a moment ago could be missing from a stale one)
      const entriesData = await store.get(`entries/${slug}`, { type: 'json', consistency: 'strong' });
      const entries: { imageKey: string; imageKeys?: string[] }[] = entriesData || [];

      const photos = entries.flatMap((entry) => (entry.imageKeys && entry.imageKeys.length > 0) ? entry.imageKeys : [entry.imageKey]);
      const failed = await deleteKeys(store, [...photos, ...clientKeys(slug)]);
      if (failed) {
        // Keep the lookbook and its list of photos, so deleting again picks up what's left
        return {
          statusCode: 500,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ error: `${failed} of this client’s files couldn’t be deleted, so the lookbook is still here. Please delete it again.` }),
        };
      }

      // Delete entries index
      await store.delete(`entries/${slug}`);

      // Remove from lookbooks list
      lookbooks.splice(lookbookIndex, 1);
      await store.setJSON('lookbooks', lookbooks);

      return {
        statusCode: 200,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ success: true, slug }),
      };
    }

    return {
      statusCode: 405,
      body: JSON.stringify({ error: 'Method not allowed' }),
    };
  } catch (error) {
    console.error('Lookbooks error:', error);
    return {
      statusCode: 500,
      body: JSON.stringify({ error: 'Failed to process request' }),
    };
  }
};

// Functions v2, so guess counters can use strong-consistency reads (see lib/v2.ts)
export default asV2(handler);
