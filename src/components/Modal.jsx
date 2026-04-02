import { X } from 'lucide-react'
import { useEffect } from 'react'

export default function Modal({ open, onClose, title, children, size = 'md' }) {
  useEffect(() => {
    if (open) document.body.style.overflow = 'hidden'
    else document.body.style.overflow = ''
    return () => { document.body.style.overflow = '' }
  }, [open])

  if (!open) return null

  const maxW = { sm: '28rem', md: '32rem', lg: '42rem', xl: '56rem' }

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 9999,
      background: 'rgba(28,31,77,0.45)', backdropFilter: 'blur(4px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '16px',
    }}>
      {/* Fond cliquable */}
      <div style={{ position: 'absolute', inset: 0, zIndex: -1 }} onClick={onClose} />

      {/* Fenêtre modale — hauteur max 90vh, scroll interne si nécessaire */}
      <div style={{
        position: 'relative',
        width: '100%',
        maxWidth: maxW[size] || '32rem',
        maxHeight: '90vh',
        background: 'white',
        borderRadius: '1.25rem',
        boxShadow: '0 25px 60px rgba(0,0,0,0.25)',
        display: 'flex',
        flexDirection: 'column',
      }}>
        {/* Header fixe */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '14px 22px', borderBottom: '1px solid #e0e9ff',
          borderRadius: '1.25rem 1.25rem 0 0', flexShrink: 0,
        }}>
          <h2 style={{ fontFamily: 'Playfair Display, serif', fontSize: '17px', color: '#1c1f4d', margin: 0 }}>
            {title}
          </h2>
          <button onClick={onClose} style={{
            width: 32, height: 32, borderRadius: 8, border: 'none',
            background: 'transparent', cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#8093f8',
          }}>
            <X size={16} />
          </button>
        </div>

        {/* Contenu scrollable si trop grand */}
        <div style={{ padding: '18px 22px 22px', overflowY: 'auto', flex: 1 }}>
          {children}
        </div>
      </div>
    </div>
  )
}
