import { signedIn } from './access.js'
import { clientIp } from './apply.js'
import { query } from './turso.js'

const COLUMNS = [
  ['created_at', 'Vrijeme (UTC)'],
  ['name', 'Ime i prezime'],
  ['email', 'E-adresa'],
  ['institution', 'Fakultet ili škola'],
  ['level', 'Razina'],
  ['team', 'Tim'],
  ['on_site', 'Na FER-u'],
  ['motivation', 'Motivacija'],
  ['accepted_documents', 'Prihvaćeni dokumenti'],
  ['cv_at', 'Životopis poslan'],
  ['cv_link', 'Poveznica za životopis'],
]
const NO_STORE = { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' }

export async function admin(request, env) {
  const { pathname } = new URL(request.url)
  const download = pathname.startsWith('/admin/zivotopis/')
  // Opening many CVs in a row is normal work, so only the page and the CSV count towards the limit.
  if (!download) {
    const { success } = await env.LIMIT.limit({ key: 'admin:' + clientIp(request) })
    if (!success) return new Response('Previše pokušaja. Pričekaj minutu.', { status: 429, headers: NO_STORE })
  }
  if (!(await signedIn(request, env))) return new Response('Prijavi se kroz Cloudflare Access.', { status: 403, headers: NO_STORE })
  if (download) return cv(env, Number(pathname.split('/').pop()))

  const [rows] = await query(env, [['SELECT a.*, c.uploaded_at AS cv_at FROM applications a LEFT JOIN cvs c ON c.application_id = a.id ORDER BY a.id DESC', []]])
  // The link to send each applicant who still owes a CV, ready to paste into an email.
  for (const row of rows) row.cv_link = row.cv_at ? '' : 'https://buildmore.pingai.eu/prijava/?zivotopis=' + row.cv_token
  return pathname === '/admin/prijave.csv' ? toCsv(rows) : toPage(rows)
}

async function cv(env, id) {
  const [[row]] = await query(env, [['SELECT pdf FROM cvs WHERE application_id = ?', [id]]])
  if (!row) return new Response('Nema životopisa.', { status: 404, headers: NO_STORE })
  const pdf = decodeBase64(row.pdf)
  const file = 'zivotopis-' + id + '.pdf'
  return new Response(pdf, { headers: { ...NO_STORE, 'Content-Type': 'application/pdf', 'Content-Disposition': `attachment; filename="${file}"`, 'X-Content-Type-Options': 'nosniff' } })
}

function decodeBase64(base64) {
  if (Uint8Array.fromBase64) return Uint8Array.fromBase64(base64)
  const binary = atob(base64)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
  return bytes
}

function toCsv(rows) {
  // A leading apostrophe keeps a cell like =HYPERLINK(...) as text when the file opens in a spreadsheet.
  const cell = (value) => '"' + String(value ?? '').replace(/^[=+\-@\t\r]/, "'$&").replaceAll('"', '""') + '"'
  const lines = [COLUMNS.map(([, label]) => label), ...rows.map((row) => COLUMNS.map(([key]) => row[key]))]
  // The byte order mark makes Excel read the file as UTF-8, so č and ć survive.
  const body = '\uFEFF' + lines.map((line) => line.map(cell).join(',')).join('\r\n')
  return new Response(body, {
    headers: { ...NO_STORE, 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="buildmore-prijave.csv"' },
  })
}

function toPage(rows) {
  const escape = (value) => String(value ?? '').replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`)
  const teams = new Set(rows.map((row) => row.team_key).filter(Boolean)).size
  const page = `<!DOCTYPE html><html lang="hr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Prijave | BuildMore</title>
<style>body{font:14px/1.4 system-ui,sans-serif;margin:24px;background:#0b0f0c;color:#e6ece5}a{color:#9fe08a}table{border-collapse:collapse;width:100%}th,td{border-bottom:1px solid #2a332b;padding:6px 8px;text-align:left;vertical-align:top}th{position:sticky;top:0;background:#0b0f0c}td:nth-child(8){max-width:40ch}</style>
<h1>Prijave</h1><p>${rows.length} prijava, ${teams} timova. <a href="/admin/prijave.csv">Preuzmi CSV</a></p>
<table><thead><tr>${COLUMNS.map(([, label]) => `<th>${label}</th>`).join('')}</tr></thead><tbody>
${rows.map((row) => `<tr>${COLUMNS.map(([key]) => `<td>${key === 'cv_at' && row.cv_at ? `<a href="/admin/zivotopis/${Number(row.id)}">${escape(row.cv_at)}</a>` : escape(row[key])}</td>`).join('')}</tr>`).join('\n')}
</tbody></table></html>`
  return new Response(page, { headers: { ...NO_STORE, 'Content-Type': 'text/html; charset=utf-8', 'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'" } })
}
