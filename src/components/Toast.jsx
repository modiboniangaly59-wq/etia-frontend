import { useEffect, useState } from 'react'
import { CheckCircle, XCircle, AlertCircle, X } from 'lucide-react'

let toastFn = null
export const toast = {
  success: (msg) => toastFn?.('success', msg),
  error:   (msg) => toastFn?.('error', msg),
  info:    (msg) => toastFn?.('info', msg),
}

export default function ToastContainer() {
  const [toasts, setToasts] = useState([])

  useEffect(() => {
    toastFn = (type, message) => {
      const id = Date.now()
      setToasts(prev => [...prev, { id, type, message }])
      setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 3500)
    }
    return () => { toastFn = null }
  }, [])

  const icons = {
    success: <CheckCircle size={18} className="text-sage-500 flex-shrink-0" />,
    error:   <XCircle    size={18} className="text-rose-500 flex-shrink-0" />,
    info:    <AlertCircle size={18} className="text-ink-500 flex-shrink-0" />,
  }
  const borders = {
    success: 'border-l-4 border-sage-400',
    error:   'border-l-4 border-rose-400',
    info:    'border-l-4 border-ink-400',
  }

  return (
    <div className="fixed bottom-6 right-6 z-[100] flex flex-col gap-2 max-w-sm">
      {toasts.map(t => (
        <div key={t.id}
          className={`flex items-center gap-3 bg-white shadow-card-hover rounded-xl px-4 py-3 animate-slide-up ${borders[t.type]}`}>
          {icons[t.type]}
          <p className="text-sm text-ink-800 flex-1">{t.message}</p>
          <button onClick={() => setToasts(prev => prev.filter(x => x.id !== t.id))}
            className="text-ink-300 hover:text-ink-600 transition-colors">
            <X size={14} />
          </button>
        </div>
      ))}
    </div>
  )
}
