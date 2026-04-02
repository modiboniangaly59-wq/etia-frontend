import { AlertTriangle } from 'lucide-react'

export default function ConfirmModal({ open, onClose, onConfirm, title, message, confirmLabel = 'Supprimer', danger = true }) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-ink-950/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-sm bg-white rounded-2xl shadow-2xl animate-scale-in p-6">
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 ${danger ? 'bg-rose-100' : 'bg-amber-100'}`}>
          <AlertTriangle size={22} className={danger ? 'text-rose-500' : 'text-amber-500'} />
        </div>
        <h3 className="font-display text-lg text-ink-900 mb-2">{title}</h3>
        <p className="text-sm text-ink-500 mb-6">{message}</p>
        <div className="flex gap-3">
          <button onClick={onClose} className="btn-secondary flex-1">Annuler</button>
          <button onClick={() => { onConfirm(); onClose() }}
            className={`flex-1 inline-flex items-center justify-center gap-2 px-5 py-2.5 font-medium text-sm rounded-xl transition-all active:scale-95 text-white ${danger ? 'bg-rose-500 hover:bg-rose-600' : 'bg-amber-500 hover:bg-amber-600'}`}>
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}
