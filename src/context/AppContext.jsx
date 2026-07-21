import { createContext, useContext, useEffect, useState } from 'react'
import { api, SESSION_KEY } from '../data/api'

const AppContext = createContext(null)

export function AppProvider({ children }) {
  const [session, setSession] = useState(() => {
    try { return JSON.parse(sessionStorage.getItem(SESSION_KEY)) } catch { return null }
  })
  const [publicTodos, setPublicTodos] = useState([])
  const [myTodos, setMyTodos] = useState([])
  const user = session?.user ?? null

  const refreshPublic = async () => setPublicTodos((await api.publicTodos()).todos)
  const refreshMine = async token => setMyTodos((await api.todos(token)).todos)

  const persistSession = nextSession => {
    setSession(nextSession)
    if (nextSession) sessionStorage.setItem(SESSION_KEY, JSON.stringify(nextSession))
    else sessionStorage.removeItem(SESSION_KEY)
  }

  const handleSessionError = error => {
    if (error.status === 401) persistSession(null)
    else setMyTodos([])
  }

  const withSession = async action => {
    try { return await action() }
    catch (error) { if (error.status === 401) persistSession(null); throw error }
  }

  useEffect(() => { refreshPublic().catch(() => {}) }, [])
  useEffect(() => { if (session?.token) refreshMine(session.token).catch(handleSessionError); else setMyTodos([]) }, [session?.token])

  const value = {
    user,
    publicTodos,
    myTodos,
    async signUp(credentials) { const nextSession = await api.signUp(credentials); persistSession(nextSession) },
    async signIn(credentials) { const nextSession = await api.signIn(credentials); persistSession(nextSession) },
    signOut() { persistSession(null) },
    async addTodo(text, visibility) { await withSession(() => api.addTodo(session.token, text, visibility)); await Promise.all([refreshMine(session.token), refreshPublic()]) },
    async updateTodo(id, changes) { await withSession(() => api.updateTodo(session.token, id, changes)); await Promise.all([refreshMine(session.token), refreshPublic()]) },
    async deleteTodo(id) { await withSession(() => api.deleteTodo(session.token, id)); await Promise.all([refreshMine(session.token), refreshPublic()]) },
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const context = useContext(AppContext)
  if (!context) throw new Error('useApp must be used inside AppProvider')
  return context
}
