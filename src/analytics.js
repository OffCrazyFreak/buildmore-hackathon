// Same-origin proxy to PostHog EU, so the page needs no third-party connection and ad blockers drop fewer events.
const ASSET_HOST = 'eu-assets.i.posthog.com'
const API_HOST = 'eu.i.posthog.com'
const MAX_BODY = 1024 * 1024

// Only what PostHog needs: the Referer and Origin could carry the secret CV link, and cookies are never sent on.
const FORWARDED_HEADERS = ['accept', 'accept-encoding', 'accept-language', 'content-encoding', 'content-type', 'user-agent']

// Cloudflare uses XX for an unknown country and T1 for Tor.
const COUNTRY_CODE = /^(?!XX$|T1$)[A-Z]{2}$/

export function country(request) {
  if (request.method !== 'GET') return new Response(null, { status: 405, headers: { allow: 'GET' } })

  const code = request.cf?.country ?? ''

  return Response.json({ country: COUNTRY_CODE.test(code) ? code : null }, { headers: { 'cache-control': 'no-store' } })
}

export function analytics(request) {
  const url = new URL(request.url)
  const path = url.pathname.slice('/e'.length)
  const asset = path.startsWith('/static/') || path.startsWith('/array/')
  const allowed = asset ? ['GET', 'HEAD'] : ['GET', 'POST']

  if (!allowed.includes(request.method)) return new Response(null, { status: 405, headers: { allow: allowed.join(', ') } })
  if (Number(request.headers.get('content-length') ?? 0) > MAX_BODY) return new Response(null, { status: 413 })

  const headers = new Headers()

  for (const name of FORWARDED_HEADERS) {
    const value = request.headers.get(name)
    if (value) headers.set(name, value)
  }
  // PostHog's cookieless hash needs the visitor's address, and it drops the address before storing the event.
  headers.set('x-forwarded-for', request.headers.get('cf-connecting-ip') ?? '')

  return fetch(`https://${asset ? ASSET_HOST : API_HOST}${path}${url.search}`, {
    method: request.method,
    headers,
    body: request.method === 'POST' ? request.body : null,
  })
}
