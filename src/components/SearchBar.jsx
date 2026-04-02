import { useState, useRef, useEffect } from 'react'
import { Search, GraduationCap, BookOpen, FileText, School, X,
         Mail, Phone, MapPin, Calendar, Pencil, Trash2, Save, Eye, EyeOff } from 'lucide-react'
import api from '../services/api'
import Modal from './Modal'
import ConfirmModal from './ConfirmModal'
import { toast } from './Toast'
import { classeAPI, matiereAPI } from '../services/api'

export default function SearchBar() {
  const [query, setQuery]     = useState('')
  const [results, setResults] = useState(null)
  const [loading, setLoading] = useState(false)
  const [open, setOpen]       = useState(false)
  const [detail, setDetail]   = useState(null)
  const [editing, setEditing] = useState(false)
  const [form, setForm]       = useState({})
  const [saving, setSaving]   = useState(false)
  const [confirm, setConfirm] = useState(false)
  const [classes, setClasses] = useState([])
  const [matieres, setMatieres] = useState([])
  const ref = useRef(null)

  useEffect(() => {
    const handleClick = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false) }
    document.addEventListener('mousedown', handleClick)
    classeAPI.getAll().then(r => setClasses(r.data.data)).catch(() => {})
    matiereAPI.getAll().then(r => setMatieres(r.data.data)).catch(() => {})
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  useEffect(() => {
    if (query.length < 2) { setResults(null); setOpen(false); return }
    const timeout = setTimeout(async () => {
      setLoading(true)
      try {
        const r = await api.get('/evenements/search', { params: { q: query } })
        setResults(r.data.data); setOpen(true)
      } catch {}
      finally { setLoading(false) }
    }, 300)
    return () => clearTimeout(timeout)
  }, [query])

  const handleSelect = async (type, item) => {
    setOpen(false); setEditing(false)
    try {
      if (type === 'eleve' || type === 'prof' || type === 'admin') {
        const r = await api.get(`/utilisateurs/${item.id}`)
        setDetail({ type, data: r.data.data })
        setForm({
          nom: r.data.data.nom, prenoms: r.data.data.prenoms, email: r.data.data.email,
          numero_tel: r.data.data.numero_tel || '', adress: r.data.data.adress || '',
          id_classe: r.data.data.id_classe || '', sexe: r.data.data.sexe || '',
          date_naissance: r.data.data.date_naissance?.split('T')[0] || '',
          lieu_naissance: r.data.data.lieu_naissance || '',
          numero_pere: r.data.data.numero_pere || '', email_pere: r.data.data.email_pere || '',
          role: r.data.data.role,
        })
      } else if (type === 'note') {
        setDetail({ type, data: item })
        setForm({ valeur: item.valeur })
      } else if (type === 'classe') {
        const r = await api.get(`/utilisateurs/classe/${item.id}`)
        setDetail({ type, data: { classe: item, membres: r.data.data } })
        setForm({ libelle: item.libelle })
      }
    } catch { setDetail({ type, data: item }) }
  }

  // ── Sauvegarder les modifications ────────────
  const handleSave = async () => {
    setSaving(true)
    try {
      if (detail.type === 'eleve' || detail.type === 'prof' || detail.type === 'admin') {
        const { password, ...rest } = form
        await api.put(`/utilisateurs/${detail.data.id}`, rest)
        const r = await api.get(`/utilisateurs/${detail.data.id}`)
        setDetail({ ...detail, data: r.data.data })
        toast.success('Utilisateur modifié avec succès !')
      } else if (detail.type === 'note') {
        await api.put(`/notes/${detail.data.id}`, { valeur: form.valeur })
        setDetail({ ...detail, data: { ...detail.data, valeur: form.valeur } })
        toast.success('Note modifiée avec succès !')
      } else if (detail.type === 'classe') {
        await api.put(`/classes/${detail.data.classe.id}`, { libelle: form.libelle })
        setDetail({ ...detail, data: { ...detail.data, classe: { ...detail.data.classe, libelle: form.libelle } } })
        toast.success('Classe modifiée avec succès !')
      }
      setEditing(false)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Erreur lors de la modification')
    } finally { setSaving(false) }
  }

  // ── Supprimer ─────────────────────────────────
  const handleDelete = async () => {
    try {
      if (detail.type === 'eleve' || detail.type === 'prof' || detail.type === 'admin') {
        await api.delete(`/utilisateurs/${detail.data.id}`)
        toast.success(`${detail.data.prenoms} ${detail.data.nom} supprimé !`)
      } else if (detail.type === 'note') {
        await api.delete(`/notes/${detail.data.id}`)
        toast.success('Note supprimée !')
      } else if (detail.type === 'classe') {
        await api.delete(`/classes/${detail.data.classe.id}`)
        toast.success(`Classe "${detail.data.classe.libelle}" supprimée !`)
      }
      setDetail(null); setConfirm(false)
      setQuery(''); setResults(null)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Erreur lors de la suppression')
    }
  }

  const total = results ? (results.eleves?.length + results.profs?.length + results.notes?.length + results.classes?.length) : 0

  // ── Titre du modal ────────────────────────────
  const modalTitle = () => {
    if (!detail) return ''
    if (detail.type === 'eleve') return `Fiche élève — ${detail.data.prenoms} ${detail.data.nom}`
    if (detail.type === 'prof')  return `Fiche professeur — ${detail.data.prenoms} ${detail.data.nom}`
    if (detail.type === 'admin') return `Administrateur — ${detail.data.prenoms} ${detail.data.nom}`
    if (detail.type === 'note')  return `Note — ${detail.data.eleve}`
    if (detail.type === 'classe') return `Classe ${detail.data.classe?.libelle}`
    return 'Détails'
  }

  return (
    <>
      <div ref={ref} className="relative w-full max-w-md">
        {/* Barre de recherche */}
        <div className="relative">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400" />
          <input value={query} onChange={e => setQuery(e.target.value)}
            onFocus={() => results && setOpen(true)}
            placeholder="Rechercher élève, prof, note, classe…"
            className="w-full pl-10 pr-8 py-2.5 bg-ink-50 border border-ink-200 rounded-xl text-sm
                       text-ink-800 placeholder-ink-400 focus:outline-none focus:ring-2
                       focus:ring-ink-400 focus:border-transparent transition-all" />
          {query && (
            <button onClick={() => { setQuery(''); setResults(null); setOpen(false) }}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-400 hover:text-ink-600">
              <X size={14} />
            </button>
          )}
        </div>

        {/* Dropdown résultats */}
        {open && (
          <div className="absolute top-full mt-2 w-full bg-white rounded-2xl shadow-card-hover border border-ink-100 z-50 overflow-hidden">
            {loading ? (
              <div className="px-4 py-4 text-sm text-ink-400 text-center">Recherche…</div>
            ) : total === 0 ? (
              <div className="px-4 py-4 text-sm text-ink-400 text-center">Aucun résultat pour "<strong>{query}</strong>"</div>
            ) : (
              <div className="max-h-80 overflow-y-auto">
                {results.eleves?.length > 0 && (
                  <div>
                    <div className="px-4 py-2 bg-ink-50 flex items-center gap-2 sticky top-0">
                      <GraduationCap size={13} className="text-ink-500" />
                      <span className="text-xs font-semibold text-ink-500 uppercase tracking-wider">Élèves ({results.eleves.length})</span>
                    </div>
                    {results.eleves.map(e => (
                      <button key={e.id} onClick={() => handleSelect('eleve', e)}
                        className="w-full px-4 py-2.5 text-left hover:bg-ink-50 flex items-center gap-3 transition-colors border-b border-ink-50">
                        <div className="w-8 h-8 rounded-lg bg-ink-100 flex items-center justify-center text-ink-600 font-bold text-sm flex-shrink-0">{e.nom[0]}</div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-ink-800">{e.prenoms} {e.nom}</p>
                          <p className="text-xs text-ink-400 truncate">{e.email}</p>
                        </div>
                        <span className="badge badge-eleve text-xs flex-shrink-0">Élève</span>
                      </button>
                    ))}
                  </div>
                )}
                {results.profs?.length > 0 && (
                  <div>
                    <div className="px-4 py-2 bg-amber-50 flex items-center gap-2 sticky top-0">
                      <BookOpen size={13} className="text-amber-500" />
                      <span className="text-xs font-semibold text-amber-600 uppercase tracking-wider">Professeurs ({results.profs.length})</span>
                    </div>
                    {results.profs.map(p => (
                      <button key={p.id} onClick={() => handleSelect('prof', p)}
                        className="w-full px-4 py-2.5 text-left hover:bg-ink-50 flex items-center gap-3 transition-colors border-b border-ink-50">
                        <div className="w-8 h-8 rounded-lg bg-amber-100 flex items-center justify-center text-amber-600 font-bold text-sm flex-shrink-0">{p.nom[0]}</div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-ink-800">{p.prenoms} {p.nom}</p>
                          <p className="text-xs text-ink-400 truncate">{p.email}</p>
                        </div>
                        <span className="badge badge-prof text-xs flex-shrink-0">Prof</span>
                      </button>
                    ))}
                  </div>
                )}
                {results.notes?.length > 0 && (
                  <div>
                    <div className="px-4 py-2 bg-sage-50 flex items-center gap-2 sticky top-0">
                      <FileText size={13} className="text-sage-500" />
                      <span className="text-xs font-semibold text-sage-600 uppercase tracking-wider">Notes ({results.notes.length})</span>
                    </div>
                    {results.notes.map(n => (
                      <button key={n.id} onClick={() => handleSelect('note', n)}
                        className="w-full px-4 py-2.5 text-left hover:bg-ink-50 flex items-center justify-between transition-colors border-b border-ink-50">
                        <div>
                          <p className="text-sm font-semibold text-ink-800">{n.eleve}</p>
                          <p className="text-xs text-ink-400">{n.matiere}</p>
                        </div>
                        <span className="font-mono font-bold text-ink-700">{n.valeur}/20</span>
                      </button>
                    ))}
                  </div>
                )}
                {results.classes?.length > 0 && (
                  <div>
                    <div className="px-4 py-2 bg-rose-50 flex items-center gap-2 sticky top-0">
                      <School size={13} className="text-rose-500" />
                      <span className="text-xs font-semibold text-rose-600 uppercase tracking-wider">Classes ({results.classes.length})</span>
                    </div>
                    {results.classes.map(c => (
                      <button key={c.id} onClick={() => handleSelect('classe', c)}
                        className="w-full px-4 py-2.5 text-left hover:bg-ink-50 flex items-center gap-3 transition-colors">
                        <div className="w-8 h-8 rounded-lg bg-rose-100 flex items-center justify-center text-rose-600 flex-shrink-0"><School size={14} /></div>
                        <p className="text-sm font-semibold text-ink-800">Classe {c.libelle}</p>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* ── Modal détails + modification ── */}
      <Modal open={!!detail} onClose={() => { setDetail(null); setEditing(false) }}
        title={modalTitle()}
        size={detail?.type === 'classe' ? 'lg' : 'md'}>
        {detail && (
          <div className="space-y-4">

            {/* Boutons d'action */}
            <div className="flex gap-2 justify-end pb-3 border-b border-ink-100">
              {!editing ? (
                <>
                  <button onClick={() => setEditing(true)} className="btn-secondary text-sm py-2 px-4">
                    <Pencil size={14} /> Modifier
                  </button>
                  <button onClick={() => setConfirm(true)} className="btn-danger text-sm py-2 px-4">
                    <Trash2 size={14} /> Supprimer
                  </button>
                </>
              ) : (
                <>
                  <button onClick={() => setEditing(false)} className="btn-secondary text-sm py-2 px-4">
                    <X size={14} /> Annuler
                  </button>
                  <button onClick={handleSave} disabled={saving} className="btn-primary text-sm py-2 px-4">
                    <Save size={14} /> {saving ? 'Sauvegarde…' : 'Sauvegarder'}
                  </button>
                </>
              )}
            </div>

            {/* ─ Utilisateur (élève / prof / admin) ─ */}
            {(detail.type === 'eleve' || detail.type === 'prof' || detail.type === 'admin') && (
              <>
                {!editing ? (
                  // Vue lecture
                  <div className="space-y-1">
                    <div className="flex items-center gap-4 p-4 bg-ink-50 rounded-xl mb-4">
                      <div className={`w-14 h-14 rounded-2xl flex items-center justify-center font-display font-bold text-2xl
                        ${detail.type === 'eleve' ? 'bg-ink-200 text-ink-700' : detail.type === 'prof' ? 'bg-amber-100 text-amber-600' : 'bg-sage-100 text-sage-600'}`}>
                        {detail.data.nom?.[0]?.toUpperCase()}
                      </div>
                      <div>
                        <h3 className="font-display text-xl text-ink-900">{detail.data.prenoms} {detail.data.nom}</h3>
                        <span className={`badge ${detail.type === 'eleve' ? 'badge-eleve' : detail.type === 'prof' ? 'badge-prof' : 'badge-admin'}`}>
                          {detail.type === 'eleve' ? 'Élève' : detail.type === 'prof' ? 'Professeur' : 'Administrateur'}
                        </span>
                      </div>
                    </div>
                    {[
                      [Mail, 'Email', detail.data.email],
                      [Phone, 'Téléphone', detail.data.numero_tel],
                      [MapPin, 'Adresse', detail.data.adress],
                      [School, 'Classe', detail.data.classe],
                      ...(detail.type === 'eleve' ? [
                        [Calendar, 'Date de naissance', detail.data.date_naissance ? new Date(detail.data.date_naissance).toLocaleDateString('fr-FR') : null],
                        [MapPin, 'Lieu de naissance', detail.data.lieu_naissance],
                        [Phone, 'Tél. père', detail.data.numero_pere],
                        [Mail, 'Email père', detail.data.email_pere],
                      ] : []),
                    ].filter(([,, val]) => val).map(([Icon, label, val]) => (
                      <div key={label} className="flex items-center gap-3 py-2.5 border-b border-ink-50 last:border-0">
                        <div className="w-8 h-8 rounded-lg bg-ink-100 flex items-center justify-center text-ink-500 flex-shrink-0"><Icon size={15} /></div>
                        <div>
                          <p className="text-xs text-ink-400">{label}</p>
                          <p className="text-sm font-medium text-ink-800">{val}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  // Vue édition
                  <div className="grid grid-cols-2 gap-3">
                    <div><label className="label">Nom</label><input className="input py-2 text-sm" value={form.nom} onChange={e => setForm({...form, nom: e.target.value})} /></div>
                    <div><label className="label">Prénoms</label><input className="input py-2 text-sm" value={form.prenoms} onChange={e => setForm({...form, prenoms: e.target.value})} /></div>
                    <div className="col-span-2"><label className="label">Email</label><input type="email" className="input py-2 text-sm" value={form.email} onChange={e => setForm({...form, email: e.target.value})} /></div>
                    {detail.type !== 'admin' && (
                      <>
                        <div>
                          <label className="label">Classe</label>
                          <select className="input py-2 text-sm" value={form.id_classe} onChange={e => setForm({...form, id_classe: e.target.value})}>
                            <option value="">— Aucune —</option>
                            {classes.map(c => <option key={c.id} value={c.id}>{c.libelle}</option>)}
                          </select>
                        </div>
                        <div><label className="label">Téléphone</label><input className="input py-2 text-sm" value={form.numero_tel} onChange={e => setForm({...form, numero_tel: e.target.value})} /></div>
                        <div className="col-span-2"><label className="label">Adresse</label><input className="input py-2 text-sm" value={form.adress} onChange={e => setForm({...form, adress: e.target.value})} /></div>
                      </>
                    )}
                    {detail.type === 'eleve' && (
                      <>
                        <div>
                          <label className="label">Sexe</label>
                          <select className="input py-2 text-sm" value={form.sexe} onChange={e => setForm({...form, sexe: e.target.value})}>
                            <option value="M">Masculin</option><option value="F">Féminin</option>
                          </select>
                        </div>
                        <div><label className="label">Date naissance</label><input type="date" className="input py-2 text-sm" value={form.date_naissance} onChange={e => setForm({...form, date_naissance: e.target.value})} /></div>
                        <div><label className="label">Lieu naissance</label><input className="input py-2 text-sm" value={form.lieu_naissance} onChange={e => setForm({...form, lieu_naissance: e.target.value})} /></div>
                        <div><label className="label">Tél. père</label><input className="input py-2 text-sm" value={form.numero_pere} onChange={e => setForm({...form, numero_pere: e.target.value})} /></div>
                        <div className="col-span-2"><label className="label">Email père</label><input type="email" className="input py-2 text-sm" value={form.email_pere} onChange={e => setForm({...form, email_pere: e.target.value})} /></div>
                      </>
                    )}
                  </div>
                )}
              </>
            )}

            {/* ─ Note ─ */}
            {detail.type === 'note' && (
              <>
                {!editing ? (
                  <div className="space-y-3">
                    <div className="text-center p-6 bg-ink-50 rounded-xl">
                      <p className="text-5xl font-display font-bold text-ink-900 mb-2">{detail.data.valeur}<span className="text-2xl text-ink-400">/20</span></p>
                      <p className="text-sm text-ink-500">{detail.data.matiere}</p>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="p-3 bg-ink-50 rounded-xl">
                        <p className="text-xs text-ink-400 mb-1">Élève</p>
                        <p className="text-sm font-semibold text-ink-800">{detail.data.eleve}</p>
                      </div>
                      <div className="p-3 bg-ink-50 rounded-xl">
                        <p className="text-xs text-ink-400 mb-1">Matière</p>
                        <p className="text-sm font-semibold text-ink-800">{detail.data.matiere}</p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div>
                    <label className="label">Nouvelle note (0 – 20)</label>
                    <input type="number" step="0.25" min="0" max="20" className="input"
                      value={form.valeur} onChange={e => setForm({...form, valeur: e.target.value})} />
                    <p className="text-xs text-ink-400 mt-2">Ancienne valeur : <strong>{detail.data.valeur}/20</strong></p>
                  </div>
                )}
              </>
            )}

            {/* ─ Classe ─ */}
            {detail.type === 'classe' && (
              <>
                {!editing ? (
                  <div className="space-y-4">
                    <div className="flex items-center gap-3 p-4 bg-rose-50 rounded-xl">
                      <div className="w-12 h-12 rounded-xl bg-rose-100 flex items-center justify-center text-rose-600"><School size={24} /></div>
                      <div>
                        <h3 className="font-display text-xl text-ink-900">Classe {detail.data.classe?.libelle}</h3>
                        <p className="text-sm text-ink-400">{detail.data.membres?.length || 0} membre(s)</p>
                      </div>
                    </div>
                    {detail.data.membres?.length > 0 && (
                      <div className="card p-0 overflow-hidden">
                        <table className="w-full">
                          <thead><tr><th className="table-header text-left">Nom</th><th className="table-header text-left">Rôle</th></tr></thead>
                          <tbody>
                            {detail.data.membres.map(m => (
                              <tr key={m.id} className="hover:bg-ink-50/40">
                                <td className="table-cell">
                                  <div className="flex items-center gap-2">
                                    <div className="w-7 h-7 rounded-lg bg-ink-100 flex items-center justify-center text-ink-600 font-bold text-xs">{m.nom[0]}</div>
                                    <span className="text-sm text-ink-800">{m.prenoms} {m.nom}</span>
                                  </div>
                                </td>
                                <td className="table-cell"><span className={`badge ${m.role === 'eleve' ? 'badge-eleve' : 'badge-prof'}`}>{m.role}</span></td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                ) : (
                  <div>
                    <label className="label">Libellé de la classe</label>
                    <input className="input" value={form.libelle} onChange={e => setForm({...form, libelle: e.target.value})} />
                    <p className="text-xs text-ink-400 mt-2">Ancien libellé : <strong>{detail.data.classe?.libelle}</strong></p>
                  </div>
                )}
              </>
            )}

          </div>
        )}
      </Modal>

      {/* Confirmation suppression */}
      <ConfirmModal
        open={confirm}
        onClose={() => setConfirm(false)}
        onConfirm={handleDelete}
        title="Confirmer la suppression"
        message={
          detail?.type === 'eleve' || detail?.type === 'prof' || detail?.type === 'admin'
            ? `Supprimer ${detail?.data?.prenoms} ${detail?.data?.nom} ? Cette action est irréversible.`
            : detail?.type === 'note'
            ? `Supprimer la note ${detail?.data?.valeur}/20 de ${detail?.data?.eleve} ?`
            : `Supprimer la classe "${detail?.data?.classe?.libelle}" ?`
        }
      />
    </>
  )
}
