import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import PageHeader from '../components/PageHeader'
import Modal from '../components/Modal'
import ConfirmModal from '../components/ConfirmModal'
import Spinner from '../components/Spinner'
import { toast } from '../components/Toast'
import { Plus, ChevronLeft, ChevronRight, Pencil, Trash2 } from 'lucide-react'
import { classeAPI } from '../services/api'
import api from '../services/api'

const evenementAPI = {
  getAll:   (year, month) => api.get('/evenements', { params: { year, month } }),
  create:   (data)        => api.post('/evenements', data),
  update:   (id, data)    => api.put(`/evenements/${id}`, data),
  delete:   (id)          => api.delete(`/evenements/${id}`),
}

const JOURS = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim']
const MOIS  = ['Janvier','Février','Mars','Avril','Mai','Juin','Juillet','Août','Septembre','Octobre','Novembre','Décembre']

const TYPE_COLORS = {
  examen:   { bg: 'bg-rose-100',   text: 'text-rose-700',   dot: 'bg-rose-400' },
  vacances: { bg: 'bg-sage-100',   text: 'text-sage-700',   dot: 'bg-sage-400' },
  reunion:  { bg: 'bg-amber-100',  text: 'text-amber-700',  dot: 'bg-amber-400' },
  autre:    { bg: 'bg-ink-100',    text: 'text-ink-600',    dot: 'bg-ink-400' },
}

const EMPTY = { titre: '', description: '', date_debut: '', date_fin: '', type: 'autre', id_classe: '', couleur: '#6070f0' }

export default function CalendrierPage() {
  const { isAdmin } = useAuth()
  const today = new Date()
  const [currentYear, setCurrentYear]   = useState(today.getFullYear())
  const [currentMonth, setCurrentMonth] = useState(today.getMonth())
  const [evenements, setEvenements]     = useState([])
  const [classes, setClasses]           = useState([])
  const [loading, setLoading]           = useState(true)
  const [modal, setModal]               = useState(false)
  const [confirm, setConfirm]           = useState(null)
  const [editing, setEditing]           = useState(null)
  const [form, setForm]                 = useState(EMPTY)
  const [selectedDay, setSelectedDay]   = useState(null)
  const [saving, setSaving]             = useState(false)
  const [error, setError]               = useState('')

  const load = () => {
    setLoading(true)
    Promise.all([
      evenementAPI.getAll(currentYear, currentMonth + 1),
      classeAPI.getAll(),
    ]).then(([e, c]) => {
      setEvenements(e.data.data)
      setClasses(c.data.data)
    }).finally(() => setLoading(false))
  }
  useEffect(() => { load() }, [currentYear, currentMonth])

  const prevMonth = () => { if (currentMonth === 0) { setCurrentMonth(11); setCurrentYear(y => y - 1) } else setCurrentMonth(m => m - 1) }
  const nextMonth = () => { if (currentMonth === 11) { setCurrentMonth(0); setCurrentYear(y => y + 1) } else setCurrentMonth(m => m + 1) }

  // Construire la grille du calendrier
  const firstDay = new Date(currentYear, currentMonth, 1).getDay()
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate()
  const startOffset = firstDay === 0 ? 6 : firstDay - 1
  const cells = []
  for (let i = 0; i < startOffset; i++) cells.push(null)
  for (let d = 1; d <= daysInMonth; d++) cells.push(d)

  const getEventsForDay = (day) => {
    if (!day) return []
    return evenements.filter(e => {
      const start = new Date(e.date_debut)
      const end   = e.date_fin ? new Date(e.date_fin) : start
      const curr  = new Date(currentYear, currentMonth, day)
      return curr >= new Date(start.getFullYear(), start.getMonth(), start.getDate()) &&
             curr <= new Date(end.getFullYear(), end.getMonth(), end.getDate())
    })
  }

  const openCreate = (day) => {
    const dateStr = `${currentYear}-${String(currentMonth + 1).padStart(2,'0')}-${String(day).padStart(2,'0')}`
    setEditing(null)
    setForm({ ...EMPTY, date_debut: `${dateStr}T08:00`, date_fin: `${dateStr}T18:00` })
    setError(''); setModal(true)
  }

  const openEdit = (e) => {
    setEditing(e)
    setForm({
      titre: e.titre, description: e.description || '', type: e.type,
      date_debut: e.date_debut?.substring(0, 16) || '',
      date_fin: e.date_fin?.substring(0, 16) || '',
      id_classe: e.id_classe || '', couleur: e.couleur || '#6070f0'
    })
    setError(''); setModal(true)
  }

  const handleSubmit = async (ev) => {
    ev.preventDefault(); setSaving(true); setError('')
    try {
      if (editing) await evenementAPI.update(editing.id, form)
      else await evenementAPI.create(form)
      setModal(false); load()
      toast.success(editing ? 'Événement modifié !' : 'Événement créé !')
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur')
      toast.error(err.response?.data?.message || 'Erreur')
    } finally { setSaving(false) }
  }

  const handleDelete = async (e) => {
    await evenementAPI.delete(e.id); load()
    toast.success('Événement supprimé !')
  }

  const isToday = (day) => day && today.getFullYear() === currentYear && today.getMonth() === currentMonth && today.getDate() === day

  return (
    <div>
      <PageHeader title="Calendrier scolaire" subtitle="Événements, examens et vacances"
        action={isAdmin && <button onClick={() => { setEditing(null); setForm(EMPTY); setModal(true) }} className="btn-primary"><Plus size={16} /> Ajouter un événement</button>} />

      {/* Légende */}
      <div className="flex gap-3 mb-4 flex-wrap">
        {Object.entries(TYPE_COLORS).map(([type, cfg]) => (
          <div key={type} className="flex items-center gap-1.5">
            <div className={`w-2.5 h-2.5 rounded-full ${cfg.dot}`} />
            <span className="text-xs text-ink-500 capitalize">{type === 'reunion' ? 'Réunion' : type.charAt(0).toUpperCase() + type.slice(1)}</span>
          </div>
        ))}
      </div>

      {/* Navigation mois */}
      <div className="flex items-center justify-between mb-4">
        <button onClick={prevMonth} className="w-9 h-9 rounded-xl border border-ink-200 flex items-center justify-center hover:bg-ink-50 transition-colors"><ChevronLeft size={18} /></button>
        <h2 className="font-display text-xl text-ink-900">{MOIS[currentMonth]} {currentYear}</h2>
        <button onClick={nextMonth} className="w-9 h-9 rounded-xl border border-ink-200 flex items-center justify-center hover:bg-ink-50 transition-colors"><ChevronRight size={18} /></button>
      </div>

      {loading ? <Spinner /> : (
        <div className="card p-4">
          {/* En-têtes jours */}
          <div className="grid grid-cols-7 mb-2">
            {JOURS.map(j => <div key={j} className="text-center text-xs font-semibold text-ink-400 py-2">{j}</div>)}
          </div>
          {/* Grille */}
          <div className="grid grid-cols-7 gap-1">
            {cells.map((day, idx) => {
              const evts = getEventsForDay(day)
              return (
                <div key={idx}
                  className={`min-h-[80px] rounded-xl p-1.5 cursor-pointer transition-colors
                    ${!day ? '' : isToday(day) ? 'bg-ink-600 text-white' : 'hover:bg-ink-50 border border-transparent hover:border-ink-200'}`}
                  onClick={() => day && isAdmin && openCreate(day)}>
                  {day && (
                    <>
                      <p className={`text-xs font-semibold mb-1 text-right ${isToday(day) ? 'text-white' : 'text-ink-600'}`}>{day}</p>
                      <div className="space-y-0.5">
                        {evts.slice(0, 2).map(e => {
                          const cfg = TYPE_COLORS[e.type] || TYPE_COLORS.autre
                          return (
                            <div key={e.id} onClick={(ev) => { ev.stopPropagation(); setSelectedDay(e) }}
                              className={`text-[9px] font-medium px-1.5 py-0.5 rounded-md truncate cursor-pointer ${cfg.bg} ${cfg.text}`}>
                              {e.titre}
                            </div>
                          )
                        })}
                        {evts.length > 2 && <p className="text-[9px] text-ink-400">+{evts.length - 2} autres</p>}
                      </div>
                    </>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Détail événement sélectionné */}
      {selectedDay && (
        <div className="card mt-4 flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <div className={`w-3 h-3 rounded-full ${TYPE_COLORS[selectedDay.type]?.dot}`} />
              <h3 className="font-display text-lg text-ink-900">{selectedDay.titre}</h3>
              <span className={`badge text-xs ${TYPE_COLORS[selectedDay.type]?.bg} ${TYPE_COLORS[selectedDay.type]?.text}`}>{selectedDay.type}</span>
            </div>
            {selectedDay.description && <p className="text-sm text-ink-500 mb-2">{selectedDay.description}</p>}
            <p className="text-xs text-ink-400">
              Du {new Date(selectedDay.date_debut).toLocaleString('fr-FR')}
              {selectedDay.date_fin && ` au ${new Date(selectedDay.date_fin).toLocaleString('fr-FR')}`}
            </p>
            {selectedDay.classe_nom && <p className="text-xs text-ink-400 mt-1">Classe : {selectedDay.classe_nom}</p>}
          </div>
          {isAdmin && (
            <div className="flex gap-2">
              <button onClick={() => { openEdit(selectedDay); setSelectedDay(null) }} className="btn-secondary text-sm"><Pencil size={14} /> Modifier</button>
              <button onClick={() => { setConfirm(selectedDay); setSelectedDay(null) }} className="btn-danger text-sm"><Trash2 size={14} /> Supprimer</button>
            </div>
          )}
        </div>
      )}

      <Modal open={modal} onClose={() => setModal(false)} title={editing ? 'Modifier l\'événement' : 'Nouvel événement'} size="md">
        <form onSubmit={handleSubmit} className="space-y-2">
          {error && <p className="text-sm text-rose-500 bg-rose-50 px-3 py-2 rounded-lg">{error}</p>}
          <div><label className="label">Titre</label><input className="input" style={{padding:"5px 10px",fontSize:"12px"}} required value={form.titre} onChange={e => setForm({...form, titre: e.target.value})} /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label">Type</label>
              <select className="input" style={{padding:"5px 10px",fontSize:"12px"}} value={form.type} onChange={e => setForm({...form, type: e.target.value})}>
                <option value="examen">Examen</option>
                <option value="vacances">Vacances</option>
                <option value="reunion">Réunion</option>
                <option value="autre">Autre</option>
              </select>
            </div>
            <div><label className="label">Classe (optionnel)</label>
              <select className="input" style={{padding:"5px 10px",fontSize:"12px"}} value={form.id_classe} onChange={e => setForm({...form, id_classe: e.target.value})}>
                <option value="">— Toutes —</option>
                {classes.map(c => <option key={c.id} value={c.id}>{c.libelle}</option>)}
              </select>
            </div>
            <div><label className="label">Date début</label><input type="datetime-local" className="input" style={{padding:"5px 10px",fontSize:"12px"}} required value={form.date_debut} onChange={e => setForm({...form, date_debut: e.target.value})} /></div>
            <div><label className="label">Date fin</label><input type="datetime-local" className="input" style={{padding:"5px 10px",fontSize:"12px"}} value={form.date_fin} onChange={e => setForm({...form, date_fin: e.target.value})} /></div>
          </div>
          <div><label className="label">Description (optionnel)</label>
            <textarea className="input resize-none" rows={2} style={{padding:"5px 10px",fontSize:"12px"}} value={form.description} onChange={e => setForm({...form, description: e.target.value})} /></div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setModal(false)} className="btn-secondary flex-1">Annuler</button>
            <button type="submit" disabled={saving} className="btn-primary flex-1">{saving ? 'Sauvegarde…' : 'Sauvegarder'}</button>
          </div>
        </form>
      </Modal>

      <ConfirmModal open={!!confirm} onClose={() => setConfirm(null)} onConfirm={() => handleDelete(confirm)}
        title="Supprimer l'événement" message={`Supprimer "${confirm?.titre}" ?`} />
    </div>
  )
}
