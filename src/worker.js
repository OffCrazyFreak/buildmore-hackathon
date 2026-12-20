import { admin } from './admin.js'
import { analytics, country } from './analytics.js'
import { apply, teams } from './apply.js'

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url)
    const method = request.method

    if (pathname === '/api/prijava' && method === 'POST') return apply(request, env)
    if (pathname === '/api/timovi' && method === 'GET') return teams(request, env)
    if ((pathname === '/admin' || pathname === '/admin/prijave.csv' || /^\/admin\/zivotopis\/\d{1,9}$/.test(pathname)) && method === 'GET') return admin(request, env)
    if (pathname === '/e/country' && method === 'GET') return country(request)
    if (pathname.startsWith('/e/')) return analytics(request)
    if (pathname.startsWith('/api/') || pathname.startsWith('/admin')) return new Response('Not found', { status: 404 })

    return env.ASSETS.fetch(request)
  },
}
