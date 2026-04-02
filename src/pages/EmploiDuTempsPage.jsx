import { useEffect, useState } from 'react'
import { emploiAPI, classeAPI, matiereAPI, utilisateurAPI } from '../services/api'
import { useAuth } from '../context/AuthContext'
import PageHeader from '../components/PageHeader'
import Modal from '../components/Modal'
import ConfirmModal from '../components/ConfirmModal'
import Spinner from '../components/Spinner'
import { toast } from '../components/Toast'
import { Plus, Pencil, Trash2, ChevronDown, Clock, BookOpen, MapPin } from 'lucide-react'

const JOURS = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi']

const PALETTE = [
  { bg: '#e0e9ff', text: '#3d42c8', border: '#a5b8fc' },
  { bg: '#fef3c7', text: '#92400e', border: '#fcd34d' },
  { bg: '#d1fae5', text: '#065f46', border: '#6ee7b7' },
  { bg: '#ffe4e6', text: '#9f1239', border: '#fda4af' },
  { bg: '#dbeafe', text: '#1e40af', border: '#93c5fd' },
  { bg: '#ede9fe', text: '#4c1d95', border: '#c4b5fd' },
  { bg: '#fce7f3', text: '#831843', border: '#f9a8d4' },
  { bg: '#ecfdf5', text: '#064e3b', border: '#6ee7b7' },
]

const EMPTY = { id_classe: '', id_matiere: '', id_prof: '', jour: 'Lundi', heure_debut: '', heure_fin: '', salle: '' }

const inp = {
  width: '100%', padding: '6px 10px', fontSize: '12px',
  border: '1px solid #c7d6fe', borderRadius: '8px',
  background: '#f0f4ff', color: '#1c1f4d', outline: 'none', boxSizing: 'border-box'
}

function FL({ label, children }) {
  return (
    <div>
      <label style={{ display: 'block', fontSize: '10px', fontWeight: '600', color: '#6070f0', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '3px' }}>
        {label}
      </label>
      {children}
    </div>
  )
}

export default function EmploiDuTempsPage() {
  const { isAdmin, user } = useAuth()
  const [emploi, setEmploi]         = useState([])
  const [classes, setClasses]       = useState([])
  const [matieres, setMatieres]     = useState([])
  const [profs, setProfs]           = useState([])
  const [loading, setLoading]       = useState(true)
  const [selectedClasse, setSelectedClasse] = useState('')
  const [modal, setModal]           = useState(false)
  const [confirm, setConfirm]       = useState(null)
  const [editing, setEditing]       = useState(null)
  const [form, setForm]             = useState(EMPTY)
  const [saving, setSaving]         = useState(false)
  const [error, setError]           = useState('')

  const load = async () => {
    setLoading(true)
    try {
      const [e, c, m, p] = await Promise.all([
        emploiAPI.getAll(),
        classeAPI.getAll(),
        matiereAPI.getAll(),
        utilisateurAPI.getAll('prof'),
      ])
      setEmploi(e.data.data)
      setClasses(c.data.data)
      setMatieres(m.data.data)
      setProfs(p.data.data)
      if (!selectedClasse && c.data.data.length > 0) {
        setSelectedClasse(String(c.data.data[0].id))
      }
    } finally { setLoading(false) }
  }
  useEffect(() => { load() }, [])

  const openCreate = () => {
    setEditing(null)
    setForm({ ...EMPTY, id_classe: selectedClasse })
    setError(''); setModal(true)
  }
  const openEdit = (e) => {
    setEditing(e)
    setForm({
      id_classe: e.id_classe, id_matiere: e.id_matiere,
      id_prof: e.id_prof || '', jour: e.jour,
      heure_debut: e.heure_debut ? e.heure_debut.substring(0, 5) : '',
      heure_fin: e.heure_fin ? e.heure_fin.substring(0, 5) : '',
      salle: e.salle || ''
    })
    setError(''); setModal(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault(); setSaving(true); setError('')
    try {
      if (editing) await emploiAPI.update(editing.id, form)
      else await emploiAPI.create(form)
      setModal(false); load()
      toast.success(editing ? 'Créneau modifié !' : 'Créneau ajouté !')
    } catch (err) {
      const msg = err.response && err.response.data ? err.response.data.message : 'Erreur'
      setError(msg); toast.error(msg)
    } finally { setSaving(false) }
  }

  const handleDelete = async (item) => {
    await emploiAPI.delete(item.id); load()
    toast.success('Créneau supprimé !')
  }

  // Filtrer par classe
  const filtered = emploi.filter(e => !selectedClasse || String(e.id_classe) === selectedClasse)

  // Grouper par jour
  const byJour = {}
  JOURS.forEach(j => { byJour[j] = filtered.filter(e => e.jour === j) })

  // Couleur par matière
  const colorMap = {}
  let colorIdx = 0
  filtered.forEach(e => {
    if (!colorMap[e.id_matiere]) {
      colorMap[e.id_matiere] = PALETTE[colorIdx % PALETTE.length]
      colorIdx++
    }
  })

  const classeSelectionnee = classes.find(c => String(c.id) === selectedClasse)

  return (
    <div>
      <PageHeader
        title="Emploi du temps"
        subtitle="Calendrier des cours par classe"
        action={isAdmin && (
          <button onClick={openCreate} className="btn-primary">
            <Plus size={16} /> Ajouter un créneau
          </button>
        )}
      />

      {/* Sélecteur de classe */}
      <div className="flex items-center gap-4 mb-6">
        <div className="relative">
          <select
            value={selectedClasse}
            onChange={e => setSelectedClasse(e.target.value)}
            className="input appearance-none pr-8 w-44"
          >
            <option value="">Toutes les classes</option>
            {classes.map(c => <option key={c.id} value={c.id}>{c.libelle}</option>)}
          </select>
          <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-400 pointer-events-none" />
        </div>
        {classeSelectionnee && (
          <span className="text-sm text-ink-400">
            {filtered.length} créneau(x) pour la classe <strong className="text-ink-700">{classeSelectionnee.libelle}</strong>
          </span>
        )}
      </div>

      {loading ? <Spinner /> : (
        <>
          {filtered.length === 0 && selectedClasse ? (
            <div className="card text-center py-12 text-ink-400">
              <p className="text-sm">Aucun créneau pour cette classe.</p>
              {isAdmin && (
                <button onClick={openCreate} className="btn-primary mt-4 mx-auto">
                  <Plus size={15} /> Ajouter le premier créneau
                </button>
              )}
            </div>
          ) : (
            /* Tableau calendrier */
            <div className="card p-0 overflow-hidden">
              <div style={{ display: 'grid', gridTemplateColumns: '80px repeat(6, 1fr)', minWidth: '700px' }}>

                {/* En-tête jours */}
                <div style={{ background: '#f0f4ff', borderBottom: '2px solid #c7d6fe', padding: '10px', borderRight: '1px solid #e0e9ff' }} />
                {JOURS.map(jour => (
                  <div key={jour} style={{
                    background: '#f0f4ff', borderBottom: '2px solid #c7d6fe',
                    borderRight: '1px solid #e0e9ff', padding: '10px 8px',
                    textAlign: 'center'
                  }}>
                    <p style={{ fontSize: '12px', fontWeight: '700', color: '#1c1f4d', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{jour}</p>
                    <p style={{ fontSize: '10px', color: '#8093f8', marginTop: '2px' }}>{byJour[jour].length} cours</p>
                  </div>
                ))}

                {/* Colonne heure + créneaux */}
                <div style={{ background: '#fafbff', borderRight: '1px solid #e0e9ff', padding: '8px 4px', display: 'flex', flexDirection: 'column', justifyContent: 'flex-start', gap: '4px' }}>
                  {['08h', '09h', '10h', '11h', '12h', '13h', '14h', '15h', '16h', '17h'].map(h => (
                    <div key={h} style={{ fontSize: '9px', color: '#a5b8fc', padding: '4px 4px', height: '28px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{h}</div>
                  ))}
                </div>

                {/* Créneaux par jour */}
                {JOURS.map(jour => (
                  <div key={jour} style={{
                    borderRight: '1px solid #e0e9ff',
                    padding: '6px',
                    minHeight: '200px',
                    background: byJour[jour].length === 0 ? '#fafbff' : 'white'
                  }}>
                    {byJour[jour].length === 0 ? (
                      <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <span style={{ fontSize: '11px', color: '#c7d6fe' }}>—</span>
                      </div>
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        {byJour[jour]
                          .sort((a, b) => (a.heure_debut || '').localeCompare(b.heure_debut || ''))
                          .map(e => {
                            const clr = colorMap[e.id_matiere] || PALETTE[0]
                            return (
                              <div key={e.id} className="group relative" style={{
                                background: clr.bg, border: '1px solid ' + clr.border,
                                borderRadius: '8px', padding: '6px 8px',
                                borderLeft: '3px solid ' + clr.text
                              }}>
                                <p style={{ fontSize: '11px', fontWeight: '700', color: clr.text, marginBottom: '2px', lineHeight: '1.2' }}>{e.matiere}</p>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '3px', fontSize: '9px', color: clr.text, opacity: 0.8 }}>
                                  <Clock size={9} />
                                  <span>{e.heure_debut && e.heure_debut.substring(0,5)} – {e.heure_fin && e.heure_fin.substring(0,5)}</span>
                                </div>
                                {e.salle && (
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '3px', fontSize: '9px', color: clr.text, opacity: 0.7, marginTop: '2px' }}>
                                    <MapPin size={9} />
                                    <span>{e.salle}</span>
                                  </div>
                                )}
                                {e.prof && (
                                  <div style={{ display: 'flex', alignItems: 'center', gap: '3px', fontSize: '9px', color: clr.text, opacity: 0.7, marginTop: '1px' }}>
                                    <BookOpen size={9} />
                                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '80px' }}>{e.prof}</span>
                                  </div>
                                )}
                                {isAdmin && (
                                  <div className="absolute top-1 right-1 flex gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <button onClick={() => openEdit(e)} style={{ width: 18, height: 18, borderRadius: 4, background: 'rgba(255,255,255,0.8)', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                      <Pencil size={9} />
                                    </button>
                                    <button onClick={() => setConfirm(e)} style={{ width: 18, height: 18, borderRadius: 4, background: 'rgba(255,255,255,0.8)', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#e11d48' }}>
                                      <Trash2 size={9} />
                                    </button>
                                  </div>
                                )}
                              </div>
                            )
                          })
                        }
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Légende matières */}
          {Object.keys(colorMap).length > 0 && (
            <div className="flex flex-wrap gap-2 mt-4">
              {Object.entries(colorMap).map(([id, clr]) => {
                const mat = matieres.find(m => String(m.id) === String(id))
                if (!mat) return null
                return (
                  <div key={id} style={{ display: 'flex', alignItems: 'center', gap: '6px', background: clr.bg, border: '1px solid ' + clr.border, borderRadius: '8px', padding: '3px 10px' }}>
                    <div style={{ width: 8, height: 8, borderRadius: '50%', background: clr.text }} />
                    <span style={{ fontSize: '11px', color: clr.text, fontWeight: '600' }}>{mat.nom}</span>
                  </div>
                )
              })}
            </div>
          )}
        </>
      )}

      {/* Modal formulaire compact */}
      <Modal open={modal} onClose={() => setModal(false)} title={editing ? 'Modifier le créneau' : 'Nouveau créneau'} size="md">
        <form onSubmit={handleSubmit}>
          {error && <p style={{ color: '#e11d48', background: '#fff1f2', padding: '5px 8px', borderRadius: '6px', fontSize: '11px', marginBottom: '8px' }}>{error}</p>}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
            <FL label="Classe">
              <select style={inp} required value={form.id_classe} onChange={e => setForm({...form, id_classe: e.target.value})}>
                <option value="">— Sélectionner —</option>
                {classes.map(c => <option key={c.id} value={c.id}>{c.libelle}</option>)}
              </select>
            </FL>
            <FL label="Matière">
              <select style={inp} required value={form.id_matiere} onChange={e => setForm({...form, id_matiere: e.target.value})}>
                <option value="">— Sélectionner —</option>
                {matieres.map(m => <option key={m.id} value={m.id}>{m.nom}</option>)}
              </select>
            </FL>
            <FL label="Professeur">
              <select style={inp} value={form.id_prof} onChange={e => setForm({...form, id_prof: e.target.value})}>
                <option value="">— Aucun —</option>
                {profs.map(p => <option key={p.id} value={p.id}>{p.prenoms} {p.nom}</option>)}
              </select>
            </FL>
            <FL label="Jour">
              <select style={inp} value={form.jour} onChange={e => setForm({...form, jour: e.target.value})}>
                {JOURS.map(j => <option key={j} value={j}>{j}</option>)}
              </select>
            </FL>
            <FL label="Heure début">
              <input type="time" style={inp} required value={form.heure_debut} onChange={e => setForm({...form, heure_debut: e.target.value})} />
            </FL>
            <FL label="Heure fin">
              <input type="time" style={inp} required value={form.heure_fin} onChange={e => setForm({...form, heure_fin: e.target.value})} />
            </FL>
            <div style={{ gridColumn: 'span 2' }}>
              <FL label="Salle (optionnel)">
                <input style={inp} placeholder="ex: Salle A, Labo 1..." value={form.salle} onChange={e => setForm({...form, salle: e.target.value})} />
              </FL>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
            <button type="button" onClick={() => setModal(false)} className="btn-secondary" style={{ flex: 1 }}>Annuler</button>
            <button type="submit" disabled={saving} className="btn-primary" style={{ flex: 1 }}>{saving ? 'Sauvegarde...' : 'Sauvegarder'}</button>
          </div>
        </form>
      </Modal>

      <ConfirmModal open={!!confirm} onClose={() => setConfirm(null)}
        onConfirm={() => handleDelete(confirm)}
        title="Supprimer le créneau"
        message={'Supprimer ' + (confirm ? confirm.matiere + ' le ' + confirm.jour : '') + ' ?'} />
    </div>
  )
}
