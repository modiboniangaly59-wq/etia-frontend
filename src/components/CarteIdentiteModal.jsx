// ============================================
//  COMPOSANT RÉUTILISABLE : CARTE D'IDENTITÉ
//  Fichier : src/components/CarteIdentiteModal.jsx
// ============================================
import { useState } from 'react'
import Modal from './Modal'
import { toast } from './Toast'
import { Download, Printer, CreditCard } from 'lucide-react'
import { jsPDF } from 'jspdf'

const ROLE_COLORS = {
  eleve: { bg: 'linear-gradient(135deg, #1c1f4d 0%, #3d42c8 100%)', badge: 'ÉLÈVE' },
  prof:  { bg: 'linear-gradient(135deg, #92400e 0%, #d97706 100%)', badge: 'PROFESSEUR' },
  admin: { bg: 'linear-gradient(135deg, #064e3b 0%, #059669 100%)', badge: 'ADMINISTRATEUR' },
}

async function generateCarte(user, action) {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: [85.6, 54] })
  const W = 85.6
  const NAVY  = [28, 31, 77]
  const WHITE = [255, 255, 255]
  const LIGHT = [240, 244, 255]
  const GOLD  = [245, 158, 11]
  const GRAY  = [120, 120, 140]

  const roleColors = {
    eleve: [28, 31, 77],
    prof:  [146, 64, 14],
    admin: [6, 78, 59],
  }
  const mainColor = roleColors[user.role] || NAVY
  const roleLabel = { eleve: 'ÉLÈVE', prof: 'PROFESSEUR', admin: 'ADMINISTRATEUR' }

  // Fond
  doc.setFillColor(...mainColor)
  doc.rect(0, 0, W, 54, 'F')

  // Bande dorée haut
  doc.setFillColor(...GOLD)
  doc.rect(0, 0, W, 3, 'F')

  // Zone blanche
  doc.setFillColor(...WHITE)
  doc.roundedRect(2, 5, W - 4, 44, 2, 2, 'F')

  // En-tête
  doc.setFillColor(...mainColor)
  doc.rect(2, 5, W - 4, 10, 'F')

  doc.setTextColor(...GOLD)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(7)
  doc.text('ETIA', 5, 11)

  doc.setTextColor(...WHITE)
  doc.setFontSize(5.5)
  doc.text("École des Transmissions et de l'Informatique des Armées", W / 2, 10, { align: 'center' })

  doc.setFontSize(5)
  doc.text('CARTE D\'IDENTITÉ SCOLAIRE — ' + roleLabel[user.role], W / 2, 13.5, { align: 'center' })

  // Photo
  const photoX = 5
  const photoY = 17
  const photoW = 18
  const photoH = 22

  doc.setDrawColor(...mainColor)
  doc.setLineWidth(0.5)
  doc.setFillColor(...LIGHT)
  doc.rect(photoX, photoY, photoW, photoH, 'FD')

  if (user.photoBase64) {
    try {
      const ext = user.photoBase64.startsWith('data:image/png') ? 'PNG' : 'JPEG'
      doc.addImage(user.photoBase64, ext, photoX, photoY, photoW, photoH)
    } catch {
      doc.setTextColor(...mainColor)
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(14)
      doc.text((user.nom && user.nom[0] ? user.nom[0] : '?').toUpperCase(), photoX + photoW / 2, photoY + photoH / 2 + 2, { align: 'center' })
    }
  } else {
    doc.setTextColor(...mainColor)
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(14)
    doc.text((user.nom && user.nom[0] ? user.nom[0] : '?').toUpperCase(), photoX + photoW / 2, photoY + photoH / 2 + 2, { align: 'center' })
    doc.setFontSize(5)
    doc.setTextColor(...GRAY)
    doc.setFont('helvetica', 'normal')
    doc.text('PHOTO', photoX + photoW / 2, photoY + photoH - 2, { align: 'center' })
  }

  // Infos
  const infoX = photoX + photoW + 4
  let infoY = 18

  const addLine = (label, value) => {
    if (!value) return
    doc.setTextColor(...GRAY)
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(4.5)
    doc.text(label, infoX, infoY)
    doc.setTextColor(...mainColor)
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(5.5)
    doc.text(String(value), infoX, infoY + 3.5)
    doc.setDrawColor(220, 225, 240)
    doc.setLineWidth(0.2)
    doc.line(infoX, infoY + 5, W - 5, infoY + 5)
    infoY += 6.5
  }

  addLine('NOM & PRÉNOMS', ((user.prenoms || '') + ' ' + (user.nom || '')).toUpperCase())
  addLine('CLASSE / POSTE', user.classe || user.role.toUpperCase())
  addLine('DATE DE NAISSANCE', user.date_naissance ? new Date(user.date_naissance).toLocaleDateString('fr-FR') : null)
  addLine('TÉLÉPHONE', user.numero_tel)
  addLine('MATRICULE', 'ETIA-' + String(user.id).padStart(4, '0'))

  // Pied
  doc.setFillColor(...mainColor)
  doc.rect(2, 48, W - 4, 5, 'F')
  doc.setTextColor(...GOLD)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(4)
  doc.text('Année scolaire 2024-2025', 5, 51)
  doc.setTextColor(...WHITE)
  doc.setFont('helvetica', 'normal')
  doc.text('Valable pour l\'année en cours', W - 5, 51, { align: 'right' })

  doc.setFillColor(...GOLD)
  doc.rect(0, 52, W, 2, 'F')

  const filename = 'Carte_ETIA_' + (user.nom || '') + '_' + (user.prenoms || '') + '.pdf'

  if (action === 'print') {
    const blob = doc.output('blob')
    const url = URL.createObjectURL(blob)
    const win = window.open(url, '_blank')
    if (win) setTimeout(() => win.print(), 800)
  } else {
    doc.save(filename)
  }

  return filename
}

export default function CarteIdentiteModal({ user, open, onClose }) {
  const [loading, setLoading] = useState(false)

  const handle = async (action) => {
    setLoading(true)
    try {
      let photoBase64 = null
      if (user.photo) {
        try {
          const r = await fetch('http://localhost:3000' + user.photo)
          const blob = await r.blob()
          photoBase64 = await new Promise((res) => {
            const rd = new FileReader()
            rd.onload = () => res(rd.result)
            rd.readAsDataURL(blob)
          })
        } catch { /* pas de photo */ }
      }
      const filename = await generateCarte({ ...user, photoBase64 }, action)
      if (action === 'download') toast.success('Carte téléchargée : ' + filename)
    } catch {
      toast.error('Erreur génération carte')
    } finally {
      setLoading(false)
    }
  }

  const roleColors = {
    eleve: { gradient: 'linear-gradient(135deg, #1c1f4d 0%, #3d42c8 100%)', label: 'ÉLÈVE' },
    prof:  { gradient: 'linear-gradient(135deg, #92400e 0%, #d97706 100%)', label: 'PROFESSEUR' },
    admin: { gradient: 'linear-gradient(135deg, #064e3b 0%, #059669 100%)', label: 'ADMINISTRATEUR' },
  }
  const cfg = roleColors[user?.role] || roleColors.eleve

  return (
    <Modal open={open} onClose={onClose}
      title={"Carte d'identité — " + (user ? user.prenoms + ' ' + user.nom : '')}
      size="md">
      {user && (
        <div>
          {/* Aperçu carte */}
          <div style={{ background: cfg.gradient, borderRadius: 12, padding: 16, marginBottom: 16, color: 'white', position: 'relative', overflow: 'hidden', boxShadow: '0 8px 32px rgba(0,0,0,0.3)' }}>
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 4, background: '#f59e0b' }} />

            <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start', marginTop: 4 }}>
              {/* Photo */}
              <div style={{ width: 64, height: 80, borderRadius: 8, background: 'rgba(255,255,255,0.15)', border: '2px solid rgba(255,255,255,0.3)', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                {user.photo
                  ? <img src={'http://localhost:3000' + user.photo} alt="photo" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  : <span style={{ fontSize: 28, fontWeight: 'bold', color: 'rgba(255,255,255,0.7)' }}>{user.nom ? user.nom[0] : '?'}</span>
                }
              </div>

              {/* Infos */}
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 8, color: '#f59e0b', fontWeight: 'bold', letterSpacing: 2, marginBottom: 2 }}>ETIA</div>
                <div style={{ fontSize: 7, color: 'rgba(255,255,255,0.6)', marginBottom: 2 }}>CARTE D'IDENTITÉ SCOLAIRE</div>
                <div style={{ fontSize: 9, color: '#f59e0b', fontWeight: 'bold', marginBottom: 8 }}>{cfg.label}</div>
                <div style={{ fontSize: 14, fontWeight: 'bold', marginBottom: 6 }}>{user.prenoms} {user.nom}</div>
                {[
                  ['Classe / Poste', user.classe || user.role],
                  ['Naissance',      user.date_naissance ? new Date(user.date_naissance).toLocaleDateString('fr-FR') : '—'],
                  ['Téléphone',      user.numero_tel || '—'],
                  ['Email',          user.email],
                  ['Matricule',      'ETIA-' + String(user.id).padStart(4, '0')],
                ].map(item => (
                  <div key={item[0]} style={{ display: 'flex', gap: 8, fontSize: 10, marginBottom: 2 }}>
                    <span style={{ color: 'rgba(255,255,255,0.5)', minWidth: 80 }}>{item[0]} :</span>
                    <span style={{ color: 'white', fontWeight: 500 }}>{item[1]}</span>
                  </div>
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 12, borderTop: '1px solid rgba(255,255,255,0.2)', paddingTop: 8 }}>
              <span style={{ fontSize: 8, color: 'rgba(255,255,255,0.5)' }}>Année scolaire 2024-2025</span>
              <span style={{ fontSize: 8, color: 'rgba(255,255,255,0.5)' }}>Valable pour l'année en cours</span>
            </div>
            <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 3, background: '#f59e0b' }} />
          </div>

          {!user.photo && (
            <div style={{ background: '#fff8e1', border: '1px solid #f59e0b', borderRadius: 10, padding: 10, marginBottom: 12, fontSize: 12, color: '#92400e' }}>
              💡 Conseil : Modifiez la fiche pour ajouter une photo sur la carte.
            </div>
          )}

          <div style={{ display: 'flex', gap: 10 }}>
            <button onClick={() => handle('download')} disabled={loading} className="btn-secondary" style={{ flex: 1 }}>
              <Download size={15} /> Télécharger PDF
            </button>
            <button onClick={() => handle('print')} disabled={loading} className="btn-primary" style={{ flex: 1 }}>
              <Printer size={15} /> Imprimer
            </button>
          </div>
        </div>
      )}
    </Modal>
  )
}
