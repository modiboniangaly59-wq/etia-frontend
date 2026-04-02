import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import Layout from './components/Layout'
import ToastContainer from './components/Toast'
import LoginPage from './pages/LoginPage'
import DashboardPage from './pages/DashboardPage'
import ElevesPage from './pages/ElevesPage'
import ProfsPage from './pages/ProfsPage'
import AdminsPage from './pages/AdminsPage'
import NotesPage from './pages/NotesPage'
import BulletinsPage from './pages/BulletinsPage'
import ClassesPage from './pages/ClassesPage'
import MatieresPage from './pages/MatieresPage'
import ProfilPage from './pages/ProfilPage'
import TrimestresPage from './pages/TrimestresPage'
import EmploiDuTempsPage from './pages/EmploiDuTempsPage'
import MessagesPage from './pages/MessagesPage'
import HistoriquePage from './pages/HistoriquePage'
import AbsencesPage from './pages/AbsencesPage'
import CalendrierPage from './pages/CalendrierPage'

function PrivateRoute({ children }) {
  const { token } = useAuth()
  return token ? children : <Navigate to="/login" replace />
}
function PublicRoute({ children }) {
  const { token } = useAuth()
  return !token ? children : <Navigate to="/" replace />
}
function RoleRoute({ children, roles }) {
  const { user } = useAuth()
  if (!roles.includes(user?.role)) return <Navigate to="/" replace />
  return children
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
          <Route path="/" element={<PrivateRoute><Layout /></PrivateRoute>}>
            {/* Tous */}
            <Route index             element={<DashboardPage />} />
            <Route path="bulletins"  element={<BulletinsPage />} />
            <Route path="profil"     element={<ProfilPage />} />
            <Route path="messages"   element={<MessagesPage />} />
            <Route path="emploi-du-temps" element={<EmploiDuTempsPage />} />
            <Route path="calendrier" element={<CalendrierPage />} />

            {/* Admin + Prof */}
            <Route path="eleves"   element={<RoleRoute roles={['admin','prof']}><ElevesPage /></RoleRoute>} />
            <Route path="notes"    element={<RoleRoute roles={['admin','prof']}><NotesPage /></RoleRoute>} />
            <Route path="absences" element={<RoleRoute roles={['admin','prof']}><AbsencesPage /></RoleRoute>} />

            {/* Admin seul */}
            <Route path="profs"      element={<RoleRoute roles={['admin']}><ProfsPage /></RoleRoute>} />
            <Route path="admins"     element={<RoleRoute roles={['admin']}><AdminsPage /></RoleRoute>} />
            <Route path="classes"    element={<RoleRoute roles={['admin']}><ClassesPage /></RoleRoute>} />
            <Route path="matieres"   element={<RoleRoute roles={['admin']}><MatieresPage /></RoleRoute>} />
            <Route path="trimestres" element={<RoleRoute roles={['admin']}><TrimestresPage /></RoleRoute>} />
            <Route path="historique" element={<RoleRoute roles={['admin']}><HistoriquePage /></RoleRoute>} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <ToastContainer />
      </BrowserRouter>
    </AuthProvider>
  )
}
