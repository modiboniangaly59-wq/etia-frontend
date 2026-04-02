import { useEffect, useState } from 'react'
import { historiqueAPI } from '../services/api'
import { useAuth } from '../context/AuthContext'
import PageHeader from '../components/PageHeader'
import Spinner from '../components/Spinner'
import { toast } from '../components/Toast'
import { Clock, Trash2, Filter, RefreshCw, AlertCircle } from 'lucide-react'

const ACTION_COLORS = {
  CREATE: 'bg-sage-100 text-sage-700',
  UPDATE: 'bg-amber-100 text-amber-700',
  DELETE: 'bg-rose-100 text-rose-600',
  LOGIN:  'bg-ink-100 text-ink-600',
  LOGOUT: 'bg-ink-100 text-ink-400',
}

const RESSOURCES = ['', 'note', 'utilisateur', 'classe', 'matiere', 'trimestre', 'emploi_du_temps', 'message']

export default function HistoriquePage() {
  const { isAdmin } = useAuth()
  const [logs, setLogs]       = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState(false)
  const [limit, setLimit]     = useState(50)
  const [filterRessource, setFilterRessource] = useState('')

  const load = async () => {
    setLoading(true)
    setError(false)
    try {
      const r = filterRessource
        ? await historiqueAPI.getByRessource(filterRessource)
        : await historiqueAPI.getAll(limit)
      setLogs(r.data.data)
    } catch (err) {
      // Si le backend n'a pas encore la route historique
      if (err.response?.status === 404 || err.response?.status === 500) {
        setError('La route /api/historique n\'est pas encore disponible. Vérifiez que vous avez bien mis à jour votre backend avec les fichiers backend-v2.')
      } else {
        setError('Erreur de connexion au serveur.')
      }
    } finally { setLoading(false) }
  }

  useEffect(() => { load() }, [limit, filterRessource])

  const handleCleanup = async () => {
    if (!confirm('Supprimer les entrées de plus de 90 jours ?')) return
    try {
      await historiqueAPI.cleanup()
      load()
      toast.success('Historique nettoyé !')
    } catch (err) {
      toast.error('Erreur lors du nettoyage')
    }
  }

  return (
    <div>
      <PageHeader
        title="Historique"
        subtitle="Journal de toutes les actions effectuées"
        action={
          <div className="flex gap-2">
            <button onClick={load} className="btn-secondary"><RefreshCw size={15} /> Actualiser</button>
            {isAdmin && (
              <button onClick={handleCleanup} className="btn-danger"><Trash2 size={15} /> Nettoyer</button>
            )}
          </div>
        }
      />

      {/* Message d'erreur explicatif */}
      {error && (
        <div className="flex items-start gap-3 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 mb-6">
          <AlertCircle size={18} className="text-amber-500 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-amber-800">Backend non mis à jour</p>
            <p className="text-xs text-amber-600 mt-1">{error}</p>
            <p className="text-xs text-amber-600 mt-2 font-medium">
              Étapes :
              1. Copiez les fichiers de backend-v2 dans school-backend-final/src/
              2. Exécutez database_v2.sql dans MySQL
              3. Redémarrez le backend : npm run dev
            </p>
          </div>
        </div>
      )}

      {/* Filtres */}
      {!error && (
        <div className="flex gap-3 mb-6 flex-wrap">
          <div className="relative">
            <Filter size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
            <select value={filterRessource} onChange={e => setFilterRessource(e.target.value)}
              className="input pl-9 appearance-none pr-8 w-44">
              <option value="">Toutes ressources</option>
              {RESSOURCES.filter(Boolean).map(r => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>
          <select value={limit} onChange={e => setLimit(parseInt(e.target.value))}
            className="input appearance-none pr-8 w-36">
            <option value={20}>20 entrées</option>
            <option value={50}>50 entrées</option>
            <option value={100}>100 entrées</option>
            <option value={200}>200 entrées</option>
          </select>
        </div>
      )}

      {loading ? <Spinner /> : !error && (
        <div className="card p-0 overflow-hidden">
          {logs.length === 0 ? (
            <p className="text-center text-ink-400 text-sm py-8">Aucune entrée dans l'historique</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr>
                    {['Date', 'Utilisateur', 'Action', 'Ressource', 'ID', 'URL'].map(h => (
                      <th key={h} className="table-header text-left">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {logs.map(log => {
                    let details = null
                    try { details = log.details ? JSON.parse(log.details) : null } catch {}
                    return (
                      <tr key={log.id} className="hover:bg-ink-50/40 transition-colors">
                        <td className="table-cell">
                          <div className="flex items-center gap-1.5 text-ink-500">
                            <Clock size={13} />
                            <div>
                              <p className="text-xs font-medium">{new Date(log.date_action).toLocaleDateString('fr-FR')}</p>
                              <p className="text-[10px] text-ink-400">{new Date(log.date_action).toLocaleTimeString('fr-FR')}</p>
                            </div>
                          </div>
                        </td>
                        <td className="table-cell">
                          {log.user_nom ? (
                            <div>
                              <p className="text-sm font-medium text-ink-800">{log.user_nom}</p>
                              <span className={`badge text-[10px] ${log.user_role === 'admin' ? 'badge-admin' : log.user_role === 'prof' ? 'badge-prof' : 'badge-eleve'}`}>
                                {log.user_role}
                              </span>
                            </div>
                          ) : <span className="text-ink-400 text-xs">Système</span>}
                        </td>
                        <td className="table-cell">
                          <span className={`badge text-xs ${ACTION_COLORS[log.action] || 'bg-ink-100 text-ink-600'}`}>{log.action}</span>
                        </td>
                        <td className="table-cell">
                          <span className="text-xs font-mono bg-ink-50 px-2 py-0.5 rounded text-ink-600">{log.ressource}</span>
                        </td>
                        <td className="table-cell text-ink-400 font-mono text-xs">{log.id_ressource || '—'}</td>
                        <td className="table-cell">
                          {details?.url && (
                            <p className="text-[10px] text-ink-400 font-mono truncate max-w-[180px]">{details.url}</p>
                          )}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
