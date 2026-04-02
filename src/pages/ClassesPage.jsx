import { useEffect, useState } from 'react'
import { classeAPI } from '../services/api'
import { useAuth } from '../context/AuthContext'
import PageHeader from '../components/PageHeader'
import Modal from '../components/Modal'
import ConfirmModal from '../components/ConfirmModal'
import Spinner from '../components/Spinner'
import { toast } from '../components/Toast'
import { Plus, Pencil, Trash2, School } from 'lucide-react'

export default function ClassesPage() {
  const { isAdmin } = useAuth()
  const [classes, setClasses] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal]     = useState(false)
  const [confirm, setConfirm] = useState(null)
  const [editing, setEditing] = useState(null)
  const [libelle, setLibelle] = useState('')
  const [saving, setSaving]   = useState(false)
  const [error, setError]     = useState('')

  const load = () => { setLoading(true); classeAPI.getAll().then(r => setClasses(r.data.data)).finally(() => setLoading(false)) }
  useEffect(() => { load() }, [])

  const openCreate = () => { setEditing(null); setLibelle(''); setError(''); setModal(true) }
  const openEdit   = (c) => { setEditing(c); setLibelle(c.libelle); setError(''); setModal(true) }

  const handleSubmit = async (e) => {
    e.preventDefault(); setSaving(true); setError('')
    try {
      if (editing) await classeAPI.update(editing.id, { libelle })
      else await classeAPI.create({ libelle })
      setModal(false); load()
      toast.success(editing ? `Classe "${libelle}" modifiée !` : `Classe "${libelle}" créée !`)
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur')
      toast.error(err.response?.data?.message || 'Erreur')
    } finally { setSaving(false) }
  }

  const handleDelete = async (c) => {
    await classeAPI.delete(c.id); load()
    toast.success(`Classe "${c.libelle}" supprimée !`)
  }

  return (
    <div>
      <PageHeader title="Classes" subtitle={`${classes.length} classe(s)`}
        action={isAdmin && <button onClick={openCreate} className="btn-primary"><Plus size={16} /> Nouvelle classe</button>} />

      {loading ? <Spinner /> : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {classes.map(c => (
            <div key={c.id} className="card card-hover group">
              <div className="flex items-start justify-between">
                <div className="w-10 h-10 rounded-xl bg-ink-100 flex items-center justify-center text-ink-600 mb-3">
                  <School size={20} />
                </div>
                {isAdmin && (
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => openEdit(c)} className="w-7 h-7 rounded-lg hover:bg-ink-100 flex items-center justify-center text-ink-400 hover:text-ink-700"><Pencil size={13} /></button>
                    <button onClick={() => setConfirm(c)} className="w-7 h-7 rounded-lg hover:bg-rose-50 flex items-center justify-center text-ink-400 hover:text-rose-500"><Trash2 size={13} /></button>
                  </div>
                )}
              </div>
              <p className="font-display text-2xl font-bold text-ink-900">{c.libelle}</p>
              <p className="text-xs text-ink-400 mt-1">ID #{c.id}</p>
            </div>
          ))}
        </div>
      )}

      <Modal open={modal} onClose={() => setModal(false)} title={editing ? 'Modifier la classe' : 'Nouvelle classe'} size="sm">
        <form onSubmit={handleSubmit} className="space-y-2">
          {error && <p className="text-sm text-rose-500 bg-rose-50 px-3 py-2 rounded-lg">{error}</p>}
          <div><label className="label">Libellé</label>
            <input className="input" required placeholder="ex: CP, CE1, CM2…" value={libelle} onChange={e => setLibelle(e.target.value)} /></div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setModal(false)} className="btn-secondary flex-1">Annuler</button>
            <button type="submit" disabled={saving} className="btn-primary flex-1">{saving ? 'Sauvegarde…' : 'Sauvegarder'}</button>
          </div>
        </form>
      </Modal>

      <ConfirmModal open={!!confirm} onClose={() => setConfirm(null)}
        onConfirm={() => handleDelete(confirm)}
        title="Supprimer la classe"
        message={`Supprimer la classe "${confirm?.libelle}" ? Les élèves et matières associés seront affectés.`} />
    </div>
  )
}
