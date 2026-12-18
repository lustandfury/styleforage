import type { Handler, HandlerEvent } from '@netlify/functions';
import { getStorage } from './lib/storage';
import { checkAdminOrViewer } from './lib/auth';
import { asV2 } from './lib/v2';

/**
 * CMS Image - Serve an image blob
 * GET /api/cms-image?key=images/xxx&slug=yyy
 * Headers: X-Admin-Passcode or X-View-Passcode
 * 
 * Admin can access any image. View passcode is validated against the lookbook's passcode.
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
    const key = event.queryStringParameters?.key;
    const slug = event.queryStringParameters?.slug;

    if (!key) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: 'Image key is required' }),
      };
    }

    // Security: only allow images/ prefix and no path traversal
    if (!key.startsWith('images/') || key.includes('..')) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: 'Invalid image key' }),
      };
    }

    const store = getStorage('cms-editorial', event);

    // Admin passcode, or this lookbook's code or private-link token (wrong guesses are rate limited)
    const { denied } = await checkAdminOrViewer(event, slug || '');
    if (denied) return denied;

    // Get image with metadata
    const result = await store.getWithMetadata(key, { type: 'arrayBuffer' });

    if (!result || !result.data) {
      return {
        statusCode: 404,
        body: JSON.stringify({ error: 'Image not found' }),
      };
    }

    const contentType = (result.metadata as { contentType?: string })?.contentType || 'image/jpeg';
    
    // Convert ArrayBuffer to base64
    const buffer = Buffer.from(result.data as ArrayBuffer);

    return {
      statusCode: 200,
      headers: {
        'Content-Type': contentType,
        // private: the response depends on the passcode header, so shared caches must not keep it
        'Cache-Control': 'private, max-age=31536000, immutable',
      },
      body: buffer.toString('base64'),
      isBase64Encoded: true,
    };
  } catch (error) {
    console.error('Image fetch error:', error);
    return {
      statusCode: 500,
      body: JSON.stringify({ error: 'Failed to fetch image' }),
    };
  }
};

// Functions v2, so guess counters can use strong-consistency reads (see lib/v2.ts)
export default asV2(handler);
