import { Link } from 'react-router-dom'

export default function Logo({ compact = false }) {
  return (
    <Link className="logo" to="/" aria-label="Done Shared home">
      <span className="logo-mark" aria-hidden="true">✓</span>
      {!compact && <span>DONE <i>/</i> SHARED</span>}
    </Link>
  )
}
