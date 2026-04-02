import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useNavigate } from 'react-router-dom'
import { Mail, Lock, Eye, EyeOff, AlertCircle } from 'lucide-react'

export default function LoginPage() {
  const { login, loading } = useAuth()
  const navigate = useNavigate()
  const [form, setForm]       = useState({ email: '', password: '' })
  const [showPwd, setShowPwd] = useState(false)
  const [error, setError]     = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    const result = await login(form.email, form.password)
    if (result?.success) navigate('/')
    else setError(result?.message || 'Email ou mot de passe incorrect')
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4"
      style={{ background: 'linear-gradient(135deg, #1c1f4d 0%, #3d42c8 50%, #6070f0 100%)' }}>

      {/* Decorative blobs */}
      <div className="absolute top-0 left-0 w-96 h-96 rounded-full bg-white/5 -translate-x-1/2 -translate-y-1/2 blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-96 h-96 rounded-full bg-sage-400/10 translate-x-1/2 translate-y-1/2 blur-3xl pointer-events-none" />

      <div className="relative w-full max-w-md animate-slide-up">
        {/* Card */}
        <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl p-8 shadow-2xl">

          {/* Logo */}
          <div className="text-center mb-8">
            <div className="inline-flex w-24 h-24 rounded-2xl overflow-hidden mb-4 shadow-xl ring-4 ring-white/20">
              <img src="/etia-logo.jpeg" alt="ETIA Logo" className="w-full h-full object-cover" />
            </div>
            <h1 className="font-display text-2xl text-white mb-1">ETIA</h1>
            <p className="text-white/60 text-sm">École des Transmissions et de l'Informatique des Armées</p>
            <p className="text-white/40 text-xs mt-1 italic">S'instruire · Vaincre par les ondes</p>
          </div>

          {/* Error */}
          {error && (
            <div className="flex items-center gap-2 bg-rose-500/20 border border-rose-400/30 text-rose-200 text-sm px-4 py-3 rounded-xl mb-5">
              <AlertCircle size={15} />
              <span>{error}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-white/70 text-xs font-medium uppercase tracking-wider mb-1.5">
                Adresse email
              </label>
              <div className="relative">
                <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/40" />
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="admin@email.com"
                  className="w-full pl-10 pr-4 py-3 bg-white/10 border border-white/20 rounded-xl
                             text-white placeholder-white/30 text-sm
                             focus:outline-none focus:ring-2 focus:ring-white/40 focus:border-transparent
                             transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-white/70 text-xs font-medium uppercase tracking-wider mb-1.5">
                Mot de passe
              </label>
              <div className="relative">
                <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/40" />
                <input
                  type={showPwd ? 'text' : 'password'}
                  required
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-12 py-3 bg-white/10 border border-white/20 rounded-xl
                             text-white placeholder-white/30 text-sm
                             focus:outline-none focus:ring-2 focus:ring-white/40 focus:border-transparent
                             transition-all"
                />
                <button type="button" onClick={() => setShowPwd(!showPwd)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/40 hover:text-white/70 transition-colors">
                  {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={loading}
              className="w-full py-3 mt-2 bg-white text-ink-700 font-semibold text-sm rounded-xl
                         hover:bg-ink-50 active:scale-[0.98] transition-all shadow-lg
                         disabled:opacity-60 disabled:cursor-not-allowed">
              {loading ? 'Connexion…' : 'Se connecter'}
            </button>
          </form>

          <p className="text-center text-white/40 text-xs mt-6">
            Compte admin par défaut : admin@email.com / 123456789
          </p>
        </div>
      </div>
    </div>
  )
}
