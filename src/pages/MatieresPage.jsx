import { useEffect, useState } from 'react'
import { matiereAPI, classeAPI } from '../services/api'
import { useAuth } from '../context/AuthContext'
import PageHeader from '../components/PageHeader'
import Modal from '../components/Modal'
import ConfirmModal from '../components/ConfirmModal'
import Spinner from '../components/Spinner'
import { toast } from '../components/Toast'
import { Plus, Pencil, Trash2, BookMarked } from 'lucide-react'

const EMPTY = { nom: '', id_classe: '' }

export default function MatieresPage() {
  const { isAdmin } = useAuth()
  const [matieres, setMatieres] = useState([])
  const [classes, setClasses]   = useState([])
  const [loading, setLoading]   = useState(true)
  const [modal, setModal]       = useState(false)
  const [confirm, setConfirm]   = useState(null)
  const [editing, setEditing]   = useState(null)
  const [form, setForm]         = useState(EMPTY)
  const [saving, setSaving]     = useState(false)
  const [error, setError]       = useState('')

  const load = () => {
    setLoading(true)
    Promise.all([matiereAPI.getAll(), classeAPI.getAll()])
      .then(([m, c]) => { setMatieres(m.data.data); setClasses(c.data.data) })
      .finally(() => setLoading(false))
  }
  useEffect(() => { load() }, [])

  const openCreate = () => { setEditing(null); setForm(EMPTY); setError(''); setModal(true) }
  const openEdit   = (m) => { setEditing(m); setForm({ nom: m.nom, id_classe: m.id_classe }); setError(''); setModal(true) }

  const handleSubmit = async (e) => {
    e.preventDefault(); setSaving(true); setError('')
    try {
      if (editing) await matiereAPI.update(editing.id, form)
      else await matiereAPI.create(form)
      setModal(false); load()
      toast.success(editing ? 'Matière modifiée !' : 'Matière créée !')
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur')
      toast.error(err.response?.data?.message || 'Erreur')
    } finally { setSaving(false) }
  }

  const handleDelete = async (m) => {
    await matiereAPI.delete(m.id); load()
    toast.success(`Matière "${m.nom}" supprimée !`)
  }

  const grouped    = classes.map(c => ({ ...c, matieres: matieres.filter(m => m.id_classe === c.id) })).filter(c => c.matieres.length > 0)
  const sans_classe = matieres.filter(m => !m.id_classe)
  const colors = ['bg-ink-100 text-ink-600', 'bg-sage-100 text-sage-600', 'bg-amber-100 text-amber-600', 'bg-rose-100 text-rose-600']

  return (
    <div>
      <PageHeader title="Matières" subtitle={`${matieres.length} matière(s)`}
        action={isAdmin && <button onClick={openCreate} className="btn-primary"><Plus size={16} /> Nouvelle matière</button>} />

      {loading ? <Spinner /> : (
        <div className="space-y-6">
          {grouped.map((c, ci) => (
            <div key={c.id}>
              <h3 className="text-xs font-semibold text-ink-400 uppercase tracking-wider mb-3">Classe {c.libelle}</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                {c.matieres.map(m => (
                  <div key={m.id} className="card card-hover group py-4">
                    <div className="flex items-start justify-between mb-3">
                      <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${colors[ci % colors.length]}`}><BookMarked size={16} /></div>
                      {isAdmin && (
                        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button onClick={() => openEdit(m)} className="w-7 h-7 rounded-lg hover:bg-ink-100 flex items-center justify-center text-ink-400 hover:text-ink-700"><Pencil size={13} /></button>
                          <button onClick={() => setConfirm(m)} className="w-7 h-7 rounded-lg hover:bg-rose-50 flex items-center justify-center text-ink-400 hover:text-rose-500"><Trash2 size={13} /></button>
                        </div>
                      )}
                    </div>
                    <p className="font-medium text-ink-800 text-sm">{m.nom}</p>
                  </div>
                ))}
              </div>
            </div>
          ))}
          {sans_classe.length > 0 && (
            <div>
              <h3 className="text-xs font-semibold text-ink-400 uppercase tracking-wider mb-3">Sans classe</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                {sans_classe.map(m => (
                  <div key={m.id} className="card group py-4">
                    <div className="flex items-start justify-between mb-3">
                      <div className="w-9 h-9 rounded-xl bg-ink-100 flex items-center justify-center text-ink-400"><BookMarked size={16} /></div>
                      {isAdmin && (
                        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button onClick={() => openEdit(m)} className="w-7 h-7 rounded-lg hover:bg-ink-100 flex items-center justify-center text-ink-400 hover:text-ink-700"><Pencil size={13} /></button>
                          <button onClick={() => setConfirm(m)} className="w-7 h-7 rounded-lg hover:bg-rose-50 flex items-center justify-center text-ink-400 hover:text-rose-500"><Trash2 size={13} /></button>
                        </div>
                      )}
                    </div>
                    <p className="font-medium text-ink-800 text-sm">{m.nom}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      <Modal open={modal} onClose={() => setModal(false)} title={editing ? 'Modifier la matière' : 'Nouvelle matière'} size="sm">
        <form onSubmit={handleSubmit} className="space-y-2">
          {error && <p className="text-sm text-rose-500 bg-rose-50 px-3 py-2 rounded-lg">{error}</p>}
          <div><label className="label">Nom</label>
            <input className="input" required placeholder="ex: Mathématiques, Français…" value={form.nom} onChange={e => setForm({...form, nom: e.target.value})} /></div>
          <div><label className="label">Classe</label>
            <select className="input" required value={form.id_classe} onChange={e => setForm({...form, id_classe: e.target.value})}>
              <option value="">— Sélectionner —</option>
              {classes.map(c => <option key={c.id} value={c.id}>{c.libelle}</option>)}
            </select></div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setModal(false)} className="btn-secondary flex-1">Annuler</button>
            <button type="submit" disabled={saving} className="btn-primary flex-1">{saving ? 'Sauvegarde…' : 'Sauvegarder'}</button>
          </div>
        </form>
      </Modal>

      <ConfirmModal open={!!confirm} onClose={() => setConfirm(null)}
        onConfirm={() => handleDelete(confirm)}
        title="Supprimer la matière"
        message={`Supprimer "${confirm?.nom}" ? Toutes les notes associées seront aussi supprimées.`} />
    </div>
  )
}
