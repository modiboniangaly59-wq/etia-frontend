import { useEffect, useState } from 'react'
import { trimestreAPI } from '../services/api'
import { useAuth } from '../context/AuthContext'
import PageHeader from '../components/PageHeader'
import Modal from '../components/Modal'
import ConfirmModal from '../components/ConfirmModal'
import Spinner from '../components/Spinner'
import { toast } from '../components/Toast'
import { Plus, Pencil, Trash2, CheckCircle, BarChart2, Calendar } from 'lucide-react'

const EMPTY = { libelle: '', numero: 1, annee: new Date().getFullYear(), date_debut: '', date_fin: '' }

export default function TrimestrePage() {
  const { isAdmin } = useAuth()
  const [trimestres, setTrimestres] = useState([])
  const [loading, setLoading]       = useState(true)
  const [modal, setModal]           = useState(false)
  const [confirm, setConfirm]       = useState(null)
  const [editing, setEditing]       = useState(null)
  const [form, setForm]             = useState(EMPTY)
  const [saving, setSaving]         = useState(false)
  const [error, setError]           = useState('')

  const load = () => {
    setLoading(true)
    trimestreAPI.getAll().then(r => setTrimestres(r.data.data)).finally(() => setLoading(false))
  }
  useEffect(() => { load() }, [])

  const openCreate = () => { setEditing(null); setForm(EMPTY); setError(''); setModal(true) }
  const openEdit   = (t) => {
    setEditing(t)
    setForm({
      libelle: t.libelle, numero: t.numero, annee: t.annee,
      date_debut: t.date_debut?.split('T')[0] || '',
      date_fin:   t.date_fin?.split('T')[0]   || '',
    })
    setError(''); setModal(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault(); setSaving(true); setError('')
    try {
      if (editing) await trimestreAPI.update(editing.id, form)
      else await trimestreAPI.create(form)
      setModal(false); load()
      toast.success(editing ? 'Trimestre modifié !' : 'Trimestre créé !')
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur')
      toast.error(err.response?.data?.message || 'Erreur')
    } finally { setSaving(false) }
  }

  const handleSetActif = async (t) => {
    try {
      await trimestreAPI.setActif(t.id); load()
      toast.success(`"${t.libelle}" est maintenant actif !`)
    } catch (err) { toast.error('Erreur') }
  }

  const handleDelete = async (t) => {
    await trimestreAPI.delete(t.id); load()
    toast.success('Trimestre supprimé !')
  }

  const numLabels = { 1: '1er', 2: '2ème', 3: '3ème' }
  const numColors = {
    1: 'bg-ink-100 text-ink-600 border-ink-200',
    2: 'bg-amber-100 text-amber-600 border-amber-200',
    3: 'bg-sage-100 text-sage-600 border-sage-200',
  }

  return (
    <div>
      <PageHeader title="Trimestres" subtitle="Gestion des périodes scolaires"
        action={isAdmin && <button onClick={openCreate} className="btn-primary"><Plus size={16} /> Nouveau trimestre</button>} />

      {loading ? <Spinner /> : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {trimestres.map(t => (
            <div key={t.id} className={`card card-hover border-2 ${t.actif ? 'border-ink-400 shadow-glow' : 'border-transparent'}`}>
              {/* Badge actif */}
              {t.actif && (
                <div className="flex items-center gap-1.5 text-xs font-semibold text-ink-600 bg-ink-50 px-2.5 py-1 rounded-lg w-fit mb-3">
                  <CheckCircle size={13} /> En cours
                </div>
              )}
              {/* Numéro */}
              <div className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-sm font-bold mb-3 ${numColors[t.numero]}`}>
                <Calendar size={14} /> {numLabels[t.numero]} Trimestre
              </div>
              <h3 className="font-display text-lg text-ink-900 mb-1">{t.libelle}</h3>
              <p className="text-xs text-ink-400 mb-4">
                {t.date_debut ? new Date(t.date_debut).toLocaleDateString('fr-FR') : '—'}
                {' → '}
                {t.date_fin   ? new Date(t.date_fin).toLocaleDateString('fr-FR')   : '—'}
              </p>

              {/* Actions */}
              <div className="flex gap-2 flex-wrap">
                {isAdmin && !t.actif && (
                  <button onClick={() => handleSetActif(t)}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-ink-600 text-white text-xs font-medium rounded-lg hover:bg-ink-700 transition-colors">
                    <CheckCircle size={13} /> Activer
                  </button>
                )}
                {isAdmin && (
                  <>
                    <button onClick={() => openEdit(t)}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-ink-50 text-ink-600 text-xs font-medium rounded-lg hover:bg-ink-100 transition-colors border border-ink-200">
                      <Pencil size={13} /> Modifier
                    </button>
                    <button onClick={() => setConfirm(t)}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-rose-50 text-rose-500 text-xs font-medium rounded-lg hover:bg-rose-100 transition-colors border border-rose-200">
                      <Trash2 size={13} /> Supprimer
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
          {trimestres.length === 0 && (
            <div className="col-span-3 text-center text-ink-400 py-12">Aucun trimestre créé</div>
          )}
        </div>
      )}

      <Modal open={modal} onClose={() => setModal(false)}
        title={editing ? 'Modifier le trimestre' : 'Nouveau trimestre'} size="sm">
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && <p className="text-sm text-rose-500 bg-rose-50 px-3 py-2 rounded-lg">{error}</p>}
          <div><label className="label">Libellé</label>
            <input className="input" required placeholder="ex: 1er Trimestre 2024-2025"
              value={form.libelle} onChange={e => setForm({...form, libelle: e.target.value})} /></div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="label">Numéro</label>
              <select className="input" value={form.numero} onChange={e => setForm({...form, numero: e.target.value})}>
                <option value={1}>1er Trimestre</option>
                <option value={2}>2ème Trimestre</option>
                <option value={3}>3ème Trimestre</option>
              </select></div>
            <div><label className="label">Année</label>
              <input type="number" className="input" required value={form.annee}
                onChange={e => setForm({...form, annee: e.target.value})} /></div>
            <div><label className="label">Date début</label>
              <input type="date" className="input" required value={form.date_debut}
                onChange={e => setForm({...form, date_debut: e.target.value})} /></div>
            <div><label className="label">Date fin</label>
              <input type="date" className="input" required value={form.date_fin}
                onChange={e => setForm({...form, date_fin: e.target.value})} /></div>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setModal(false)} className="btn-secondary flex-1">Annuler</button>
            <button type="submit" disabled={saving} className="btn-primary flex-1">{saving ? 'Sauvegarde…' : 'Sauvegarder'}</button>
          </div>
        </form>
      </Modal>

      <ConfirmModal open={!!confirm} onClose={() => setConfirm(null)}
        onConfirm={() => handleDelete(confirm)}
        title="Supprimer le trimestre"
        message={`Supprimer "${confirm?.libelle}" ? Les notes liées perdront leur référence de trimestre.`} />
    </div>
  )
}
