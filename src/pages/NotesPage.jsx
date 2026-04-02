import { useEffect, useState } from 'react'
import { noteAPI, utilisateurAPI, matiereAPI, classeAPI, trimestreAPI } from '../services/api'
import { useAuth } from '../context/AuthContext'
import PageHeader from '../components/PageHeader'
import Modal from '../components/Modal'
import ConfirmModal from '../components/ConfirmModal'
import Spinner from '../components/Spinner'
import { toast } from '../components/Toast'
import { Plus, Pencil, Trash2, Search, Filter, ChevronLeft, ChevronRight, ChevronDown } from 'lucide-react'

const EMPTY = { valeur: '', id_utilisateur: '', id_matiere: '', id_trimestre: '' }
const PER_PAGE = 15

// Validation
function validateNote(form) {
  const errors = {}
  if (!form.id_utilisateur) errors.id_utilisateur = 'Veuillez sélectionner un élève'
  if (!form.id_matiere)     errors.id_matiere     = 'Veuillez sélectionner une matière'
  if (form.valeur === '')   errors.valeur          = 'La note est obligatoire'
  const v = parseFloat(form.valeur)
  if (isNaN(v) || v < 0 || v > 20) errors.valeur = 'La note doit être entre 0 et 20'
  return errors
}

function NoteChip({ valeur }) {
  const v = parseFloat(valeur)
  if (v >= 16) return <span className="font-mono font-semibold text-ink-600 bg-ink-50 px-2.5 py-1 rounded-lg text-sm border border-ink-200">{valeur}/20</span>
  if (v >= 14) return <span className="font-mono font-semibold text-sage-600 bg-sage-50 px-2.5 py-1 rounded-lg text-sm border border-sage-200">{valeur}/20</span>
  if (v >= 10) return <span className="font-mono font-semibold text-amber-600 bg-amber-50 px-2.5 py-1 rounded-lg text-sm border border-amber-200">{valeur}/20</span>
  return <span className="font-mono font-semibold text-rose-500 bg-rose-50 px-2.5 py-1 rounded-lg text-sm border border-rose-200">{valeur}/20</span>
}

export default function NotesPage() {
  const { isAdmin, isProf } = useAuth()
  const canWrite = isAdmin || isProf

  const [notes, setNotes]         = useState([])
  const [eleves, setEleves]       = useState([])
  const [matieres, setMatieres]   = useState([])
  const [classes, setClasses]     = useState([])
  const [trimestres, setTrimestres] = useState([])
  const [loading, setLoading]     = useState(true)

  // Filtres
  const [search, setSearch]           = useState('')
  const [filterClasse, setFilterClasse] = useState('')
  const [filterMatiere, setFilterMatiere] = useState('')
  const [filterTrimestre, setFilterTrimestre] = useState('')
  const [filterTranche, setFilterTranche] = useState('')
  const [page, setPage]             = useState(1)

  // Modal
  const [modal, setModal]   = useState(false)
  const [confirm, setConfirm] = useState(null)
  const [editing, setEditing] = useState(null)
  const [form, setForm]     = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)

  const load = () => {
    setLoading(true)
    Promise.all([
      noteAPI.getAll(),
      utilisateurAPI.getAll('eleve'),
      matiereAPI.getAll(),
      classeAPI.getAll(),
      trimestreAPI.getAll(),
    ]).then(([n, u, m, c, t]) => {
      setNotes(n.data.data)
      setEleves(u.data.data)
      setMatieres(m.data.data)
      setClasses(c.data.data)
      setTrimestres(t.data.data)
    }).finally(() => setLoading(false))
  }
  useEffect(() => { load() }, [])

  const openCreate = () => {
    setEditing(null)
    const actif = trimestres.find(t => t.actif)
    setForm({ ...EMPTY, id_trimestre: actif?.id || '' })
    setErrors({}); setModal(true)
  }
  const openEdit = (n) => {
    setEditing(n)
    setForm({ valeur: n.valeur, id_utilisateur: n.id_utilisateur, id_matiere: n.id_matiere, id_trimestre: n.id_trimestre || '' })
    setErrors({}); setModal(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const errs = validateNote(form)
    if (Object.keys(errs).length > 0) { setErrors(errs); return }
    setSaving(true)
    try {
      if (editing) await noteAPI.update(editing.id, { valeur: form.valeur, id_trimestre: form.id_trimestre || null })
      else await noteAPI.create({ ...form, id_trimestre: form.id_trimestre || null })
      setModal(false); load()
      toast.success(editing ? 'Note modifiée !' : 'Note ajoutée !')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Erreur')
    } finally { setSaving(false) }
  }

  const handleDelete = async (id) => {
    await noteAPI.delete(id); load()
    toast.success('Note supprimée !')
  }

  // Filtrage avancé
  const filtered = notes.filter(n => {
    const q = search.toLowerCase()
    const matchSearch   = !q || n.eleve?.toLowerCase().includes(q) || n.matiere?.toLowerCase().includes(q)
    const matchMatiere  = !filterMatiere || String(n.id_matiere) === filterMatiere
    const matchTrimestre = !filterTrimestre || String(n.id_trimestre) === filterTrimestre
    const matchTranche  = !filterTranche || (() => {
      const v = parseFloat(n.valeur)
      if (filterTranche === '0-10')  return v < 10
      if (filterTranche === '10-14') return v >= 10 && v < 14
      if (filterTranche === '14-20') return v >= 14
      return true
    })()
    return matchSearch && matchMatiere && matchTrimestre && matchTranche
  })

  const totalPages = Math.ceil(filtered.length / PER_PAGE)
  const paginated  = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE)

  const stats = {
    total: filtered.length,
    moyenne: filtered.length ? (filtered.reduce((s, n) => s + parseFloat(n.valeur), 0) / filtered.length).toFixed(2) : '—',
    max: filtered.length ? Math.max(...filtered.map(n => parseFloat(n.valeur))) : '—',
    min: filtered.length ? Math.min(...filtered.map(n => parseFloat(n.valeur))) : '—',
  }

  const resetFilters = () => { setSearch(''); setFilterClasse(''); setFilterMatiere(''); setFilterTrimestre(''); setFilterTranche(''); setPage(1) }

  return (
    <div>
      <PageHeader title="Notes" subtitle={`${filtered.length} note(s) filtrée(s)`}
        action={canWrite && <button onClick={openCreate} className="btn-primary"><Plus size={16} /> Ajouter une note</button>} />

      {/* Stats rapides */}
      <div className="grid grid-cols-4 gap-3 mb-6">
        {[['Total', stats.total, 'text-ink-700'], ['Moyenne', `${stats.moyenne}/20`, 'text-ink-700'],
          ['Max', `${stats.max}/20`, 'text-sage-600'], ['Min', `${stats.min}/20`, 'text-rose-500']].map(([l, v, c]) => (
          <div key={l} className="card py-3 text-center">
            <p className={`text-xl font-display font-bold ${c}`}>{v}</p>
            <p className="text-xs text-ink-400 mt-0.5">{l}</p>
          </div>
        ))}
      </div>

      {/* Filtres */}
      <div className="flex gap-2 mb-6 flex-wrap">
        <div className="relative flex-1 min-w-48">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
          <input value={search} onChange={e => { setSearch(e.target.value); setPage(1) }}
            placeholder="Rechercher…" className="input pl-9 text-sm py-2" />
        </div>
        <select value={filterMatiere} onChange={e => { setFilterMatiere(e.target.value); setPage(1) }} className="input text-sm py-2 w-36 appearance-none">
          <option value="">Toutes matières</option>
          {matieres.map(m => <option key={m.id} value={m.id}>{m.nom}</option>)}
        </select>
        <select value={filterTrimestre} onChange={e => { setFilterTrimestre(e.target.value); setPage(1) }} className="input text-sm py-2 w-40 appearance-none">
          <option value="">Tous trimestres</option>
          {trimestres.map(t => <option key={t.id} value={t.id}>{t.libelle}</option>)}
        </select>
        <select value={filterTranche} onChange={e => { setFilterTranche(e.target.value); setPage(1) }} className="input text-sm py-2 w-36 appearance-none">
          <option value="">Toutes notes</option>
          <option value="0-10">Insuffisant (0-10)</option>
          <option value="10-14">Passable (10-14)</option>
          <option value="14-20">Bien (14-20)</option>
        </select>
        {(search || filterMatiere || filterTrimestre || filterTranche) && (
          <button onClick={resetFilters} className="btn-secondary text-sm py-2">Réinitialiser</button>
        )}
      </div>

      {loading ? <Spinner /> : (
        <div className="card p-0 overflow-hidden">
          <table className="w-full">
            <thead>
              <tr>{['#', 'Élève', 'Matière', 'Trimestre', 'Note', ''].map(h => <th key={h} className="table-header text-left">{h}</th>)}</tr>
            </thead>
            <tbody>
              {paginated.length === 0
                ? <tr><td colSpan={6} className="table-cell text-center text-ink-400 py-8">Aucune note trouvée</td></tr>
                : paginated.map(n => (
                  <tr key={n.id} className="hover:bg-ink-50/40 transition-colors">
                    <td className="table-cell text-ink-400 font-mono text-xs">#{n.id}</td>
                    <td className="table-cell font-medium text-ink-800">{n.eleve}</td>
                    <td className="table-cell text-ink-500">{n.matiere}</td>
                    <td className="table-cell">
                      {n.id_trimestre
                        ? <span className="badge bg-ink-100 text-ink-600 text-xs">{trimestres.find(t => t.id === n.id_trimestre)?.numero}ème T.</span>
                        : <span className="text-ink-300 text-xs">—</span>
                      }
                    </td>
                    <td className="table-cell"><NoteChip valeur={n.valeur} /></td>
                    <td className="table-cell">
                      {canWrite && (
                        <div className="flex items-center gap-1">
                          <button onClick={() => openEdit(n)} className="w-8 h-8 rounded-lg hover:bg-ink-100 flex items-center justify-center text-ink-400 hover:text-ink-700"><Pencil size={14} /></button>
                          {isAdmin && <button onClick={() => setConfirm(n.id)} className="w-8 h-8 rounded-lg hover:bg-rose-50 flex items-center justify-center text-ink-400 hover:text-rose-500"><Trash2 size={14} /></button>}
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              }
            </tbody>
          </table>
          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between px-4 py-3 border-t border-ink-100">
              <p className="text-xs text-ink-400">Page {page} sur {totalPages} — {filtered.length} résultats</p>
              <div className="flex gap-2">
                <button onClick={() => setPage(p => Math.max(1, p-1))} disabled={page === 1}
                  className="w-8 h-8 rounded-lg border border-ink-200 flex items-center justify-center text-ink-500 hover:bg-ink-50 disabled:opacity-40"><ChevronLeft size={14} /></button>
                <button onClick={() => setPage(p => Math.min(totalPages, p+1))} disabled={page === totalPages}
                  className="w-8 h-8 rounded-lg border border-ink-200 flex items-center justify-center text-ink-500 hover:bg-ink-50 disabled:opacity-40"><ChevronRight size={14} /></button>
              </div>
            </div>
          )}
        </div>
      )}

      <Modal open={modal} onClose={() => setModal(false)} title={editing ? 'Modifier la note' : 'Ajouter une note'} size="md">
        <form onSubmit={handleSubmit} className="space-y-4">
          {!editing && (
            <>
              <div>
                <label className="label">Élève <span className="text-rose-400">*</span></label>
                <select className={`input ${errors.id_utilisateur ? 'border-rose-400 ring-1 ring-rose-400' : ''}`} required
                  value={form.id_utilisateur} onChange={e => { setForm({...form, id_utilisateur: e.target.value}); setErrors({...errors, id_utilisateur: ''}) }}>
                  <option value="">— Sélectionner un élève —</option>
                  {eleves.map(e => <option key={e.id} value={e.id}>{e.prenoms} {e.nom}</option>)}
                </select>
                {errors.id_utilisateur && <p className="text-xs text-rose-500 mt-1">{errors.id_utilisateur}</p>}
              </div>
              <div>
                <label className="label">Matière <span className="text-rose-400">*</span></label>
                <select className={`input ${errors.id_matiere ? 'border-rose-400 ring-1 ring-rose-400' : ''}`} required
                  value={form.id_matiere} onChange={e => { setForm({...form, id_matiere: e.target.value}); setErrors({...errors, id_matiere: ''}) }}>
                  <option value="">— Sélectionner une matière —</option>
                  {matieres.map(m => <option key={m.id} value={m.id}>{m.nom} ({m.classe})</option>)}
                </select>
                {errors.id_matiere && <p className="text-xs text-rose-500 mt-1">{errors.id_matiere}</p>}
              </div>
            </>
          )}
          <div>
            <label className="label">Trimestre</label>
            <select className="input" style={{padding:"5px 10px",fontSize:"12px"}} value={form.id_trimestre} onChange={e => setForm({...form, id_trimestre: e.target.value})}>
              <option value="">— Sans trimestre —</option>
              {trimestres.map(t => <option key={t.id} value={t.id}>{t.libelle} {t.actif ? '✓' : ''}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Note (0 – 20) <span className="text-rose-400">*</span></label>
            <input type="number" step="0.25" min="0" max="20"
              className={`input ${errors.valeur ? 'border-rose-400 ring-1 ring-rose-400' : ''}`} required
              value={form.valeur} onChange={e => { setForm({...form, valeur: e.target.value}); setErrors({...errors, valeur: ''}) }} />
            {errors.valeur && <p className="text-xs text-rose-500 mt-1">{errors.valeur}</p>}
            {form.valeur !== '' && !isNaN(parseFloat(form.valeur)) && (
              <div className="mt-2">
                <NoteChip valeur={parseFloat(form.valeur).toFixed(2)} />
              </div>
            )}
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setModal(false)} className="btn-secondary flex-1">Annuler</button>
            <button type="submit" disabled={saving} className="btn-primary flex-1">{saving ? 'Sauvegarde…' : 'Sauvegarder'}</button>
          </div>
        </form>
      </Modal>

      <ConfirmModal open={!!confirm} onClose={() => setConfirm(null)} onConfirm={() => handleDelete(confirm)}
        title="Supprimer la note" message="Cette note sera définitivement supprimée." />
    </div>
  )
}
