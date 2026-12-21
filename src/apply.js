import { query } from './turso.js'

const LEVELS = ['Prediplomski', 'Diplomski', 'Doktorski', 'Srednja škola, završni razred']
const ON_SITE = ['ne', 'pet', 'sub', 'oba']
const TEAM_LIMIT = 4
// Bump when the PDFs change, so every row shows which versions the applicant accepted.
const DOCUMENTS = 'pravilnik-2026-12-21c, privatnost-2026-12-21b, 18+'
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const SITE = 'https://buildmore.pingai.eu'
const CV_LIMIT = 2 * 1024 * 1024

export async function apply(request, env) {
  if (Number(request.headers.get('Content-Length')) > 3 * 1024 * 1024) return reply(413, 'Prijava je prevelika. Životopis mora biti PDF do 2 MB.')
  const origin = request.headers.get('Origin')
  if (origin && origin !== SITE && origin !== new URL(request.url).origin) return reply(403, 'Prijava se šalje samo s BuildMore stranice.')

  const { success } = await env.LIMIT.limit({ key: 'apply:' + clientIp(request) })
  if (!success) return reply(429, 'Previše pokušaja zaredom. Pričekaj minutu pa pokušaj ponovno.')

  const form = await request.json().catch(() => null)
  if (!form || typeof form !== 'object') return reply(400, 'Prijava nije stigla u ispravnom obliku.')
  // Only bots fill the hidden field, and they get the same answer as people so they do not adapt.
  if (form.hp) {
    console.log('honeypot hit')
    return reply(201)
  }

  const cv = readCv(form.cv)
  if (cv === false) return reply(400, 'Životopis mora biti PDF do 2 MB.')
  if (form.samoZivotopis === true) return attachCv(env, form.email, form.kljuc, cv)

  const application = read(form)
  if (!application) return reply(400, 'Neka polja nisu ispravno popunjena. Provjeri obrazac pa pošalji ponovno.')

  // One statement, so two people joining a team of three at the same moment cannot both get in.
  let inserted
  try {
    ;[inserted] = await query(env, [[
      `INSERT INTO applications (name, email, institution, level, team, team_key, on_site, motivation, accepted_documents, cv_token)
       SELECT ?, ?, ?, ?, ?, ?, ?, ?, ?, ?
       WHERE ? IS NULL OR (SELECT count(*) FROM applications WHERE team_key = ?) < ?`,
      [application.name, application.email, application.institution, application.level, application.team, application.teamKey,
        application.onSite, application.motivation, DOCUMENTS, crypto.randomUUID(), application.teamKey, application.teamKey, TEAM_LIMIT],
    ]])
  } catch (error) {
    if (/UNIQUE constraint failed/.test(error.message)) return reply(409, 'S ovom e-adresom već postoji prijava. Za izmjenu nam se javi mailom, adresa je na dnu obavijesti o privatnosti.')
    throw error
  }
  if (inserted.changes === 0) return reply(409, `Tim "${application.team}" već ima četiri člana. Odaberi drugi naziv tima.`)
  if (cv) {
    try {
      await query(env, [['INSERT INTO cvs (application_id, pdf) SELECT id, ? FROM applications WHERE email = ?', [cv, application.email]]])
    } catch (error) {
      // Without this the application would stay saved without its CV and a retry would only get "already applied".
      await query(env, [['DELETE FROM applications WHERE email = ?', [application.email]]])
      throw error
    }
  }
  return reply(201)
}

// The emailed link carries the application's secret key, so only its owner can add the CV; a stored CV is never replaced.
async function attachCv(env, email, key, cv) {
  if (!cv || typeof email !== 'string' || typeof key !== 'string') return reply(400, 'Upiši e-adresu iz prijave i dodaj životopis.')
  const [inserted] = await query(env, [[
    'INSERT INTO cvs (application_id, pdf) SELECT id, ? FROM applications WHERE email = ? AND cv_token = ? AND id NOT IN (SELECT application_id FROM cvs)',
    [cv, email.trim(), key],
  ]])
  // One answer for every failure, so the link cannot be used to find out who applied.
  return inserted.changes === 1 ? reply(201) : reply(409, 'Životopis nije spremljen. Provjeri e-adresu i poveznicu ili nam se javi mailom.')
}

// Returns the PDF as a blob argument, null when none was sent, or false when it is not a PDF under the limit.
function readCv(base64) {
  if (base64 === undefined || base64 === '') return null
  const valid = typeof base64 === 'string' && base64.length <= Math.ceil(CV_LIMIT / 3) * 4 && base64.length % 4 === 0
    && /^[A-Za-z0-9+/]+={0,2}$/.test(base64) && base64.startsWith('JVBERi0')
  if (!valid) return false
  return { base64 }
}

export async function teams(request, env) {
  const { success } = await env.LIMIT.limit({ key: 'teams:' + clientIp(request) })
  if (!success) return Response.json([], { status: 429 })
  const [rows] = await query(env, [['SELECT team FROM applications WHERE team_key IS NOT NULL GROUP BY team_key ORDER BY team_key', []]])
  return Response.json(rows.map((row) => row.team), { headers: { 'Cache-Control': 'no-store' } })
}

export function clientIp(request) {
  return request.headers.get('CF-Connecting-IP') || 'unknown'
}

function read(form) {
  const text = (key, max) => {
    const value = typeof form[key] === 'string' ? form[key].replace(/\r\n?/g, '\n').normalize('NFC').trim() : ''
    return value && value.length <= max ? value : null
  }
  const inTeam = form.nacin === 'tim'
  const team = inTeam ? text('tim', 60)?.replace(/\s+/g, ' ') ?? null : undefined
  const application = {
    name: text('ime', 100),
    email: text('email', 120),
    institution: text('faks', 120),
    level: LEVELS.includes(form.razina) ? form.razina : null,
    team,
    onSite: ON_SITE.includes(form.fer) ? form.fer : null,
    motivation: text('ideja', 600),
  }
  const valid = Object.values(application).every((value) => value !== null)
    && EMAIL.test(application.email)
    && ['solo', 'tim'].includes(form.nacin)
    && form.pravilnik === true
    && form.privola === true
    && form.punoljetnost === true
  if (!valid) return null
  return { ...application, team: team ?? null, teamKey: team ? team.toLocaleLowerCase('hr') : null }
}

function reply(status, error) {
  return Response.json(error ? { error } : { ok: true }, { status })
}
