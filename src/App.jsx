import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { useApp } from './context/AppContext'
import HomePage from './pages/HomePage'
import AuthPage from './pages/AuthPage'
import WorkspacePage from './pages/WorkspacePage'

function ProtectedRoute({ children }) {
  const { user } = useApp()
  const location = useLocation()
  return user ? children : <Navigate to="/auth" replace state={{ from: location.pathname }} />
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/auth" element={<AuthPage />} />
      <Route path="/app" element={<ProtectedRoute><WorkspacePage /></ProtectedRoute>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
