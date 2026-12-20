// Turso's HTTP pipeline API, so the Worker needs no client library.
export async function query(env, statements) {
  const requests = statements.map(([sql, args = []]) => ({
    type: 'execute',
    stmt: { sql, args: args.map(toValue) },
  }))
  const response = await fetch(env.TURSO_URL + '/v2/pipeline', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + env.TURSO_TOKEN, 'Content-Type': 'application/json' },
    body: JSON.stringify({ requests: [...requests, { type: 'close' }] }),
  })
  if (!response.ok) throw new Error('Turso HTTP ' + response.status)

  const { results } = await response.json()
  return results.slice(0, -1).map(toResult)
}

function toValue(value) {
  if (value === null) return { type: 'null' }
  if (typeof value === 'number') return { type: 'integer', value: String(value) }
  return { type: 'text', value }
}

function toResult(entry) {
  if (entry.type === 'error') {
    const error = new Error(entry.error.message)
    error.code = entry.error.code
    throw error
  }
  const { cols, rows } = entry.response.result
  return rows.map((row) => Object.fromEntries(row.map((cell, i) => [cols[i].name, cell.value ?? null])))
}
