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
    signal: AbortSignal.timeout(8000),
  })
  if (!response.ok) throw new Error('Turso HTTP ' + response.status)

  const { results } = await response.json()
  return results.slice(0, -1).map(toResult)
}

// A file travels as base64, wrapped as { base64 } so it is stored as a blob and not as text.
function toValue(value) {
  if (value === null) return { type: 'null' }
  if (value.base64) return { type: 'blob', base64: value.base64 }
  if (typeof value === 'number') return { type: 'integer', value: String(value) }
  return { type: 'text', value }
}

function toResult(entry) {
  if (entry.type === 'error') {
    const error = new Error(entry.error.message)
    error.code = entry.error.code
    throw error
  }
  const { cols, rows, affected_row_count: changes } = entry.response.result
  const records = rows.map((row) => Object.fromEntries(row.map((cell, i) => [cols[i].name, cell.value ?? cell.base64 ?? null])))
  return Object.assign(records, { changes })
}
