import { Check, ChevronDown, Globe2, LockKeyhole, Plus, Trash2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import Header from '../components/Header'
import { useApp } from '../context/AppContext'

export default function WorkspacePage() {
  const { user, myTodos, addTodo, updateTodo, deleteTodo } = useApp()
  const [text, setText] = useState('')
  const [visibility, setVisibility] = useState('private')
  const [filter, setFilter] = useState('all')
  const visibleTodos = useMemo(() => myTodos.filter(todo => filter === 'all' || (filter === 'active' ? !todo.completed : todo.completed)), [myTodos, filter])
  const openCount = myTodos.filter(todo => !todo.completed).length

  const submit = async event => {
    event.preventDefault()
    if (!text.trim()) return
    await addTodo(text, visibility); setText('')
  }

  return (
    <div className="workspace page-shell">
      <Header workspace />
      <main className="workspace-main">
        <section className="workspace-title">
          <div><span className="eyebrow"><span /> Your quiet corner</span><h1>Good morning,<br /><em>{user.name.split(' ')[0]}.</em></h1></div>
          <div className="open-counter"><strong>{String(openCount).padStart(2, '0')}</strong><span>things<br />in motion</span></div>
        </section>

        <form className="todo-composer" onSubmit={submit}>
          <label htmlFor="new-todo">What needs doing?</label>
          <div className="composer-row">
            <input id="new-todo" value={text} onChange={e => setText(e.target.value)} maxLength="140" placeholder="Write it down before it gets loud…" />
            <div className="select-wrap">{visibility === 'private' ? <LockKeyhole size={17} /> : <Globe2 size={17} />}<select value={visibility} onChange={e => setVisibility(e.target.value)} aria-label="Todo visibility"><option value="private">Private</option><option value="public">Public</option></select><ChevronDown size={15} /></div>
            <button className="button" aria-label="Add todo"><Plus size={19} /> Add</button>
          </div>
          <span className="composer-hint">Private stays yours. Public appears on the wall.</span>
        </form>

        <section className="list-section">
          <div className="list-toolbar">
            <h2>My list <span>{myTodos.length}</span></h2>
            <div className="filters" aria-label="Filter todos">
              {['all', 'active', 'done'].map(value => <button key={value} className={filter === value ? 'active' : ''} onClick={() => setFilter(value)}>{value}</button>)}
            </div>
          </div>
          <div className="todo-list">
            {visibleTodos.length ? visibleTodos.map((todo, index) => (
              <article className={`todo-row ${todo.completed ? 'is-complete' : ''}`} key={todo.id} style={{ '--delay': `${index * 45}ms` }}>
                <button className="todo-check" onClick={() => void updateTodo(todo.id, { completed: !todo.completed })} aria-label={todo.completed ? 'Mark active' : 'Mark complete'}>{todo.completed && <Check size={17} strokeWidth={3} />}</button>
                <p>{todo.text}</p>
                <button className={`privacy-toggle ${todo.visibility}`} onClick={() => void updateTodo(todo.id, { visibility: todo.visibility === 'private' ? 'public' : 'private' })}>{todo.visibility === 'private' ? <LockKeyhole size={15} /> : <Globe2 size={15} />}{todo.visibility}</button>
                <button className="delete-button" onClick={() => void deleteTodo(todo.id)} aria-label={`Delete ${todo.text}`}><Trash2 size={17} /></button>
              </article>
            )) : (
              <div className="empty-state"><span>✓</span><h3>{myTodos.length ? 'Nothing in this view.' : 'The page is beautifully blank.'}</h3><p>{myTodos.length ? 'Try another filter.' : 'Add one small thing above. That’s enough.'}</p></div>
            )}
          </div>
        </section>
      </main>
      <footer><span>PRIVATE BY INSTINCT / PUBLIC ON PURPOSE</span><span>Private means only your account.</span></footer>
    </div>
  )
}
