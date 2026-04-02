import { useEffect, useState } from 'react'
import { messageAPI, utilisateurAPI } from '../services/api'
import { useAuth } from '../context/AuthContext'
import PageHeader from '../components/PageHeader'
import Modal from '../components/Modal'
import ConfirmModal from '../components/ConfirmModal'
import Spinner from '../components/Spinner'
import { toast } from '../components/Toast'
import { Send, Inbox, Mail, MailOpen, Trash2, Plus, ChevronDown } from 'lucide-react'

export default function MessagesPage() {
  const { user } = useAuth()
  const [tab, setTab]           = useState('recus')
  const [messages, setMessages] = useState([])
  const [users, setUsers]       = useState([])
  const [loading, setLoading]   = useState(true)
  const [selected, setSelected] = useState(null)
  const [modal, setModal]       = useState(false)
  const [confirm, setConfirm]   = useState(null)
  const [unread, setUnread]     = useState(0)
  const [form, setForm]         = useState({ id_destinataire: '', sujet: '', contenu: '' })
  const [sending, setSending]   = useState(false)

  const load = async () => {
    setLoading(true)
    try {
      const [msgs, u, nr] = await Promise.all([
        tab === 'recus' ? messageAPI.getReceived() : messageAPI.getSent(),
        utilisateurAPI.getAll(),
        messageAPI.getUnread(),
      ])
      setMessages(msgs.data.data)
      setUsers(u.data.data.filter(u2 => u2.id !== user.id))
      setUnread(nr.data.data.count)
    } finally { setLoading(false) }
  }
  useEffect(() => { load() }, [tab])

  const openMessage = async (msg) => {
    setSelected(msg)
    if (tab === 'recus' && !msg.lu) {
      await messageAPI.getById(msg.id)
      setUnread(prev => Math.max(0, prev - 1))
      setMessages(prev => prev.map(m => m.id === msg.id ? {...m, lu: true} : m))
    }
  }

  const handleSend = async (e) => {
    e.preventDefault(); setSending(true)
    try {
      await messageAPI.send(form)
      setModal(false); setForm({ id_destinataire: '', sujet: '', contenu: '' })
      toast.success('Message envoyé !')
      if (tab === 'envoyes') load()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Erreur')
    } finally { setSending(false) }
  }

  const handleDelete = async (id) => {
    await messageAPI.delete(id)
    setSelected(null); load()
    toast.success('Message supprimé !')
  }

  const roleColors = { admin: 'badge-admin', prof: 'badge-prof', eleve: 'badge-eleve' }

  return (
    <div>
      <PageHeader title="Messagerie" subtitle={unread > 0 ? `${unread} message(s) non lu(s)` : 'Tous les messages lus'}
        action={<button onClick={() => setModal(true)} className="btn-primary"><Plus size={16} /> Nouveau message</button>} />

      {/* Tabs */}
      <div className="flex gap-2 mb-6">
        {[['recus', 'Reçus', Inbox], ['envoyes', 'Envoyés', Send]].map(([val, lbl, Icon]) => (
          <button key={val} onClick={() => { setTab(val); setSelected(null) }}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all relative ${tab === val ? 'bg-ink-600 text-white' : 'bg-white text-ink-500 border border-ink-200 hover:border-ink-400'}`}>
            <Icon size={15} />{lbl}
            {val === 'recus' && unread > 0 && (
              <span className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-rose-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">{unread}</span>
            )}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Liste messages */}
        <div className="lg:col-span-1">
          {loading ? <Spinner /> : (
            <div className="card p-0 overflow-hidden">
              {messages.length === 0 ? (
                <p className="text-center text-ink-400 text-sm py-8">Aucun message</p>
              ) : messages.map(msg => (
                <div key={msg.id} onClick={() => openMessage(msg)}
                  className={`p-4 border-b border-ink-50 cursor-pointer hover:bg-ink-50/50 transition-colors ${selected?.id === msg.id ? 'bg-ink-50' : ''} ${!msg.lu && tab === 'recus' ? 'bg-ink-50/30' : ''}`}>
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <div className="flex items-center gap-2">
                      {!msg.lu && tab === 'recus'
                        ? <Mail size={14} className="text-ink-600 flex-shrink-0" />
                        : <MailOpen size={14} className="text-ink-300 flex-shrink-0" />
                      }
                      <span className={`text-sm truncate max-w-[150px] ${!msg.lu && tab === 'recus' ? 'font-semibold text-ink-900' : 'text-ink-600'}`}>
                        {tab === 'recus' ? msg.expediteur_nom : msg.destinataire_nom}
                      </span>
                    </div>
                    <span className="text-[10px] text-ink-400 flex-shrink-0">
                      {new Date(msg.date_envoi).toLocaleDateString('fr-FR')}
                    </span>
                  </div>
                  <p className={`text-xs truncate ${!msg.lu && tab === 'recus' ? 'font-medium text-ink-800' : 'text-ink-500'}`}>{msg.sujet}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Contenu message */}
        <div className="lg:col-span-2">
          {selected ? (
            <div className="card">
              <div className="flex items-start justify-between mb-4 pb-4 border-b border-ink-100">
                <div>
                  <h3 className="font-display text-lg text-ink-900 mb-1">{selected.sujet}</h3>
                  <p className="text-xs text-ink-400">
                    {tab === 'recus' ? `De : ${selected.expediteur_nom}` : `À : ${selected.destinataire_nom}`}
                    {' · '}
                    {new Date(selected.date_envoi).toLocaleString('fr-FR')}
                  </p>
                </div>
                <button onClick={() => setConfirm(selected.id)}
                  className="w-8 h-8 rounded-lg hover:bg-rose-50 flex items-center justify-center text-ink-400 hover:text-rose-500">
                  <Trash2 size={15} />
                </button>
              </div>
              <p className="text-sm text-ink-700 leading-relaxed whitespace-pre-wrap">{selected.contenu}</p>
              <div className="mt-6 pt-4 border-t border-ink-100">
                <button onClick={() => {
                  setForm({ id_destinataire: tab === 'recus' ? selected.id_expediteur : selected.id_destinataire, sujet: `Re: ${selected.sujet}`, contenu: '' })
                  setModal(true)
                }} className="btn-secondary text-sm">
                  <Send size={14} /> Répondre
                </button>
              </div>
            </div>
          ) : (
            <div className="card flex flex-col items-center justify-center h-48 text-ink-300">
              <MailOpen size={40} className="mb-3 opacity-30" />
              <p className="text-sm">Sélectionnez un message</p>
            </div>
          )}
        </div>
      </div>

      {/* Modal nouveau message */}
      <Modal open={modal} onClose={() => setModal(false)} title="Nouveau message">
        <form onSubmit={handleSend} className="space-y-2">
          <div>
            <label className="label">Destinataire</label>
            <select className="input" style={{padding:"5px 10px",fontSize:"12px"}} required value={form.id_destinataire} onChange={e => setForm({...form, id_destinataire: e.target.value})}>
              <option value="">— Sélectionner —</option>
              {users.map(u => (
                <option key={u.id} value={u.id}>{u.prenoms} {u.nom} ({u.role})</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Sujet</label>
            <input className="input" style={{padding:"5px 10px",fontSize:"12px"}} required value={form.sujet} onChange={e => setForm({...form, sujet: e.target.value})} />
          </div>
          <div>
            <label className="label">Message</label>
            <textarea className="input resize-none" rows={3} required
              value={form.contenu} onChange={e => setForm({...form, contenu: e.target.value})} />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setModal(false)} className="btn-secondary flex-1">Annuler</button>
            <button type="submit" disabled={sending} className="btn-primary flex-1">
              <Send size={14} /> {sending ? 'Envoi…' : 'Envoyer'}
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
