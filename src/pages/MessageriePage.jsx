import { useEffect, useState } from 'react'
import { messageAPI, utilisateurAPI } from '../services/api'
import { useAuth } from '../context/AuthContext'
import PageHeader from '../components/PageHeader'
import Modal from '../components/Modal'
import ConfirmModal from '../components/ConfirmModal'
import Spinner from '../components/Spinner'
import { toast } from '../components/Toast'
import { Send, Inbox, Mail, MailOpen, Trash2, Plus, ChevronLeft } from 'lucide-react'

export default function MessageriePage() {
  const { user } = useAuth()
  const [tab, setTab]           = useState('recus')
  const [messages, setMessages] = useState([])
  const [selected, setSelected] = useState(null)
  const [users, setUsers]       = useState([])
  const [unread, setUnread]     = useState(0)
  const [loading, setLoading]   = useState(true)
  const [modal, setModal]       = useState(false)
  const [confirm, setConfirm]   = useState(null)
  const [form, setForm]         = useState({ id_destinataire: '', sujet: '', contenu: '' })
  const [sending, setSending]   = useState(false)
  const [error, setError]       = useState('')

  const load = async () => {
    setLoading(true)
    try {
      const [r, u] = await Promise.all([
        tab === 'recus' ? messageAPI.getReceived() : messageAPI.getSent(),
        utilisateurAPI.getAll(),
      ])
      setMessages(r.data.data)
      setUsers(u.data.data.filter(u2 => u2.id !== user.id))
      const unreadR = await messageAPI.getUnread()
      setUnread(unreadR.data.data.count)
    } catch(e) {}
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [tab])

  const openMessage = async (msg) => {
    setSelected(msg)
    if (tab === 'recus' && !msg.lu) {
      await messageAPI.getById(msg.id) // marque comme lu
      setUnread(u => Math.max(0, u - 1))
      setMessages(prev => prev.map(m => m.id === msg.id ? {...m, lu: true} : m))
    }
  }

  const handleSend = async (e) => {
    e.preventDefault(); setSending(true); setError('')
    try {
      await messageAPI.send(form)
      setModal(false)
      setForm({ id_destinataire: '', sujet: '', contenu: '' })
      toast.success('Message envoyé !')
      if (tab === 'envoyes') load()
    } catch(err) {
      setError(err.response?.data?.message || 'Erreur')
      toast.error(err.response?.data?.message || 'Erreur')
    } finally { setSending(false) }
  }

  const handleDelete = async (msg) => {
    await messageAPI.delete(msg.id)
    setMessages(prev => prev.filter(m => m.id !== msg.id))
    if (selected?.id === msg.id) setSelected(null)
    toast.success('Message supprimé !')
  }

  const roleLabel = { admin: 'Admin', prof: 'Prof', eleve: 'Élève' }
  const roleColor = { admin: 'badge-admin', prof: 'badge-prof', eleve: 'badge-eleve' }

  return (
    <div>
      <PageHeader title="Messagerie" subtitle="Communications internes"
        action={
          <button onClick={() => { setForm({ id_destinataire: '', sujet: '', contenu: '' }); setError(''); setModal(true) }}
            className="btn-primary"><Plus size={16} /> Nouveau message</button>
        } />

      <div className="flex gap-6 h-[calc(100vh-220px)]">
        {/* Liste messages */}
        <div className={`${selected ? 'hidden lg:flex' : 'flex'} flex-col w-full lg:w-80 flex-shrink-0`}>
          {/* Tabs */}
          <div className="flex gap-2 mb-4">
            {[['recus', 'Reçus', Inbox], ['envoyes', 'Envoyés', Send]].map(([val, lbl, Icon]) => (
              <button key={val} onClick={() => { setTab(val); setSelected(null) }}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium flex-1 justify-center transition-all
                  ${tab === val ? 'bg-ink-600 text-white' : 'bg-white text-ink-500 border border-ink-200 hover:border-ink-400'}`}>
                <Icon size={15} />
                {lbl}
                {val === 'recus' && unread > 0 && (
                  <span className="bg-rose-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                    {unread}
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* Liste */}
          <div className="flex-1 overflow-y-auto space-y-2">
            {loading ? <Spinner text="Chargement des messages…" /> :
              messages.length === 0 ? (
                <div className="text-center text-ink-400 text-sm py-12">
                  <Mail size={32} className="mx-auto mb-3 opacity-30" />
                  Aucun message
                </div>
              ) : messages.map(msg => (
                <div key={msg.id} onClick={() => openMessage(msg)}
                  className={`card cursor-pointer py-3 px-4 transition-all
                    ${selected?.id === msg.id ? 'ring-2 ring-ink-500' : 'hover:shadow-card-hover'}
                    ${tab === 'recus' && !msg.lu ? 'border-l-4 border-ink-500' : ''}`}>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <p className={`text-sm truncate ${!msg.lu && tab === 'recus' ? 'font-semibold text-ink-900' : 'font-medium text-ink-700'}`}>
                        {tab === 'recus' ? msg.expediteur_nom : msg.destinataire_nom}
                      </p>
                      <p className="text-xs font-medium text-ink-700 truncate mt-0.5">{msg.sujet}</p>
                      <p className="text-xs text-ink-400 truncate">{msg.contenu}</p>
                    </div>
                    <div className="flex flex-col items-end gap-1 flex-shrink-0">
                      {tab === 'recus' && !msg.lu
                        ? <Mail size={14} className="text-ink-600" />
                        : <MailOpen size={14} className="text-ink-300" />
                      }
                      <p className="text-[10px] text-ink-400">
                        {new Date(msg.date_envoi).toLocaleDateString('fr-FR')}
                      </p>
                    </div>
                  </div>
                </div>
              ))
            }
          </div>
        </div>

        {/* Détail message */}
        {selected ? (
          <div className="flex-1 card overflow-y-auto">
            <div className="flex items-center gap-3 mb-6">
              <button onClick={() => setSelected(null)} className="lg:hidden btn-secondary py-1.5 px-3">
                <ChevronLeft size={16} />
              </button>
              <h2 className="font-display text-lg text-ink-900 flex-1">{selected.sujet}</h2>
              <button onClick={() => setConfirm(selected)}
                className="w-8 h-8 rounded-lg hover:bg-rose-50 flex items-center justify-center text-ink-400 hover:text-rose-500">
                <Trash2 size={15} />
              </button>
            </div>
            <div className="flex items-center gap-3 mb-6 p-4 bg-ink-50 rounded-xl">
              <div className="w-10 h-10 rounded-xl bg-ink-200 flex items-center justify-center text-ink-700 font-display font-bold">
                {(selected.expediteur_nom || selected.destinataire_nom)?.[0]}
              </div>
              <div>
                <p className="text-sm font-semibold text-ink-800">
                  {tab === 'recus' ? `De : ${selected.expediteur_nom}` : `À : ${selected.destinataire_nom}`}
                </p>
                <p className="text-xs text-ink-400">
                  {new Date(selected.date_envoi).toLocaleString('fr-FR')}
                </p>
              </div>
            </div>
            <div className="text-sm text-ink-700 leading-relaxed whitespace-pre-wrap">
              {selected.contenu}
            </div>
          </div>
        ) : (
          <div className="hidden lg:flex flex-1 items-center justify-center card">
            <div className="text-center text-ink-300">
              <Mail size={48} className="mx-auto mb-3 opacity-30" />
              <p className="text-sm">Sélectionnez un message</p>
            </div>
          </div>
        )}
      </div>

      {/* Modal nouveau message */}
      <Modal open={modal} onClose={() => setModal(false)} title="Nouveau message" size="md">
        <form onSubmit={handleSend} className="space-y-4">
          {error && <p className="text-sm text-rose-500 bg-rose-50 px-3 py-2 rounded-lg">{error}</p>}
          <div><label className="label">Destinataire</label>
            <select className="input" required value={form.id_destinataire}
              onChange={e => setForm({...form, id_destinataire: e.target.value})}>
              <option value="">— Sélectionner —</option>
              {users.map(u => (
                <option key={u.id} value={u.id}>
                  {u.prenoms} {u.nom} ({roleLabel[u.role]})
                </option>
              ))}
            </select></div>
          <div><label className="label">Sujet</label>
            <input className="input" required placeholder="Objet du message"
              value={form.sujet} onChange={e => setForm({...form, sujet: e.target.value})} /></div>
          <div><label className="label">Message</label>
            <textarea className="input resize-none" rows={5} required
              placeholder="Écrivez votre message ici…"
              value={form.contenu} onChange={e => setForm({...form, contenu: e.target.value})} /></div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setModal(false)} className="btn-secondary flex-1">Annuler</button>
            <button type="submit" disabled={sending} className="btn-primary flex-1">
              <Send size={15} /> {sending ? 'Envoi…' : 'Envoyer'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmModal open={!!confirm} onClose={() => setConfirm(null)}
        onConfirm={() => handleDelete(confirm)}
        title="Supprimer le message"
        message="Ce message sera définitivement supprimé." />
    </div>
  )
}
