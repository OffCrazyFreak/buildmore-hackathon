import { query } from './turso.js'

const COLUMNS = [
  ['created_at', 'Vrijeme (UTC)'],
  ['name', 'Ime i prezime'],
  ['email', 'E-adresa'],
  ['institution', 'Fakultet'],
  ['level', 'Razina'],
  ['team', 'Tim'],
  ['on_site', 'Na FER-u'],
  ['motivation', 'Motivacija'],
  ['accepted_documents', 'Prihvaćeni dokumenti'],
]
const NO_STORE = { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' }

export async function admin(request, env) {
  if (!(await authorized(request, env))) {
    return new Response('Prijavi se.', { status: 401, headers: { ...NO_STORE, 'WWW-Authenticate': 'Basic realm="BuildMore prijave", charset="UTF-8"' } })
  }
  const [rows] = await query(env, [['SELECT * FROM applications ORDER BY id DESC', []]])
  const csv = new URL(request.url).pathname === '/admin/prijave.csv'
  return csv ? toCsv(rows) : toPage(rows)
}

async function authorized(request, env) {
  const header = request.headers.get('Authorization') || ''
  if (!env.ADMIN_PASSWORD || !header.startsWith('Basic ')) return false
  const password = atob(header.slice(6)).split(':').slice(1).join(':')
  // Comparing digests keeps the check constant-time whatever the input length.
  const [given, expected] = await Promise.all([password, env.ADMIN_PASSWORD].map(digest))
  return crypto.subtle.timingSafeEqual(given, expected)
}

async function digest(text) {
  return crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
}

function toCsv(rows) {
  const cell = (value) => '"' + String(value ?? '').replaceAll('"', '""') + '"'
  const lines = [COLUMNS.map(([, label]) => label), ...rows.map((row) => COLUMNS.map(([key]) => row[key]))]
  // The byte order mark makes Excel read the file as UTF-8, so č and ć survive.
  const body = '\uFEFF' + lines.map((line) => line.map(cell).join(',')).join('\r\n')
  return new Response(body, {
    headers: { ...NO_STORE, 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="buildmore-prijave.csv"' },
  })
}

function toPage(rows) {
  const escape = (value) => String(value ?? '').replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`)
  const teams = new Set(rows.map((row) => row.team).filter(Boolean)).size
  const page = `<!DOCTYPE html><html lang="hr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Prijave | BuildMore</title>
<style>body{font:14px/1.4 system-ui,sans-serif;margin:24px;background:#0b0f0c;color:#e6ece5}a{color:#9fe08a}table{border-collapse:collapse;width:100%}th,td{border-bottom:1px solid #2a332b;padding:6px 8px;text-align:left;vertical-align:top}th{position:sticky;top:0;background:#0b0f0c}td:nth-child(8){max-width:40ch}</style>
<h1>Prijave</h1><p>${rows.length} prijava, ${teams} timova. <a href="/admin/prijave.csv">Preuzmi CSV</a></p>
<table><thead><tr>${COLUMNS.map(([, label]) => `<th>${label}</th>`).join('')}</tr></thead><tbody>
${rows.map((row) => `<tr>${COLUMNS.map(([key]) => `<td>${escape(row[key])}</td>`).join('')}</tr>`).join('\n')}
</tbody></table></html>`
  return new Response(page, { headers: { ...NO_STORE, 'Content-Type': 'text/html; charset=utf-8', 'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'" } })
}
