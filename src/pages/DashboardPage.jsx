import { useEffect, useState } from 'react'
import { noteAPI, utilisateurAPI, classeAPI } from '../services/api'
import { useAuth } from '../context/AuthContext'
import PageHeader from '../components/PageHeader'
import Spinner from '../components/Spinner'
import { TrendingUp, Award, BarChart2, Star, GraduationCap, BookOpen, ShieldCheck, BookMarked } from 'lucide-react'

// ── Graphique barres ──────────────────────────
function BarChart({ data, title, subtitle }) {
  if (!data || data.length === 0) return null
  const max = Math.max(...data.map(d => d.value || 0), 20)
  const barColors = ['bg-ink-500','bg-amber-400','bg-sage-400','bg-rose-400','bg-blue-400']
  return (
    <div className="card animate-slide-up">
      <h3 className="font-display text-base text-ink-800 mb-1">{title}</h3>
      {subtitle && <p className="text-xs text-ink-400 mb-4">{subtitle}</p>}
      <div className="flex items-end gap-2 h-36 mt-2">
        {data.map((d, i) => {
          const pct = max > 0 ? (d.value / max) * 100 : 0
          return (
            <div key={i} className="flex-1 flex flex-col items-center gap-1">
              <span className="text-xs font-mono font-semibold text-ink-600">{d.value ? d.value.toFixed(1) : '—'}</span>
              <div className="w-full flex items-end" style={{ height: '90px' }}>
                <div className={`w-full rounded-t-lg ${barColors[i % barColors.length]} transition-all duration-700`}
                  style={{ height: `${Math.max(pct, d.value ? 4 : 0)}%` }} />
              </div>
              <span className="text-[10px] text-ink-400 text-center leading-tight">{d.label}</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ── Graphique camembert ───────────────────────
function DonutChart({ data, title }) {
  if (!data || data.length === 0) return null
  const total = data.reduce((s, d) => s + d.value, 0)
  if (total === 0) return null
  const colors = ['#6070f0','#f59e0b','#3a9660','#f43f5e']
  const circumference = 2 * Math.PI * 38
  let strokeOffset = 0

  return (
    <div className="card animate-slide-up">
      <h3 className="font-display text-base text-ink-800 mb-4">{title}</h3>
      <div className="flex items-center gap-6">
        <svg width="96" height="96" viewBox="0 0 96 96" className="flex-shrink-0">
          <circle cx="48" cy="48" r="38" fill="none" stroke="#f0f4ff" strokeWidth="14" />
          {data.map((seg, i) => {
            const pct = total > 0 ? (seg.value / total) * 100 : 0
            const dashArray = (pct / 100) * circumference
            const dashOff = -(strokeOffset / 100) * circumference + circumference * 0.25
            strokeOffset += pct
            return (
              <circle key={i} cx="48" cy="48" r="38" fill="none"
                stroke={colors[i % colors.length]} strokeWidth="14"
                strokeDasharray={`${dashArray} ${circumference}`}
                strokeDashoffset={dashOff}
                style={{ transformOrigin: '48px 48px', transform: 'rotate(-90deg)' }} />
            )
          })}
          <text x="48" y="53" textAnchor="middle" fill="#2d3381" fontSize="13" fontWeight="bold">{total}</text>
        </svg>
        <div className="space-y-2 flex-1">
          {data.map((seg, i) => (
            <div key={i} className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-sm" style={{ backgroundColor: colors[i % colors.length] }} />
                <span className="text-xs text-ink-600">{seg.label}</span>
              </div>
              <span className="text-xs font-mono font-semibold text-ink-800">
                {seg.value} <span className="text-ink-400">({total > 0 ? ((seg.value/total)*100).toFixed(0) : 0}%)</span>
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function StatCard({ icon: Icon, label, value, color, delay = 0 }) {
  const colors = { indigo: 'bg-ink-100 text-ink-600', green: 'bg-sage-100 text-sage-600', amber: 'bg-amber-100 text-amber-600', rose: 'bg-rose-100 text-rose-600' }
  return (
    <div className="stat-card animate-slide-up" style={{ animationDelay: `${delay}ms` }}>
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${colors[color]}`}><Icon size={20} /></div>
      <div>
        <p className="text-2xl font-display font-bold text-ink-900">{value ?? '—'}</p>
        <p className="text-sm text-ink-400 mt-0.5">{label}</p>
      </div>
    </div>
  )
}

function AppreciationBadge({ moy }) {
  if (!moy && moy !== 0) return <span className="badge bg-ink-100 text-ink-400">Pas de notes</span>
  if (moy >= 16) return <span className="badge badge-success">Très Bien</span>
  if (moy >= 14) return <span className="badge badge-success">Bien</span>
  if (moy >= 12) return <span className="badge bg-blue-100 text-blue-600">Assez Bien</span>
  if (moy >= 10) return <span className="badge badge-warning">Passable</span>
  return <span className="badge badge-danger">Insuffisant</span>
}

// ── Dashboard ÉLÈVE ───────────────────────────
function DashboardEleve({ user }) {
  const [bulletin, setBulletin] = useState(null)
  const [loading, setLoading]   = useState(true)

  useEffect(() => {
    noteAPI.bulletinEleve(user.id).then(r => setBulletin(r.data.data)).catch(() => {}).finally(() => setLoading(false))
  }, [user.id])

  if (loading) return <Spinner />

  return (
    <div className="max-w-3xl">
      <div className="card flex items-center gap-5 mb-6 animate-slide-up">
        <div className="w-16 h-16 rounded-2xl bg-ink-200 flex items-center justify-center text-ink-700 font-display font-bold text-2xl">{user.nom[0]}</div>
        <div className="flex-1">
          <h2 className="font-display text-xl text-ink-900">{user.prenoms} {user.nom}</h2>
          <p className="text-sm text-ink-400">Classe : <span className="font-medium text-ink-600">{bulletin?.utilisateur?.classe || '—'}</span></p>
        </div>
        <div className="text-right">
          <p className="text-4xl font-display font-bold text-ink-900">
            {bulletin?.moyenne_generale ?? '—'}
            {bulletin?.moyenne_generale && <span className="text-xl text-ink-400">/20</span>}
          </p>
          <AppreciationBadge moy={bulletin?.moyenne_generale} />
        </div>
      </div>
      <div className="grid grid-cols-3 gap-4 mb-6">
        {[['Rang', bulletin?.rang ?? '—', 'text-amber-500'], ['Notes', bulletin?.notes?.length ?? 0, 'text-ink-700'], ['Élèves', bulletin?.total_eleves_classe ?? '—', 'text-sage-600']].map(([l, v, c]) => (
          <div key={l} className="card text-center animate-slide-up">
            <p className={`text-3xl font-display font-bold ${c}`}>{v}</p>
            <p className="text-xs text-ink-400 mt-1">{l === 'Rang' ? 'Rang dans la classe' : l === 'Notes' ? 'Notes enregistrées' : 'Élèves dans la classe'}</p>
          </div>
        ))}
      </div>
      {bulletin?.notes?.length > 0 && (
        <div className="card p-0 overflow-hidden animate-slide-up">
          <div className="px-6 py-4 border-b border-ink-100 flex items-center gap-2">
            <BookMarked size={16} className="text-ink-500" /><h3 className="font-display text-base text-ink-800">Mes notes</h3>
          </div>
          <table className="w-full">
            <thead><tr>{['Matière', 'Note', 'Appréciation'].map(h => <th key={h} className="table-header text-left">{h}</th>)}</tr></thead>
            <tbody>
              {bulletin.notes.map(n => (
                <tr key={n.id} className="hover:bg-ink-50/40">
                  <td className="table-cell font-medium text-ink-800">{n.matiere}</td>
                  <td className="table-cell font-mono font-semibold text-ink-800">{n.valeur}/20</td>
                  <td className="table-cell"><AppreciationBadge moy={parseFloat(n.valeur)} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

// ── Dashboard ADMIN / PROF ────────────────────
function DashboardAdmin() {
  const [stats, setStats]     = useState(null)
  const [eleves, setEleves]   = useState([])
  const [profs, setProfs]     = useState([])
  const [admins, setAdmins]   = useState([])
  const [classeStats, setClasseStats] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      noteAPI.statsGlobales(),
      utilisateurAPI.getAll('eleve'),
      utilisateurAPI.getAll('prof'),
      utilisateurAPI.getAll('admin'),
      classeAPI.getAll(),
    ]).then(async ([s, e, p, a, c]) => {
      setStats(s.data.data)
      setEleves(e.data.data)
      setProfs(p.data.data)
      setAdmins(a.data.data)
      // Stats par classe pour le graphique
      const classesData = await Promise.all(
        c.data.data.map(async (cl) => {
          try {
            const r = await noteAPI.statsClasse(cl.id)
            return { label: cl.libelle, value: r.data.data.moyenne_classe || 0 }
          } catch { return { label: cl.libelle, value: 0 } }
        })
      )
      setClasseStats(classesData.filter(d => d.value > 0))
    }).finally(() => setLoading(false))
  }, [])

  if (loading) return <Spinner />

  return (
    <>
      {/* Stats globales */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard icon={BarChart2}  label="Notes saisies"    value={stats?.total_notes}                                       color="indigo" delay={0} />
        <StatCard icon={TrendingUp} label="Moyenne générale" value={stats?.moyenne_ecole ? `${stats.moyenne_ecole}/20` : '—'} color="green"  delay={50} />
        <StatCard icon={Award}      label="Taux de réussite" value={stats?.taux_reussite ? `${stats.taux_reussite}%` : '—'}   color="amber"  delay={100} />
        <StatCard icon={Star}       label="Meilleure note"   value={stats?.note_max ? `${stats.note_max}/20` : '—'}           color="rose"   delay={150} />
      </div>

      {/* Graphiques */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <BarChart
          data={classeStats}
          title="Moyennes par classe"
          subtitle="Moyenne générale de chaque classe"
        />
        <DonutChart
          data={[
            { label: 'Élèves',          value: stats?.total_eleves || 0 },
            { label: 'Professeurs',     value: stats?.total_profs || 0 },
            { label: 'Administrateurs', value: stats?.total_admins || 0 },
          ]}
          title="Répartition des utilisateurs"
        />
      </div>

      {/* 3 listes */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        {/* Élèves */}
        <div className="animate-slide-up">
          <div className="flex items-center gap-2 mb-4 pb-2 border-b-2 border-ink-300">
            <GraduationCap size={18} className="text-ink-600" />
            <h2 className="font-display text-base text-ink-900">Élèves <span className="text-ink-400 font-body font-normal text-sm">({eleves.length})</span></h2>
          </div>
          <div className="card p-0 overflow-hidden">
            {eleves.length === 0 ? <p className="text-center text-ink-400 text-sm py-6">Aucun élève</p> : (
              <table className="w-full">
                <thead><tr><th className="table-header text-left">Nom</th><th className="table-header text-left">Classe</th></tr></thead>
                <tbody>
                  {eleves.slice(0, 8).map(e => (
                    <tr key={e.id} className="hover:bg-ink-50/40">
                      <td className="table-cell">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-lg bg-ink-100 flex items-center justify-center text-ink-600 font-bold text-xs">{e.nom[0]}</div>
                          <span className="text-sm font-medium text-ink-800">{e.prenoms} {e.nom}</span>
                        </div>
                      </td>
                      <td className="table-cell"><span className="badge badge-eleve">{e.classe || '—'}</span></td>
                    </tr>
                  ))}
                  {eleves.length > 8 && <tr><td colSpan={2} className="table-cell text-center text-xs text-ink-400">+{eleves.length - 8} autres élèves</td></tr>}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Professeurs */}
        <div className="animate-slide-up" style={{ animationDelay: '100ms' }}>
          <div className="flex items-center gap-2 mb-4 pb-2 border-b-2 border-amber-300">
            <BookOpen size={18} className="text-amber-600" />
            <h2 className="font-display text-base text-ink-900">Professeurs <span className="text-ink-400 font-body font-normal text-sm">({profs.length})</span></h2>
          </div>
          <div className="card p-0 overflow-hidden">
            {profs.length === 0 ? <p className="text-center text-ink-400 text-sm py-6">Aucun professeur</p> : (
              <table className="w-full">
                <thead><tr><th className="table-header text-left">Nom</th><th className="table-header text-left">Classe</th></tr></thead>
                <tbody>
                  {profs.map(p => (
                    <tr key={p.id} className="hover:bg-ink-50/40">
                      <td className="table-cell">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-lg bg-amber-100 flex items-center justify-center text-amber-600 font-bold text-xs">{p.nom[0]}</div>
                          <span className="text-sm font-medium text-ink-800">{p.prenoms} {p.nom}</span>
                        </div>
                      </td>
                      <td className="table-cell"><span className="badge badge-prof">{p.classe || '—'}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Admins */}
        <div className="animate-slide-up" style={{ animationDelay: '200ms' }}>
          <div className="flex items-center gap-2 mb-4 pb-2 border-b-2 border-sage-300">
            <ShieldCheck size={18} className="text-sage-600" />
            <h2 className="font-display text-base text-ink-900">Administrateurs <span className="text-ink-400 font-body font-normal text-sm">({admins.length})</span></h2>
          </div>
          <div className="card p-0 overflow-hidden">
            {admins.length === 0 ? <p className="text-center text-ink-400 text-sm py-6">Aucun admin</p> : (
              <table className="w-full">
                <thead><tr><th className="table-header text-left">Nom</th><th className="table-header text-left">Email</th></tr></thead>
                <tbody>
                  {admins.map(a => (
                    <tr key={a.id} className="hover:bg-ink-50/40">
                      <td className="table-cell">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-lg bg-sage-100 flex items-center justify-center text-sage-600 font-bold text-xs">{a.nom[0]}</div>
                          <span className="text-sm font-medium text-ink-800">{a.prenoms} {a.nom}</span>
                        </div>
                      </td>
                      <td className="table-cell text-xs text-ink-400 truncate max-w-[120px]">{a.email}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>

      {/* Appréciation globale */}
      <div className="card mt-8 flex items-center justify-between animate-slide-up">
        <div>
          <p className="text-sm text-ink-400 mb-1">Appréciation générale de l'école</p>
          <p className="text-4xl font-display font-bold text-ink-900">
            {stats?.moyenne_ecole ?? '—'}
            {stats?.moyenne_ecole && <span className="text-xl text-ink-400">/20</span>}
          </p>
        </div>
        <div className="text-right">
          <AppreciationBadge moy={stats?.moyenne_ecole} />
          {stats?.taux_reussite != null && <p className="text-xs text-ink-400 mt-2">{stats.taux_reussite}% de réussite</p>}
        </div>
      </div>
    </>
  )
}

export default function DashboardPage() {
  const { user } = useAuth()
  const heure = new Date().getHours()
  const salut = heure < 12 ? 'Bonjour' : heure < 18 ? 'Bon après-midi' : 'Bonsoir'

  return (
    <div>
      <PageHeader
        title={`${salut}, ${user?.prenoms} 👋`}
        subtitle={new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
      />
      {user?.role === 'eleve' ? <DashboardEleve user={user} /> : <DashboardAdmin />}
    </div>
  )
}
