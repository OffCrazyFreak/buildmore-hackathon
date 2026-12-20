import { query } from './turso.js'

const LEVELS = ['Prediplomski', 'Diplomski', 'Doktorski']
const ON_SITE = ['ne', 'pet', 'sub', 'oba']
const TEAM_LIMIT = 4
// Bump when the PDFs change, so every row shows which versions the applicant accepted.
const DOCUMENTS = 'pravilnik-nacrt, privatnost-nacrt'
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export async function apply(request, env) {
  const ip = request.headers.get('CF-Connecting-IP') || 'unknown'
  const { success } = await env.APPLY_LIMIT.limit({ key: ip })
  if (!success) return reply(429, 'Previše pokušaja zaredom. Pričekaj minutu pa pokušaj ponovno.')

  const form = await request.json().catch(() => null)
  if (!form) return reply(400, 'Prijava nije stigla u ispravnom obliku.')
  // Only bots fill the hidden field, and they get the same answer as people so they do not adapt.
  if (form.web) return reply(201)

  const application = read(form)
  if (!application) return reply(400, 'Neka polja nisu ispravno popunjena. Provjeri obrazac pa pošalji ponovno.')

  if (application.team) {
    const [[{ members }]] = await query(env, [['SELECT count(*) AS members FROM applications WHERE team = ?', [application.team]]])
    if (Number(members) >= TEAM_LIMIT) return reply(409, `Tim "${application.team}" već ima četiri člana. Odaberi drugi naziv tima.`)
  }

  try {
    await query(env, [[
      'INSERT INTO applications (name, email, institution, level, team, on_site, motivation, accepted_documents) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [application.name, application.email, application.institution, application.level, application.team, application.onSite, application.motivation, DOCUMENTS],
    ]])
  } catch (error) {
    if (/UNIQUE constraint failed/.test(error.message)) return reply(409, 'S ovom e-adresom već postoji prijava. Za izmjenu nam se javi mailom.')
    throw error
  }
  return reply(201)
}

export async function teams(env) {
  const [rows] = await query(env, [['SELECT DISTINCT team FROM applications WHERE team IS NOT NULL ORDER BY team', []]])
  return Response.json(rows.map((row) => row.team), { headers: { 'Cache-Control': 'no-store' } })
}

function read(form) {
  const text = (key, max) => {
    const value = typeof form[key] === 'string' ? form[key].trim() : ''
    return value && value.length <= max ? value : null
  }
  const inTeam = form.nacin === 'tim'
  const application = {
    name: text('ime', 100),
    email: text('email', 120),
    institution: text('faks', 120),
    level: LEVELS.includes(form.razina) ? form.razina : null,
    team: inTeam ? text('tim', 60) : undefined,
    onSite: ON_SITE.includes(form.fer) ? form.fer : null,
    motivation: text('ideja', 600),
  }
  const valid = Object.values(application).every((value) => value !== null)
    && EMAIL.test(application.email)
    && ['solo', 'tim'].includes(form.nacin)
    && form.pravilnik === true
    && form.privola === true
  return valid ? { ...application, team: application.team ?? null } : null
}

function reply(status, error) {
  return Response.json(error ? { error } : { ok: true }, { status })
}
