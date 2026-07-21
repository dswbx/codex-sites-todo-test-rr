import { ArrowRight, Globe2, LockKeyhole } from 'lucide-react'
import { Link } from 'react-router-dom'
import Header from '../components/Header'
import Logo from '../components/Logo'
import PublicTodo from '../components/PublicTodo'
import { useApp } from '../context/AppContext'

export default function HomePage() {
  const { publicTodos, user } = useApp()
  return (
    <div className="page-shell">
      <Header />
      <main>
        <section className="hero">
          <div className="hero-copy">
            <span className="eyebrow"><span /> A quieter way to get things done</span>
            <h1>Some things<br />are <em>just yours.</em><br />Some are worth<br /><mark>sharing.</mark></h1>
            <p className="hero-intro">One honest list for private plans and public promises. No feeds to chase. No productivity theatre.</p>
            <div className="hero-actions">
              <Link className="button" to={user ? '/app' : '/auth?mode=signup'}>{user ? 'Open my list' : 'Make your first list'} <ArrowRight size={18} /></Link>
              <a className="under-link" href="#public">See what’s in motion</a>
            </div>
          </div>
          <div className="hero-object" aria-label="Example todo card">
            <div className="paper-note note-back"><span>PRIVATE</span></div>
            <div className="paper-note note-front">
              <div className="note-meta"><span>TODAY / 03</span><LockKeyhole size={17} /></div>
              <div className="note-line complete"><i>✓</i><span>Call Mum before lunch</span></div>
              <div className="note-line"><i /><span>Finish the tiny thing</span></div>
              <div className="note-line"><i /><span>Take the long way home</span></div>
              <small>YOURS, UNTIL YOU SAY OTHERWISE.</small>
            </div>
            <span className="scribble">keep going!</span>
          </div>
        </section>

        <section className="principles" aria-label="Privacy principles">
          <div><LockKeyhole /><strong>Private by instinct</strong><span>Your list belongs to your account.</span></div>
          <div><Globe2 /><strong>Public on purpose</strong><span>You choose what joins the shared wall.</span></div>
          <div className="principle-number"><b>01</b><span>list<br />at a time</span></div>
        </section>

        <section className="public-section" id="public">
          <div className="section-heading">
            <div><span className="eyebrow"><span /> Out in the open</span><h2>The public wall.</h2></div>
            <p>A small window into what people are doing next. Readable by everyone; controlled by its owner.</p>
          </div>
          <div className="public-grid">
            {publicTodos.slice(0, 4).map((todo, index) => <PublicTodo key={todo.id} todo={todo} index={index} />)}
            <Link className="public-card add-card" to={user ? '/app' : '/auth?mode=signup'}><span>+</span><p>Add something<br />to the wall</p><small>Make it public when you’re ready</small></Link>
          </div>
        </section>
      </main>
      <footer><Logo /><span>Small steps, honestly kept.</span><span>© 2026</span></footer>
    </div>
  )
}
