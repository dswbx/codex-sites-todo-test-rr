export const SESSION_KEY = 'done-shared:session:v2'
export const API_URL = 'https://done-shared-api.dennis-43a.workers.dev'

export class ApiError extends Error {
  constructor(message, status) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

async function request(path, { token, ...options } = {}) {
  const headers = new Headers(options.headers)
  if (options.body) headers.set('content-type', 'application/json')
  if (token) headers.set('authorization', `Bearer ${token}`)
  const response = await fetch(`${API_URL}${path}`, { ...options, headers })
  const data = await response.json().catch(() => ({}))
  if (!response.ok) throw new ApiError(data.error || 'Something went wrong.', response.status)
  return data
}

export const api = {
  publicTodos: () => request('/public/todos'),
  signUp: credentials => request('/auth/signup', { method: 'POST', body: JSON.stringify(credentials) }),
  signIn: credentials => request('/auth/signin', { method: 'POST', body: JSON.stringify(credentials) }),
  todos: token => request('/todos', { token }),
  addTodo: (token, text, visibility) => request('/todos', { token, method: 'POST', body: JSON.stringify({ text, visibility }) }),
  updateTodo: (token, id, changes) => request(`/todos/${id}`, { token, method: 'PATCH', body: JSON.stringify(changes) }),
  deleteTodo: (token, id) => request(`/todos/${id}`, { token, method: 'DELETE' }),
}
