// Cloudflare Access signs in the organiser before /admin reaches the Worker; this checks the token it adds, so a request that skips Access gets nothing.
export async function signedIn(request, env) {
  const token = request.headers.get('Cf-Access-Jwt-Assertion')
  if (!token || !env.ACCESS_AUD || !env.ACCESS_TEAM) return false

  try {
    const [header, payload, signature] = token.split('.')
    const { kid, alg } = decode(header)
    if (alg !== 'RS256') return false

    const { keys } = await (await fetch(env.ACCESS_TEAM + '/cdn-cgi/access/certs', { cf: { cacheTtl: 3600 } })).json()
    const jwk = keys.find((key) => key.kid === kid)
    if (!jwk) return false

    const key = await crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify'])
    const valid = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, bytes(signature), new TextEncoder().encode(header + '.' + payload))
    if (!valid) return false

    const claims = decode(payload)
    const now = Date.now() / 1000
    const audiences = [claims.aud].flat()
    return claims.iss === env.ACCESS_TEAM && audiences.includes(env.ACCESS_AUD) && claims.exp > now && (claims.nbf ?? 0) <= now + 60
  } catch {
    return false
  }
}

function bytes(base64url) {
  const base64 = base64url.replace(/-/g, '+').replace(/_/g, '/')
  return Uint8Array.from(atob(base64 + '='.repeat((4 - (base64.length % 4)) % 4)), (char) => char.charCodeAt(0))
}

function decode(part) {
  return JSON.parse(new TextDecoder().decode(bytes(part)))
}
