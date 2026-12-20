// Same-origin proxy to PostHog EU, so the page needs no third-party connection and ad blockers drop fewer events.
const ASSET_HOST = 'eu-assets.i.posthog.com'
const API_HOST = 'eu.i.posthog.com'

// Cloudflare uses XX for an unknown country and T1 for Tor.
const COUNTRY_CODE = /^(?!XX$|T1$)[A-Z]{2}$/

export function country(request) {
  const code = request.cf?.country ?? ''

  return Response.json({ country: COUNTRY_CODE.test(code) ? code : null }, { headers: { 'cache-control': 'no-store' } })
}

export function analytics(request) {
  const url = new URL(request.url)
  const path = url.pathname.slice('/e'.length)
  const host = path.startsWith('/static/') || path.startsWith('/array/') ? ASSET_HOST : API_HOST
  const headers = new Headers(request.headers)

  headers.delete('cookie')
  // PostHog's cookieless hash needs the visitor's address, and it drops the address before storing the event.
  headers.set('x-forwarded-for', request.headers.get('cf-connecting-ip') ?? '')

  return fetch(`https://${host}${path}${url.search}`, {
    method: request.method,
    headers,
    body: request.method === 'GET' || request.method === 'HEAD' ? null : request.body,
    redirect: 'manual',
  })
}
