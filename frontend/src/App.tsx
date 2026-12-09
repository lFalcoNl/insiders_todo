import { Navigate, Route, Routes } from 'react-router-dom'
import ForgotPage from './pages/ForgotPage'
import ResetPage from './pages/ResetPage'
import GuestRoute from './components/GuestRoute'
import ProtectedRoute from './components/ProtectedRoute'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import TasksPage from './pages/TasksPage'
import VerifyPage from './pages/VerifyPage'

function App() {
  return (
    <Routes>
      <Route element={<GuestRoute />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot" element={<ForgotPage />} />
        <Route path="/reset" element={<ResetPage />} />
      </Route>
      <Route path="/verify" element={<VerifyPage />} />
      <Route element={<ProtectedRoute />}>
        <Route path="/" element={<TasksPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App
