import { ArrowUpRight, LogOut } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import Logo from './Logo'

export default function Header({ workspace = false }) {
  const { user, signOut } = useApp()
  const navigate = useNavigate()
  const logout = () => { signOut(); navigate('/') }

  return (
    <header className="site-header">
      <Logo />
      <nav aria-label="Primary navigation">
        {user ? (
          <>
            {!workspace && <Link className="text-link" to="/app">My list <ArrowUpRight size={16} /></Link>}
            <span className="user-chip"><span>{user.name.slice(0, 1)}</span>{user.name}</span>
            <button className="icon-button" onClick={logout} aria-label="Sign out"><LogOut size={18} /></button>
          </>
        ) : (
          <>
            <Link className="text-link hide-mobile" to="/auth?mode=signin">Sign in</Link>
            <Link className="button button-small" to="/auth?mode=signup">Start a list <ArrowUpRight size={16} /></Link>
          </>
        )}
      </nav>
    </header>
  )
}
