import { useEffect, useState } from 'react'
import { utilisateurAPI, classeAPI } from '../services/api'
import { useAuth } from '../context/AuthContext'
import PageHeader from '../components/PageHeader'
import Modal from '../components/Modal'
import ConfirmModal from '../components/ConfirmModal'
import Spinner from '../components/Spinner'
import PhotoUploader from '../components/PhotoUploader'
import CarteIdentiteModal from '../components/CarteIdentiteModal'
import { toast } from '../components/Toast'
import { Plus, Pencil, Trash2, Search, CreditCard } from 'lucide-react'
import api from '../services/api'

const EMPTY = { nom: '', prenoms: '', email: '', password: '', role: 'eleve', sexe: 'M', id_classe: '', date_naissance: '', lieu_naissance: '', numero_tel: '', numero_pere: '', email_pere: '', adress: '' }
const inp = { width: '100%', padding: '5px 10px', fontSize: '12px', border: '1px solid #c7d6fe', borderRadius: '8px', background: '#f0f4ff', color: '#1c1f4d', outline: 'none', boxSizing: 'border-box' }
function FL({ label, children }) {
  return <div><label style={{ display: 'block', fontSize: '10px', fontWeight: '600', color: '#6070f0', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '3px' }}>{label}</label>{children}</div>
}

export default function ElevesPage() {
  const { isAdmin } = useAuth()
  const [eleves, setEleves]       = useState([])
  const [classes, setClasses]     = useState([])
  const [loading, setLoading]     = useState(true)
  const [search, setSearch]       = useState('')
  const [modal, setModal]         = useState(false)
  const [confirm, setConfirm]     = useState(null)
  const [editing, setEditing]     = useState(null)
  const [form, setForm]           = useState(EMPTY)
  const [saving, setSaving]       = useState(false)
  const [error, setError]         = useState('')
  const [carteUser, setCarteUser] = useState(null)
  const [photoFile, setPhotoFile] = useState(null)  // photo en attente (mode création)

  const load = () => {
    setLoading(true)
    Promise.all([utilisateurAPI.getAll('eleve'), classeAPI.getAll()])
      .then(([e, c]) => { setEleves(e.data.data); setClasses(c.data.data) })
      .finally(() => setLoading(false))
  }
  useEffect(() => { load() }, [])

  const openCreate = () => {
    setEditing(null); setForm(EMPTY)
    setError(''); setPhotoFile(null); setModal(true)
  }
  const openEdit = (u) => {
    setEditing(u)
    setForm({ nom: u.nom, prenoms: u.prenoms, email: u.email, password: '', role: 'eleve', sexe: u.sexe || 'M', id_classe: u.id_classe || '', date_naissance: u.date_naissance ? u.date_naissance.split('T')[0] : '', lieu_naissance: u.lieu_naissance || '', numero_tel: u.numero_tel || '', numero_pere: u.numero_pere || '', email_pere: u.email_pere || '', adress: u.adress || '' })
    setError(''); setPhotoFile(null); setModal(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault(); setSaving(true); setError('')
    try {
      let newId = null
      if (editing) {
        const { password, ...rest } = form
        await utilisateurAPI.update(editing.id, rest)
      } else {
        const r = await utilisateurAPI.register({ ...form, role: 'eleve' })
        newId = r.data.data?.id
      }

      // Upload photo après création si un fichier a été sélectionné
      if (photoFile && newId) {
        const fd = new FormData()
        fd.append('photo', photoFile)
        await api.post('/upload/photo/' + newId, fd, { headers: { 'Content-Type': 'multipart/form-data' } })
      }

      setModal(false); load()
      toast.success(editing ? 'Eleve modifie !' : 'Eleve ajoute !')
    } catch (err) {
      const msg = err.response && err.response.data ? err.response.data.message : 'Erreur'
      setError(msg); toast.error(msg)
    } finally { setSaving(false) }
  }

  const handleDelete = async (u) => {
    await utilisateurAPI.delete(u.id); load()
    toast.success(u.prenoms + ' ' + u.nom + ' supprime !')
  }

  const filtered = eleves.filter(u => {
    const q = search.toLowerCase()
    return !q || u.nom.toLowerCase().includes(q) || u.prenoms.toLowerCase().includes(q)
  })

  return (
    <div>
      <PageHeader title={'Eleves (' + eleves.length + ')'} subtitle="Liste de tous les eleves"
        action={isAdmin ? <button onClick={openCreate} className="btn-primary"><Plus size={16} /> Ajouter un eleve</button> : null} />

      <div className="relative max-w-sm mb-6">
        <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400" />
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Rechercher..." className="input pl-10" />
      </div>

      {loading ? <Spinner /> : (
        <div className="card p-0 overflow-hidden">
          <table className="w-full">
            <thead><tr>{['Photo', 'Nom', 'Classe', 'Date naissance', 'Telephone', 'Actions'].map(h => <th key={h} className="table-header text-left">{h}</th>)}</tr></thead>
            <tbody>
              {filtered.length === 0
                ? <tr><td colSpan={6} className="table-cell text-center text-ink-400 py-8">Aucun eleve</td></tr>
                : filtered.map(u => (
                  <tr key={u.id} className="hover:bg-ink-50/40 transition-colors">
                    <td className="table-cell">
                      <div style={{ width: 40, height: 40, borderRadius: 10, background: '#f0f4ff', border: '2px solid #c7d6fe', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        {u.photo ? <img src={'http://localhost:3000' + u.photo} alt="p" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <span style={{ fontSize: 16, fontWeight: 'bold', color: '#6070f0' }}>{u.nom[0]}</span>}
                      </div>
                    </td>
                    <td className="table-cell"><p className="font-medium text-ink-800 text-sm">{u.prenoms} {u.nom}</p><p className="text-xs text-ink-400">{u.email}</p></td>
                    <td className="table-cell"><span className="badge badge-eleve">{u.classe || '—'}</span></td>
                    <td className="table-cell text-ink-500 text-sm">{u.date_naissance ? new Date(u.date_naissance).toLocaleDateString('fr-FR') : '—'}</td>
                    <td className="table-cell text-ink-500 text-sm">{u.numero_tel || '—'}</td>
                    <td className="table-cell">
                      <div className="flex items-center gap-1">
                        <button onClick={() => setCarteUser(u)} className="w-8 h-8 rounded-lg hover:bg-ink-100 flex items-center justify-center text-ink-400 hover:text-ink-600" title="Carte"><CreditCard size={14} /></button>
                        {isAdmin && (
                          <>
                            <button onClick={() => openEdit(u)} className="w-8 h-8 rounded-lg hover:bg-ink-100 flex items-center justify-center text-ink-400 hover:text-ink-700"><Pencil size={14} /></button>
                            <button onClick={() => setConfirm(u)} className="w-8 h-8 rounded-lg hover:bg-rose-50 flex items-center justify-center text-ink-400 hover:text-rose-500"><Trash2 size={14} /></button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              }
            </tbody>
          </table>
        </div>
      )}

      <Modal open={modal} onClose={() => setModal(false)} title={editing ? "Modifier l'eleve" : "Nouvel eleve"} size="xl">
        <form onSubmit={handleSubmit}>
          {error && <p style={{ color: '#e11d48', background: '#fff1f2', padding: '6px 10px', borderRadius: '8px', fontSize: '12px', marginBottom: '10px' }}>{error}</p>}
          <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
            {/* Photo — visible en ajout ET en modification */}
            <PhotoUploader
              user={editing}
              onUpdate={(photo) => {
                if (editing) {
                  setEditing({ ...editing, photo })
                  setEleves(prev => prev.map(e => e.id === editing.id ? { ...e, photo } : e))
                }
              }}
              onFileSelect={(file) => setPhotoFile(file)}
            />
            <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: '8px' }}>
              <FL label="Nom"><input style={inp} required value={form.nom} onChange={e => setForm({ ...form, nom: e.target.value })} /></FL>
              <div style={{ gridColumn: 'span 2' }}><FL label="Prenoms"><input style={inp} required value={form.prenoms} onChange={e => setForm({ ...form, prenoms: e.target.value })} /></FL></div>
              <FL label="Sexe"><select style={inp} value={form.sexe} onChange={e => setForm({ ...form, sexe: e.target.value })}><option value="M">Masculin</option><option value="F">Feminin</option></select></FL>
              <div style={{ gridColumn: 'span 2' }}><FL label="Email"><input type="email" style={inp} required value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} /></FL></div>
              {!editing && <div style={{ gridColumn: 'span 2' }}><FL label="Mot de passe"><input type="password" style={inp} required value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} /></FL></div>}
              <FL label="Classe"><select style={inp} value={form.id_classe} onChange={e => setForm({ ...form, id_classe: e.target.value })}><option value="">Aucune</option>{classes.map(c => <option key={c.id} value={c.id}>{c.libelle}</option>)}</select></FL>
              <FL label="Date naissance"><input type="date" style={inp} value={form.date_naissance} onChange={e => setForm({ ...form, date_naissance: e.target.value })} /></FL>
              <div style={{ gridColumn: 'span 2' }}><FL label="Lieu naissance"><input style={inp} value={form.lieu_naissance} onChange={e => setForm({ ...form, lieu_naissance: e.target.value })} /></FL></div>
              <FL label="Telephone"><input style={inp} value={form.numero_tel} onChange={e => setForm({ ...form, numero_tel: e.target.value })} /></FL>
              <FL label="Tel. pere"><input style={inp} value={form.numero_pere} onChange={e => setForm({ ...form, numero_pere: e.target.value })} /></FL>
              <div style={{ gridColumn: 'span 2' }}><FL label="Email pere"><input type="email" style={inp} value={form.email_pere} onChange={e => setForm({ ...form, email_pere: e.target.value })} /></FL></div>
              <div style={{ gridColumn: 'span 4' }}><FL label="Adresse"><input style={inp} value={form.adress} onChange={e => setForm({ ...form, adress: e.target.value })} /></FL></div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '10px', marginTop: '12px' }}>
            <button type="button" onClick={() => setModal(false)} className="btn-secondary" style={{ flex: 1 }}>Annuler</button>
            <button type="submit" disabled={saving} className="btn-primary" style={{ flex: 1 }}>{saving ? 'Sauvegarde...' : 'Sauvegarder'}</button>
          </div>
        </form>
      </Modal>

      <CarteIdentiteModal user={carteUser} open={!!carteUser} onClose={() => setCarteUser(null)} />
      <ConfirmModal open={!!confirm} onClose={() => setConfirm(null)} onConfirm={() => handleDelete(confirm)} title="Supprimer l'eleve" message={'Supprimer ' + (confirm ? confirm.prenoms + ' ' + confirm.nom : '') + ' ?'} />
    </div>
  )
}
