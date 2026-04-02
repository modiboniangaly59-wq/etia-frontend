import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useEffect, useState } from 'react'
import SearchBar from './SearchBar'
import {
  LayoutDashboard, Users, FileText, BookOpen, School,
  BookMarked, LogOut, ChevronRight, UserCircle,
  Calendar, MessageSquare, Clock, CalendarDays,
  GraduationCap, ShieldCheck, UserCheck, AlertCircle
} from 'lucide-react'
import clsx from 'clsx'
import api from '../services/api'

const navByRole = {
  admin: [
    { path: '/',             label: 'Tableau de bord',   icon: LayoutDashboard },
    { path: '/eleves',       label: 'Élèves',            icon: GraduationCap },
    { path: '/profs',        label: 'Professeurs',       icon: UserCheck },
    { path: '/admins',       label: 'Administrateurs',   icon: ShieldCheck },
    { path: '/notes',        label: 'Notes',             icon: FileText },
    { path: '/bulletins',    label: 'Bulletins',         icon: BookOpen },
    { path: '/absences',     label: 'Absences',          icon: AlertCircle },
    { path: '/emploi-du-temps', label: 'Emploi du temps', icon: Calendar },
    { path: '/calendrier',   label: 'Calendrier',        icon: CalendarDays },
    { path: '/trimestres',   label: 'Trimestres',        icon: CalendarDays },
    { path: '/classes',      label: 'Classes',           icon: School },
    { path: '/matieres',     label: 'Matières',          icon: BookMarked },
    { path: '/messages',     label: 'Messages',          icon: MessageSquare, badge: true },
    { path: '/historique',   label: 'Historique',        icon: Clock },
  ],
  prof: [
    { path: '/',             label: 'Tableau de bord',   icon: LayoutDashboard },
    { path: '/eleves',       label: 'Élèves',            icon: GraduationCap },
    { path: '/notes',        label: 'Notes',             icon: FileText },
    { path: '/bulletins',    label: 'Bulletins',         icon: BookOpen },
    { path: '/absences',     label: 'Absences',          icon: AlertCircle },
    { path: '/emploi-du-temps', label: 'Emploi du temps', icon: Calendar },
    { path: '/calendrier',   label: 'Calendrier',        icon: CalendarDays },
    { path: '/messages',     label: 'Messages',          icon: MessageSquare, badge: true },
  ],
  eleve: [
    { path: '/',             label: 'Tableau de bord',   icon: LayoutDashboard },
    { path: '/bulletins',    label: 'Mon bulletin',      icon: BookOpen },
    { path: '/emploi-du-temps', label: 'Emploi du temps', icon: Calendar },
    { path: '/calendrier',   label: 'Calendrier',        icon: CalendarDays },
    { path: '/messages',     label: 'Messages',          icon: MessageSquare, badge: true },
  ],
}

const roleLabel      = { admin: 'Administrateur', prof: 'Professeur', eleve: 'Élève' }
const roleBadgeColor = { admin: 'bg-sage-100 text-sage-700', prof: 'bg-amber-100 text-amber-700', eleve: 'bg-ink-100 text-ink-600' }

export default function Layout() {
  const { user, logout } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const navItems = navByRole[user?.role] || navByRole.eleve
  const isActive = (path) => path === '/' ? location.pathname === '/' : location.pathname.startsWith(path)
  const [unreadCount, setUnreadCount] = useState(0)

  useEffect(() => {
    const fetchUnread = async () => {
      try {
        const r = await api.get('/messages/non-lus')
        setUnreadCount(r.data.data.count || 0)
      } catch {}
    }
    fetchUnread()
    const interval = setInterval(fetchUnread, 30000)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="flex h-screen overflow-hidden">
      <aside className="w-64 flex-shrink-0 bg-white border-r border-ink-100 flex flex-col">
        <div className="px-6 py-5 border-b border-ink-100">
          <div className="flex items-center gap-3">
            <img src="/etia-logo.jpeg" alt="ETIA" className="w-11 h-11 rounded-xl object-cover shadow-sm flex-shrink-0" />
            <div>
              <p className="font-display font-bold text-ink-900 text-sm leading-tight">ETIA</p>
              <p className="text-[10px] text-ink-400 font-medium tracking-wide uppercase">Gestion scolaire</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
          {navItems.map(({ path, label, icon: Icon, badge }) => (
            <button key={path} onClick={() => navigate(path)}
              className={clsx('nav-link w-full text-left', isActive(path) && 'nav-link-active')}>
              <Icon size={17} />
              <span className="flex-1">{label}</span>
              {badge && unreadCount > 0 && (
                <span className="ml-auto w-5 h-5 bg-rose-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
              {!badge && isActive(path) && <ChevronRight size={14} className="ml-auto opacity-60" />}
            </button>
          ))}
        </nav>

        <div className="px-3 py-4 border-t border-ink-100">
          <div className="px-3 py-2.5 rounded-xl bg-ink-50 mb-2">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-8 h-8 rounded-lg bg-ink-200 flex items-center justify-center text-ink-700 font-display font-bold text-sm">
                {user?.nom?.[0]?.toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-ink-800 truncate">{user?.prenoms} {user?.nom}</p>
                <p className="text-[10px] text-ink-400 truncate">{user?.email}</p>
              </div>
            </div>
            <span className={`badge text-[10px] ${roleBadgeColor[user?.role]}`}>{roleLabel[user?.role]}</span>
          </div>
          <button onClick={() => navigate('/profil')} className={clsx('nav-link w-full mb-0.5', isActive('/profil') && 'nav-link-active')}>
            <UserCircle size={16} /><span>Mon profil</span>
          </button>
          <button onClick={logout} className="nav-link w-full text-rose-500 hover:bg-rose-50 hover:text-rose-600">
            <LogOut size={16} /><span>Déconnexion</span>
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header avec recherche globale */}
        <header className="bg-white border-b border-ink-100 px-8 py-3 flex items-center gap-4">
          <SearchBar />
          <div className="ml-auto text-xs text-ink-400">
            {new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}
          </div>
        </header>

        <main className="flex-1 overflow-y-auto">
          <div className="page-enter p-8 max-w-7xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}
