// ============================================
//  GÉNÉRATEUR CARTE D'IDENTITÉ SCOLAIRE
//  Fichier : src/utils/generateCarteIdentite.js
//  100% côté client — jsPDF
// ============================================
import { jsPDF } from 'jspdf'

/**
 * Génère la carte d'identité scolaire d'un élève en PDF
 * @param {Object} eleve  - Données complètes de l'élève
 * @param {string} action - 'download' ou 'print'
 */
export async function generateCarteIdentite(eleve, action = 'download') {
  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: [85.6, 54], // Format carte bancaire standard
  })

  const W = 85.6
  const H = 54

  const NAVY  = [28, 31, 77]
  const WHITE = [255, 255, 255]
  const LIGHT = [240, 244, 255]
  const GOLD  = [245, 158, 11]
  const GRAY  = [120, 120, 140]

  // ── Fond dégradé ─────────────────────────
  doc.setFillColor(...NAVY)
  doc.rect(0, 0, W, H, 'F')

  // Bande décorative dorée en haut
  doc.setFillColor(...GOLD)
  doc.rect(0, 0, W, 3, 'F')

  // Zone blanche principale
  doc.setFillColor(...WHITE)
  doc.roundedRect(2, 5, W - 4, H - 9, 2, 2, 'F')

  // ── En-tête ───────────────────────────────
  doc.setFillColor(...NAVY)
  doc.roundedRect(2, 5, W - 4, 10, 2, 2, 'F')
  doc.setFillColor(...NAVY)
  doc.rect(2, 9, W - 4, 6, 'F') // Carré pour couvrir coins arrondis bas

  doc.setTextColor(...GOLD)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(7)
  doc.text('ETIA', 5, 10.5)

  doc.setTextColor(...WHITE)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(6)
  doc.text("École des Transmissions et de l'Informatique des Armées", W / 2, 10.5, { align: 'center' })

  doc.setFillColor(...GOLD)
  doc.rect(2, 13.5, W - 4, 0.8, 'F')

  doc.setTextColor(...WHITE)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(5.5)
  doc.text('CARTE D\'IDENTITÉ SCOLAIRE', W / 2, 13, { align: 'center' })

  // ── Photo ─────────────────────────────────
  const photoX = 5
  const photoY = 17
  const photoW = 18
  const photoH = 22

  // Cadre photo
  doc.setDrawColor(...NAVY)
  doc.setLineWidth(0.5)
  doc.setFillColor(...LIGHT)
  doc.rect(photoX, photoY, photoW, photoH, 'FD')

  if (eleve.photoBase64) {
    try {
      const ext = eleve.photoBase64.startsWith('data:image/png') ? 'PNG' : 'JPEG'
      doc.addImage(eleve.photoBase64, ext, photoX, photoY, photoW, photoH)
    } catch {
      // Si l'image échoue, afficher initiales
      doc.setTextColor(...NAVY)
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(14)
      doc.text(
        (eleve.nom?.[0] || '?').toUpperCase(),
        photoX + photoW / 2, photoY + photoH / 2 + 2,
        { align: 'center' }
      )
    }
  } else {
    // Initiales si pas de photo
    doc.setTextColor(...NAVY)
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(14)
    doc.text(
      (eleve.nom?.[0] || '?').toUpperCase(),
      photoX + photoW / 2, photoY + photoH / 2 + 2,
      { align: 'center' }
    )
    doc.setFontSize(5)
    doc.setTextColor(...GRAY)
    doc.setFont('helvetica', 'normal')
    doc.text('PHOTO', photoX + photoW / 2, photoY + photoH - 2, { align: 'center' })
  }

  // ── Informations ──────────────────────────
  const infoX = photoX + photoW + 4
  let infoY = 18

  const line = (label, value, bold = false) => {
    if (!value) return
    doc.setTextColor(...GRAY)
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(4.5)
    doc.text(label, infoX, infoY)

    doc.setTextColor(...NAVY)
    doc.setFont('helvetica', bold ? 'bold' : 'normal')
    doc.setFontSize(bold ? 6 : 5.5)
    doc.text(String(value), infoX, infoY + 3.5)

    // Ligne séparatrice
    doc.setDrawColor(220, 225, 240)
    doc.setLineWidth(0.2)
    doc.line(infoX, infoY + 5, W - 5, infoY + 5)

    infoY += 6.5
  }

  line('NOM & PRÉNOMS', (eleve.prenoms + ' ' + eleve.nom).toUpperCase(), true)
  line('CLASSE', eleve.classe || '—')
  line('DATE DE NAISSANCE', eleve.date_naissance ? new Date(eleve.date_naissance).toLocaleDateString('fr-FR') : '—')
  line('N° TÉLÉPHONE', eleve.numero_tel || '—')
  line('MATRICULE', 'ETIA-' + String(eleve.id).padStart(4, '0'))

  // ── Pied de carte ─────────────────────────
  const footerY = H - 6
  doc.setFillColor(...NAVY)
  doc.rect(2, footerY, W - 4, 5, 'F')

  doc.setTextColor(...GOLD)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(4)
  doc.text("Année scolaire 2024-2025", 5, footerY + 3)

  doc.setTextColor(...WHITE)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(4)
  doc.text("Valable pour l'année en cours", W - 5, footerY + 3, { align: 'right' })

  // Bande dorée bas
  doc.setFillColor(...GOLD)
  doc.rect(0, H - 2, W, 2, 'F')

  // ── Export ────────────────────────────────
  const filename = 'Carte_ETIA_' + eleve.nom + '_' + eleve.prenoms + '.pdf'

  if (action === 'print') {
    const blob = doc.output('blob')
    const url  = URL.createObjectURL(blob)
    const win  = window.open(url, '_blank')
    if (win) setTimeout(() => win.print(), 800)
  } else {
    doc.save(filename)
  }

  return filename
}
