import { Check } from 'lucide-react'

const palette = ['coral', 'blue', 'lime', 'gold']

export default function PublicTodo({ todo, index = 0 }) {
  return (
    <article className={`public-card tone-${palette[index % palette.length]} ${todo.completed ? 'is-complete' : ''}`}>
      <div className="public-card-top">
        <span className="avatar">{todo.ownerName.slice(0, 1)}</span>
        <span className="person">{todo.ownerName}</span>
        <span className="visibility-label">Public</span>
      </div>
      <p>{todo.text}</p>
      <div className="public-card-bottom">
        <span className={`status-dot ${todo.completed ? 'done' : ''}`}>{todo.completed && <Check size={12} strokeWidth={3} />}</span>
        <span>{todo.completed ? 'Done' : 'In motion'}</span>
      </div>
    </article>
  )
}
