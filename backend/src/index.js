const encoder = new TextEncoder()
const jsonHeaders = { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }

const json = (data, status = 200) => Response.json(data, { status, headers: jsonHeaders })
const bytesToBase64 = bytes => btoa(String.fromCharCode(...bytes)).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '')
const base64ToBytes = value => Uint8Array.from(atob(value.replaceAll('-', '+').replaceAll('_', '/')), char => char.charCodeAt(0))

async function passwordHash(password, salt) {
  const key = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveBits'])
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: 100_000 }, key, 256)
  return new Uint8Array(bits)
}

async function signSession(user, secret) {
  const payload = bytesToBase64(encoder.encode(JSON.stringify({ id: user.id, name: user.name, email: user.email, exp: Date.now() + 7 * 864e5 })))
  const key = await crypto.subtle.importKey('raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  const signature = await crypto.subtle.sign('HMAC', key, encoder.encode(payload))
  return `${payload}.${bytesToBase64(new Uint8Array(signature))}`
}

async function readSession(request, secret) {
  const token = request.headers.get('authorization')?.replace(/^Bearer\s+/i, '')
  if (!token) return null
  const [payload, signature] = token.split('.')
  if (!payload || !signature) return null
  try {
    const key = await crypto.subtle.importKey('raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['verify'])
    const valid = await crypto.subtle.verify('HMAC', key, base64ToBytes(signature), encoder.encode(payload))
    if (!valid) return null
    const session = JSON.parse(new TextDecoder().decode(base64ToBytes(payload)))
    return session.exp > Date.now() ? session : null
  } catch {
    return null
  }
}

async function body(request) {
  if (Number(request.headers.get('content-length') || 0) > 10_000) throw new Error('Request is too large.')
  return request.json()
}

const todoShape = row => ({ id: row.id, ownerId: row.owner_id, ownerName: row.owner_name, text: row.text, visibility: row.visibility, completed: Boolean(row.completed), createdAt: row.created_at })

async function handle(request, env) {
  const url = new URL(request.url)
  if (request.method === 'GET' && url.pathname === '/public/todos') {
    const result = await env.DB.prepare(`SELECT todos.*, users.name AS owner_name FROM todos JOIN users ON users.id = todos.owner_id WHERE visibility = 'public' ORDER BY todos.created_at DESC LIMIT 100`).all()
    return json({ todos: result.results.map(todoShape) })
  }

  if (request.method === 'POST' && url.pathname === '/auth/signup') {
    const input = await body(request)
    const name = String(input.name || '').trim()
    const email = String(input.email || '').trim().toLowerCase()
    const password = String(input.password || '')
    if (name.length < 2) return json({ error: 'Please enter your name.' }, 400)
    if (!/^\S+@\S+\.\S+$/.test(email)) return json({ error: 'Enter a valid email address.' }, 400)
    if (password.length < 8) return json({ error: 'Password must be at least 8 characters.' }, 400)
    if (await env.DB.prepare('SELECT id FROM users WHERE email = ?1').bind(email).first()) return json({ error: 'An account with that email already exists.' }, 409)
    const salt = crypto.getRandomValues(new Uint8Array(16))
    const user = { id: crypto.randomUUID(), name, email }
    const hash = await passwordHash(password, salt)
    await env.DB.prepare('INSERT INTO users (id, name, email, password_hash, password_salt, created_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6)').bind(user.id, name, email, bytesToBase64(hash), bytesToBase64(salt), new Date().toISOString()).run()
    return json({ user, token: await signSession(user, env.SESSION_SECRET) }, 201)
  }

  if (request.method === 'POST' && url.pathname === '/auth/signin') {
    const input = await body(request)
    const email = String(input.email || '').trim().toLowerCase()
    const row = await env.DB.prepare('SELECT id, name, email, password_hash, password_salt FROM users WHERE email = ?1').bind(email).first()
    if (!row) return json({ error: 'Email or password is incorrect.' }, 401)
    const candidate = await passwordHash(String(input.password || ''), base64ToBytes(row.password_salt))
    const expected = base64ToBytes(row.password_hash)
    const matches = candidate.length === expected.length && crypto.subtle.timingSafeEqual(candidate, expected)
    if (!matches) return json({ error: 'Email or password is incorrect.' }, 401)
    const user = { id: row.id, name: row.name, email: row.email }
    return json({ user, token: await signSession(user, env.SESSION_SECRET) })
  }

  const session = await readSession(request, env.SESSION_SECRET)
  if (!session) return json({ error: 'Please sign in again.' }, 401)

  if (request.method === 'GET' && url.pathname === '/todos') {
    const result = await env.DB.prepare(`SELECT todos.*, users.name AS owner_name FROM todos JOIN users ON users.id = todos.owner_id WHERE owner_id = ?1 ORDER BY todos.created_at DESC`).bind(session.id).all()
    return json({ todos: result.results.map(todoShape) })
  }
  if (request.method === 'POST' && url.pathname === '/todos') {
    const input = await body(request)
    const text = String(input.text || '').trim()
    const visibility = input.visibility === 'public' ? 'public' : 'private'
    if (!text || text.length > 140) return json({ error: 'Todo text must be between 1 and 140 characters.' }, 400)
    const todo = { id: crypto.randomUUID(), ownerId: session.id, ownerName: session.name, text, visibility, completed: false, createdAt: new Date().toISOString() }
    await env.DB.prepare('INSERT INTO todos (id, owner_id, text, visibility, completed, created_at) VALUES (?1, ?2, ?3, ?4, 0, ?5)').bind(todo.id, session.id, text, visibility, todo.createdAt).run()
    return json({ todo }, 201)
  }

  const match = url.pathname.match(/^\/todos\/([^/]+)$/)
  if (match && request.method === 'PATCH') {
    const input = await body(request)
    const current = await env.DB.prepare('SELECT id FROM todos WHERE id = ?1 AND owner_id = ?2').bind(match[1], session.id).first()
    if (!current) return json({ error: 'Todo not found.' }, 404)
    if ('completed' in input) await env.DB.prepare('UPDATE todos SET completed = ?1 WHERE id = ?2 AND owner_id = ?3').bind(input.completed ? 1 : 0, match[1], session.id).run()
    if ('visibility' in input) await env.DB.prepare('UPDATE todos SET visibility = ?1 WHERE id = ?2 AND owner_id = ?3').bind(input.visibility === 'public' ? 'public' : 'private', match[1], session.id).run()
    return json({ ok: true })
  }
  if (match && request.method === 'DELETE') {
    const result = await env.DB.prepare('DELETE FROM todos WHERE id = ?1 AND owner_id = ?2').bind(match[1], session.id).run()
    return result.meta.changes ? json({ ok: true }) : json({ error: 'Todo not found.' }, 404)
  }
  return json({ error: 'Not found.' }, 404)
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get('origin')
    const corsHeaders = origin === env.SITE_ORIGIN ? {
      'access-control-allow-origin': origin,
      'access-control-allow-methods': 'GET, POST, PATCH, DELETE, OPTIONS',
      'access-control-allow-headers': 'authorization, content-type',
      'access-control-max-age': '86400',
      vary: 'Origin',
    } : {}
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: corsHeaders })
    let response
    try { response = await handle(request, env) }
    catch (error) { console.error(JSON.stringify({ event: 'request_failed', message: error.message })); response = json({ error: 'Something went wrong.' }, 500) }
    const headers = new Headers(response.headers)
    for (const [key, value] of Object.entries(corsHeaders)) headers.set(key, value)
    return new Response(response.body, { status: response.status, headers })
  },
}
