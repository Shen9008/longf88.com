/**
 * Cloudflare Pages edge:
 * - Block indexing on *.pages.dev preview hosts
 * - Convert SPA homepage fallback on unknown paths → real 404
 */
export async function onRequest(context) {
  const url = new URL(context.request.url);
  const host = url.hostname.toLowerCase();

  if (host.endsWith('.pages.dev') || host.endsWith('.cloudflareaccess.com')) {
    const preview = await context.next();
    const headers = new Headers(preview.headers);
    headers.set('X-Robots-Tag', 'noindex, nofollow');
    return new Response(preview.body, { status: preview.status, headers });
  }

  const response = await context.next();
  const method = context.request.method;
  if (method !== 'GET' && method !== 'HEAD') {
    return response;
  }

  const pathname = url.pathname;
  if (pathname === '/' || pathname === '/index.html') {
    return response;
  }

  const contentType = response.headers.get('content-type') || '';
  if (response.status !== 200 || !contentType.includes('text/html')) {
    return response;
  }

  const clone = response.clone();
  const snippet = method === 'HEAD' ? '' : (await clone.text()).slice(0, 12000);
  const isSpaHomeFallback =
    snippet.includes('data-page="index"') ||
    (snippet.includes('<title>LongFu88 Review 2026') &&
      !snippet.includes('data-page="blog"') &&
      !snippet.includes('data-page="about"'));

  if (!isSpaHomeFallback) {
    return response;
  }

  const nfRequest = new Request(new URL('/404.html', url.origin), context.request);
  const nfResponse = await context.env.ASSETS.fetch(nfRequest);
  const headers = new Headers(nfResponse.headers);
  headers.set('cache-control', 'no-store');
  if (method === 'HEAD') {
    return new Response(null, { status: 404, headers });
  }
  return new Response(nfResponse.body, { status: 404, headers });
}