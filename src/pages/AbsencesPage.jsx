import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import PageHeader from '../components/PageHeader'
import Modal from '../components/Modal'
import ConfirmModal from '../components/ConfirmModal'
import Spinner from '../components/Spinner'
import { toast } from '../components/Toast'
import { Plus, Pencil, Trash2, Search, CheckCircle, XCircle, ChevronDown } from 'lucide-react'
import { utilisateurAPI, matiereAPI, classeAPI } from '../services/api'
import api from '../services/api'

const absenceAPI = {
  getAll:      ()        => api.get('/absences'),
  getByEleve:  (id)      => api.get(`/absences/eleve/${id}`),
  getByClasse: (id)      => api.get(`/absences/classe/${id}`),
  create:      (data)    => api.post('/absences', data),
  update:      (id,data) => api.put(`/absences/${id}`, data),
  delete:      (id)      => api.delete(`/absences/${id}`),
}

const EMPTY = { id_eleve: '', id_matiere: '', date_absence: '', heure_debut: '', heure_fin: '', justifiee: false, motif: '' }

export default function AbsencesPage() {
  const { isAdmin, isProf } = useAuth()
  const canWrite = isAdmin || isProf

  const [absences, setAbsences] = useState([])
  const [eleves, setEleves]     = useState([])
  const [matieres, setMatieres] = useState([])
  const [classes, setClasses]   = useState([])
  const [loading, setLoading]   = useState(true)
  const [search, setSearch]     = useState('')
  const [filterClasse, setFilterClasse] = useState('')
  const [modal, setModal]       = useState(false)
  const [confirm, setConfirm]   = useState(null)
  const [editing, setEditing]   = useState(null)
  const [form, setForm]         = useState(EMPTY)
  const [saving, setSaving]     = useState(false)
  const [error, setError]       = useState('')

  const load = () => {
    setLoading(true)
    Promise.all([
      absenceAPI.getAll(),
      utilisateurAPI.getAll('eleve'),
      matiereAPI.getAll(),
      classeAPI.getAll(),
    ]).then(([a, e, m, c]) => {
      setAbsences(a.data.data)
      setEleves(e.data.data)
      setMatieres(m.data.data)
      setClasses(c.data.data)
    }).finally(() => setLoading(false))
  }
  useEffect(() => { load() }, [])

  const openCreate = () => { setEditing(null); setForm(EMPTY); setError(''); setModal(true) }
  const openEdit   = (a) => {
    setEditing(a)
    setForm({ id_eleve: a.id_eleve, id_matiere: a.id_matiere||'', date_absence: a.date_absence?.split('T')[0]||'', heure_debut: a.heure_debut||'', heure_fin: a.heure_fin||'', justifiee: a.justifiee, motif: a.motif||'' })
    setError(''); setModal(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault(); setSaving(true); setError('')
    try {
      if (editing) await absenceAPI.update(editing.id, { justifiee: form.justifiee, motif: form.motif })
      else await absenceAPI.create(form)
      setModal(false); load()
      toast.success(editing ? 'Absence modifiée !' : 'Absence enregistrée !')
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur')
      toast.error(err.response?.data?.message || 'Erreur')
    } finally { setSaving(false) }
  }

  const handleDelete = async (a) => {
    await absenceAPI.delete(a.id); load()
    toast.success('Absence supprimée !')
  }

  const filtered = absences.filter(a => {
    const q = search.toLowerCase()
    const matchSearch = !q || a.eleve_nom?.toLowerCase().includes(q) || a.matiere_nom?.toLowerCase().includes(q)
    return matchSearch
  })

  const stats = {
    total: filtered.length,
    justifiees: filtered.filter(a => a.justifiee).length,
    injustifiees: filtered.filter(a => !a.justifiee).length,
  }

  return (
    <div>
      <PageHeader title="Absences" subtitle={`${stats.total} absence(s) enregistrée(s)`}
        action={canWrite && <button onClick={openCreate} className="btn-primary"><Plus size={16} /> Enregistrer une absence</button>} />

      {/* Stats rapides */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="card text-center py-4">
          <p className="text-2xl font-display font-bold text-ink-900">{stats.total}</p>
          <p className="text-xs text-ink-400 mt-1">Total absences</p>
        </div>
        <div className="card text-center py-4">
          <p className="text-2xl font-display font-bold text-sage-600">{stats.justifiees}</p>
          <p className="text-xs text-ink-400 mt-1">Justifiées</p>
        </div>
        <div className="card text-center py-4">
          <p className="text-2xl font-display font-bold text-rose-500">{stats.injustifiees}</p>
          <p className="text-xs text-ink-400 mt-1">Non justifiées</p>
        </div>
      </div>

      {/* Filtres */}
      <div className="flex gap-3 mb-6">
        <div className="relative flex-1 max-w-sm">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Rechercher élève…" className="input pl-10" />
        </div>
        <div className="relative">
          <select value={filterClasse} onChange={e => setFilterClasse(e.target.value)} className="input appearance-none pr-8 w-40">
            <option value="">Toutes classes</option>
            {classes.map(c => <option key={c.id} value={c.id}>{c.libelle}</option>)}
          </select>
          <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-400 pointer-events-none" />
        </div>
      </div>

      {loading ? <Spinner /> : (
        <div className="card p-0 overflow-hidden">
          <table className="w-full">
            <thead>
              <tr>{['Élève', 'Matière', 'Date', 'Horaire', 'Statut', 'Motif', ''].map(h => <th key={h} className="table-header text-left">{h}</th>)}</tr>
            </thead>
            <tbody>
              {filtered.length === 0
                ? <tr><td colSpan={7} className="table-cell text-center text-ink-400 py-8">Aucune absence enregistrée</td></tr>
                : filtered.map(a => (
                  <tr key={a.id} className="hover:bg-ink-50/40 transition-colors">
                    <td className="table-cell">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-lg bg-ink-100 flex items-center justify-center text-ink-600 font-bold text-xs">{a.eleve_nom?.[0]}</div>
                        <span className="text-sm font-medium text-ink-800">{a.eleve_nom}</span>
                      </div>
                    </td>
                    <td className="table-cell text-ink-500 text-sm">{a.matiere_nom || '—'}</td>
                    <td className="table-cell text-ink-500 text-sm">{new Date(a.date_absence).toLocaleDateString('fr-FR')}</td>
                    <td className="table-cell text-ink-400 text-xs font-mono">
                      {a.heure_debut && a.heure_fin ? `${a.heure_debut?.substring(0,5)} – ${a.heure_fin?.substring(0,5)}` : '—'}
                    </td>
                    <td className="table-cell">
                      {a.justifiee
                        ? <span className="badge badge-success flex items-center gap-1 w-fit"><CheckCircle size={11} /> Justifiée</span>
                        : <span className="badge badge-danger flex items-center gap-1 w-fit"><XCircle size={11} /> Non justifiée</span>
                      }
                    </td>
                    <td className="table-cell text-ink-400 text-sm max-w-[150px] truncate">{a.motif || '—'}</td>
                    <td className="table-cell">
                      {canWrite && (
                        <div className="flex items-center gap-1">
                          <button onClick={() => openEdit(a)} className="w-8 h-8 rounded-lg hover:bg-ink-100 flex items-center justify-center text-ink-400 hover:text-ink-700"><Pencil size={14} /></button>
                          <button onClick={() => setConfirm(a)} className="w-8 h-8 rounded-lg hover:bg-rose-50 flex items-center justify-center text-ink-400 hover:text-rose-500"><Trash2 size={14} /></button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              }
            </tbody>
          </table>
        </div>
      )}

      <Modal open={modal} onClose={() => setModal(false)} title={editing ? 'Modifier l\'absence' : 'Enregistrer une absence'} size="md">
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && <p className="text-sm text-rose-500 bg-rose-50 px-3 py-2 rounded-lg">{error}</p>}
          {!editing && (
            <>
              <div><label className="label">Élève</label>
                <select className="input" style={{padding:"5px 10px",fontSize:"12px"}} required value={form.id_eleve} onChange={e => setForm({...form, id_eleve: e.target.value})}>
                  <option value="">— Sélectionner —</option>
                  {eleves.map(e => <option key={e.id} value={e.id}>{e.prenoms} {e.nom}</option>)}
                </select>
              </div>
              <div><label className="label">Matière</label>
                <select className="input" style={{padding:"5px 10px",fontSize:"12px"}} value={form.id_matiere} onChange={e => setForm({...form, id_matiere: e.target.value})}>
                  <option value="">— Aucune —</option>
                  {matieres.map(m => <option key={m.id} value={m.id}>{m.nom}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div><label className="label">Date</label><input type="date" className="input" style={{padding:"5px 10px",fontSize:"12px"}} required value={form.date_absence} onChange={e => setForm({...form, date_absence: e.target.value})} /></div>
                <div><label className="label">Heure début</label><input type="time" className="input" style={{padding:"5px 10px",fontSize:"12px"}} value={form.heure_debut} onChange={e => setForm({...form, heure_debut: e.target.value})} /></div>
                <div><label className="label">Heure fin</label><input type="time" className="input" style={{padding:"5px 10px",fontSize:"12px"}} value={form.heure_fin} onChange={e => setForm({...form, heure_fin: e.target.value})} /></div>
              </div>
            </>
          )}
          <div className="flex items-center gap-3 p-3 bg-ink-50 rounded-xl">
            <input type="checkbox" id="justifiee" className="w-4 h-4 rounded"
              checked={form.justifiee} onChange={e => setForm({...form, justifiee: e.target.checked})} />
            <label htmlFor="justifiee" className="text-sm font-medium text-ink-700 cursor-pointer">Absence justifiée</label>
          </div>
          <div><label className="label">Motif</label>
            <input className="input" style={{padding:"5px 10px",fontSize:"12px"}} placeholder="ex: Maladie, urgence familiale…" value={form.motif} onChange={e => setForm({...form, motif: e.target.value})} /></div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setModal(false)} className="btn-secondary flex-1">Annuler</button>
            <button type="submit" disabled={saving} className="btn-primary flex-1">{saving ? 'Sauvegarde…' : 'Sauvegarder'}</button>
          </div>
        </form>
      </Modal>

      <ConfirmModal open={!!confirm} onClose={() => setConfirm(null)} onConfirm={() => handleDelete(confirm)}
        title="Supprimer l'absence" message={`Supprimer l'absence de ${confirm?.eleve_nom} ?`} />
    </div>
  )
}
