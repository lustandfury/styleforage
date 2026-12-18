import type { Handler, HandlerContext, HandlerEvent, HandlerResponse } from '@netlify/functions';
import type { Context } from '@netlify/functions';

/**
 * Run a v1-style handler as a Netlify Functions v2 function.
 *
 * Functions v2 receive the full Netlify Blobs context, so strong-consistency
 * reads work there (they don't in v1). Guess counters need them: with eventual
 * reads a counter can keep reading a stale value and never reach its limit.
 * This adapter lets a function move to v2 without rewriting its logic.
 */
export function asV2(handler: Handler) {
  return async (req: Request, context?: Context): Promise<Response> => {
    const url = new URL(req.url);
    const headers: Record<string, string> = {};
    req.headers.forEach((value, key) => {
      headers[key.toLowerCase()] = value;
    });
    if (!headers['x-nf-client-connection-ip'] && context?.ip) {
      headers['x-nf-client-connection-ip'] = context.ip;
    }

    const queryStringParameters: Record<string, string> = {};
    url.searchParams.forEach((value, key) => {
      queryStringParameters[key] = value;
    });

    // Text bodies are passed as-is; anything else (e.g. multipart photo uploads)
    // is passed base64-encoded, as Netlify does for v1 functions, so bytes survive.
    const hasBody = req.method !== 'GET' && req.method !== 'HEAD';
    const contentType = headers['content-type'] || '';
    const isText = !contentType || /^text\/|json|x-www-form-urlencoded|xml/i.test(contentType);
    let body: string | null = null;
    if (hasBody) {
      body = isText ? await req.text() : Buffer.from(await req.arrayBuffer()).toString('base64');
    }
    const event = {
      httpMethod: req.method,
      path: url.pathname,
      rawUrl: req.url,
      rawQuery: url.search.replace(/^\?/, ''),
      headers,
      multiValueHeaders: {},
      queryStringParameters,
      multiValueQueryStringParameters: {},
      body,
      isBase64Encoded: hasBody && !isText,
    } as HandlerEvent;

    const result: HandlerResponse = (await handler(event, {} as HandlerContext, () => {})) || { statusCode: 204 };
    const out = result.body ?? '';
    return new Response(
      result.isBase64Encoded ? Buffer.from(out, 'base64') : out || null,
      {
        status: result.statusCode,
        headers: Object.fromEntries(Object.entries(result.headers ?? {}).map(([k, v]) => [k, String(v)])),
      }
    );
  };
}
