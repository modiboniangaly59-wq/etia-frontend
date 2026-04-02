import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { authAPI, utilisateurAPI } from '../services/api'
import PageHeader from '../components/PageHeader'
import { toast } from '../components/Toast'
import { User, Lock, Save, Eye, EyeOff } from 'lucide-react'

export default function ProfilPage() {
  const { user, login } = useAuth()
  const [tab, setTab] = useState('info')
  const [form, setForm] = useState({
    nom: user?.nom || '',
    prenoms: user?.prenoms || '',
    email: user?.email || '',
    numero_tel: user?.numero_tel || '',
    adress: user?.adress || '',
  })
  const [pwd, setPwd] = useState({ ancien: '', nouveau: '', confirm: '' })
  const [showPwd, setShowPwd] = useState(false)
  const [saving, setSaving] = useState(false)

  const handleSaveInfo = async (e) => {
    e.preventDefault(); setSaving(true)
    try {
      await utilisateurAPI.update(user.id, { ...form, role: user.role })
      toast.success('Profil mis à jour avec succès !')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Erreur lors de la mise à jour')
    } finally { setSaving(false) }
  }

  const handleSavePwd = async (e) => {
    e.preventDefault()
    if (pwd.nouveau !== pwd.confirm) return toast.error('Les mots de passe ne correspondent pas')
    if (pwd.nouveau.length < 4) return toast.error('Le mot de passe doit faire au moins 4 caractères')
    setSaving(true)
    try {
      // Vérifier l'ancien mot de passe via login
      const check = await authAPI.login({ email: user.email, password: pwd.ancien })
      if (!check.data.success) return toast.error('Ancien mot de passe incorrect')
      // Mettre à jour via register (recréation)
      await utilisateurAPI.update(user.id, { ...form, role: user.role, password: pwd.nouveau })
      toast.success('Mot de passe changé avec succès !')
      setPwd({ ancien: '', nouveau: '', confirm: '' })
    } catch (err) {
      toast.error('Ancien mot de passe incorrect')
    } finally { setSaving(false) }
  }

  const roleColors = { admin: 'bg-sage-100 text-sage-700', prof: 'bg-amber-100 text-amber-700', eleve: 'bg-ink-100 text-ink-600' }
  const roleLabels = { admin: 'Administrateur', prof: 'Professeur', eleve: 'Élève' }

  return (
    <div className="max-w-2xl">
      <PageHeader title="Mon profil" subtitle="Gérez vos informations personnelles" />

      {/* Avatar + infos */}
      <div className="card flex items-center gap-5 mb-6">
        <div className="w-16 h-16 rounded-2xl bg-ink-200 flex items-center justify-center text-ink-700 font-display font-bold text-2xl flex-shrink-0">
          {user?.nom?.[0]?.toUpperCase()}
        </div>
        <div>
          <h2 className="font-display text-xl text-ink-900">{user?.prenoms} {user?.nom}</h2>
          <p className="text-sm text-ink-400 mb-2">{user?.email}</p>
          <span className={`badge ${roleColors[user?.role]}`}>{roleLabels[user?.role]}</span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6">
        {[['info', 'Informations', User], ['pwd', 'Mot de passe', Lock]].map(([val, lbl, Icon]) => (
          <button key={val} onClick={() => setTab(val)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${tab === val ? 'bg-ink-600 text-white' : 'bg-white text-ink-500 border border-ink-200 hover:border-ink-400'}`}>
            <Icon size={15} />{lbl}
          </button>
        ))}
      </div>

      {/* Tab Infos */}
      {tab === 'info' && (
        <div className="card">
          <form onSubmit={handleSaveInfo} className="space-y-2">
            <div className="grid grid-cols-2 gap-4">
              <div><label className="label">Nom</label><input className="input" required value={form.nom} onChange={e => setForm({...form, nom: e.target.value})} /></div>
              <div><label className="label">Prénoms</label><input className="input" required value={form.prenoms} onChange={e => setForm({...form, prenoms: e.target.value})} /></div>
              <div className="col-span-2"><label className="label">Email</label><input type="email" className="input" required value={form.email} onChange={e => setForm({...form, email: e.target.value})} /></div>
              <div><label className="label">Téléphone</label><input className="input" value={form.numero_tel} onChange={e => setForm({...form, numero_tel: e.target.value})} /></div>
              <div><label className="label">Adresse</label><input className="input" value={form.adress} onChange={e => setForm({...form, adress: e.target.value})} /></div>
            </div>
            <button type="submit" disabled={saving} className="btn-primary w-full">
              <Save size={15} /> {saving ? 'Sauvegarde…' : 'Sauvegarder les modifications'}
            </button>
          </form>
        </div>
      )}

      {/* Tab Mot de passe */}
      {tab === 'pwd' && (
        <div className="card">
          <form onSubmit={handleSavePwd} className="space-y-2">
            <div>
              <label className="label">Ancien mot de passe</label>
              <div className="relative">
                <input type={showPwd ? 'text' : 'password'} className="input pr-10" required
                  value={pwd.ancien} onChange={e => setPwd({...pwd, ancien: e.target.value})} />
                <button type="button" onClick={() => setShowPwd(!showPwd)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-400 hover:text-ink-600">
                  {showPwd ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>
            <div><label className="label">Nouveau mot de passe</label>
              <input type="password" className="input" required value={pwd.nouveau} onChange={e => setPwd({...pwd, nouveau: e.target.value})} /></div>
            <div><label className="label">Confirmer le nouveau mot de passe</label>
              <input type="password" className="input" required value={pwd.confirm} onChange={e => setPwd({...pwd, confirm: e.target.value})} /></div>
            <button type="submit" disabled={saving} className="btn-primary w-full">
              <Lock size={15} /> {saving ? 'Mise à jour…' : 'Changer le mot de passe'}
            </button>
          </form>
        </div>
      )}
    </div>
  )
}
