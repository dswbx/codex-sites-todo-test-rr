import { ArrowLeft, ArrowRight, Eye, EyeOff } from 'lucide-react'
import { useState } from 'react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import Logo from '../components/Logo'
import { useApp } from '../context/AppContext'

export default function AuthPage() {
  const { user, signIn, signUp } = useApp()
  const [params, setParams] = useSearchParams()
  const navigate = useNavigate()
  const mode = params.get('mode') === 'signin' ? 'signin' : 'signup'
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  if (user) return <Navigate to="/app" replace />

  const submit = async event => {
    event.preventDefault(); setError(''); setBusy(true)
    try { await (mode === 'signup' ? signUp(form) : signIn(form)); navigate('/app') }
    catch (err) { setError(err.message) }
    finally { setBusy(false) }
  }
  const switchMode = next => { setError(''); setParams({ mode: next }) }

  return (
    <main className="auth-page">
      <section className="auth-aside">
        <Logo />
        <Link className="back-link" to="/"><ArrowLeft size={17} /> Back home</Link>
        <div>
          <span className="eyebrow"><span /> One list, two lives</span>
          <h1>Keep your plans<br />close. Share your<br /><mark>momentum.</mark></h1>
        </div>
        <p>“The list gets lighter when you know exactly who it’s for.”</p>
      </section>
      <section className="auth-panel">
        <div className="auth-card">
          <span className="step-count">{mode === 'signup' ? '01' : '02'} / 02</span>
          <h2>{mode === 'signup' ? 'Start your list.' : 'Welcome back.'}</h2>
          <p>{mode === 'signup' ? 'Private by default. Public only when you choose.' : 'Your list is right where you left it.'}</p>
          <div className="auth-tabs" role="tablist">
            <button className={mode === 'signup' ? 'active' : ''} onClick={() => switchMode('signup')}>Sign up</button>
            <button className={mode === 'signin' ? 'active' : ''} onClick={() => switchMode('signin')}>Sign in</button>
          </div>
          <form onSubmit={submit}>
            {mode === 'signup' && <label>Your name<input autoFocus required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Ada Lovelace" /></label>}
            <label>Email address<input autoFocus={mode === 'signin'} type="email" required value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" /></label>
            <label>Password<div className="password-field"><input type={showPassword ? 'text' : 'password'} required minLength="8" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} placeholder="At least 8 characters" /><button type="button" onClick={() => setShowPassword(value => !value)} aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button></div></label>
            {error && <div className="form-error" role="alert">{error}</div>}
            <button className="button auth-submit" disabled={busy}>{busy ? 'One moment…' : mode === 'signup' ? 'Create my list' : 'Open my list'} <ArrowRight size={18} /></button>
          </form>
          <small>By continuing, you agree to keep it kind and useful.</small>
        </div>
      </section>
    </main>
  )
}
