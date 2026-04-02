// ============================================
//  GÉNÉRATEUR PDF — BULLETIN SCOLAIRE
//  Fichier : src/utils/generateBulletin.js
//  100% côté client — aucun serveur requis
// ============================================
import { jsPDF } from 'jspdf'

const getApp = (v) => {
  if (v >= 16) return 'Très Bien'
  if (v >= 14) return 'Bien'
  if (v >= 12) return 'Assez Bien'
  if (v >= 10) return 'Passable'
  return 'Insuffisant'
}
const getColor = (v) => {
  if (v >= 14) return [42, 122, 75]
  if (v >= 10) return [217, 119, 6]
  return [225, 29, 72]
}

/**
 * Génère le bulletin PDF d'un élève
 * @param {Object} bulletin - Données du bulletin (utilisateur, notes, moyenne_generale, appreciation, rang, total_eleves_classe)
 * @param {string} action   - 'download' (télécharge) ou 'print' (ouvre pour impression)
 */
export function generateBulletinPDF(bulletin, action = 'download') {
  const { utilisateur, notes, moyenne_generale, appreciation, rang, total_eleves_classe } = bulletin

  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })
  const W = 210
  const margin = 15
  const contentW = W - margin * 2
  let y = 15

  const NAVY  = [28, 31, 77]
  const WHITE = [255, 255, 255]
  const LIGHT = [240, 244, 255]
  const GRAY  = [100, 100, 120]

  // ── En-tête ───────────────────────────────
  doc.setFillColor(...NAVY)
  doc.rect(0, 0, W, 38, 'F')

  doc.setTextColor(...WHITE)
  doc.setFontSize(22)
  doc.setFont('helvetica', 'bold')
  doc.text('ETIA', margin, 15)

  doc.setFontSize(8)
  doc.setFont('helvetica', 'normal')
  doc.text("École des Transmissions et de l'Informatique des Armées", margin, 21)
  doc.text("S'instruire · Vaincre par les ondes", margin, 26)

  doc.setFontSize(15)
  doc.setFont('helvetica', 'bold')
  doc.text('BULLETIN SCOLAIRE', W / 2, 33, { align: 'center' })

  y = 48

  // ── Infos élève ───────────────────────────
  doc.setFillColor(...LIGHT)
  doc.roundedRect(margin, y, contentW, 24, 3, 3, 'F')

  doc.setTextColor(...NAVY)
  doc.setFontSize(14)
  doc.setFont('helvetica', 'bold')
  doc.text(`${utilisateur?.prenoms} ${utilisateur?.nom}`, margin + 4, y + 9)

  doc.setFontSize(9)
  doc.setFont('helvetica', 'normal')
  doc.setTextColor(...GRAY)
  doc.text(`Classe : ${utilisateur?.classe || '—'}`, margin + 4, y + 16)
  doc.text(`Sexe : ${utilisateur?.sexe === 'M' ? 'Masculin' : utilisateur?.sexe === 'F' ? 'Féminin' : '—'}`, margin + 4, y + 21)

  if (rang) {
    doc.setTextColor(...NAVY)
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(10)
    doc.text(`Rang : ${rang} / ${total_eleves_classe}`, W - margin - 4, y + 9, { align: 'right' })
  }
  doc.setTextColor(...GRAY)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9)
  doc.text(`Date : ${new Date().toLocaleDateString('fr-FR')}`, W - margin - 4, y + 16, { align: 'right' })

  y += 32

  // ── En-tête tableau ───────────────────────
  doc.setFillColor(...NAVY)
  doc.roundedRect(margin, y, contentW, 9, 2, 2, 'F')

  doc.setTextColor(...WHITE)
  doc.setFontSize(8)
  doc.setFont('helvetica', 'bold')
  doc.text('MATIÈRE',       margin + 4,  y + 6)
  doc.text('NOTE /20',      margin + 95, y + 6, { align: 'center' })
  doc.text('COEFFICIENT',   margin + 120, y + 6, { align: 'center' })
  doc.text('APPRÉCIATION',  margin + 155, y + 6, { align: 'center' })

  y += 9

  // ── Lignes notes ──────────────────────────
  ;(notes || []).forEach((n, i) => {
    const v   = parseFloat(n.valeur)
    const app = getApp(v)
    const clr = getColor(v)
    const bg  = i % 2 === 0 ? WHITE : [248, 250, 255]
    const rowH = 8

    doc.setFillColor(...bg)
    doc.rect(margin, y, contentW, rowH, 'F')
    doc.setDrawColor(220, 225, 240)
    doc.setLineWidth(0.2)
    doc.line(margin, y + rowH, margin + contentW, y + rowH)

    // Matière
    doc.setTextColor(30, 30, 60)
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(9)
    doc.text(n.matiere, margin + 4, y + 5.5)

    // Note
    doc.setTextColor(...clr)
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(10)
    doc.text(String(n.valeur), margin + 95, y + 5.5, { align: 'center' })

    // Coeff
    doc.setTextColor(...GRAY)
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(9)
    doc.text('1', margin + 120, y + 5.5, { align: 'center' })

    // Appréciation
    doc.setTextColor(...clr)
    doc.setFontSize(8)
    doc.text(app, margin + 155, y + 5.5, { align: 'center' })

    y += rowH
  })

  y += 8

  // ── Moyenne générale ──────────────────────
  doc.setFillColor(...NAVY)
  doc.roundedRect(margin, y, contentW, 14, 3, 3, 'F')

  doc.setTextColor(...WHITE)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(11)
  doc.text('Moyenne Générale', margin + 4, y + 9)

  doc.setFontSize(15)
  doc.text(`${moyenne_generale ?? '—'}/20`, W / 2, y + 9, { align: 'center' })

  doc.setFontSize(10)
  doc.setFont('helvetica', 'italic')
  doc.text(appreciation || '', W - margin - 4, y + 9, { align: 'right' })

  y += 22

  // ── Observations ─────────────────────────
  doc.setDrawColor(...NAVY)
  doc.setLineWidth(0.4)
  doc.roundedRect(margin, y, contentW, 22, 2, 2)

  doc.setTextColor(...NAVY)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(8)
  doc.text('OBSERVATIONS DU DIRECTEUR', margin + 3, y + 6)

  doc.setDrawColor(200, 210, 230)
  doc.setLineWidth(0.3)
  doc.line(margin + 3, y + 14, margin + contentW - 3, y + 14)

  y += 30

  // ── Signatures ───────────────────────────
  const sigW = (contentW - 10) / 3
  const sigs = ['Signature du Professeur', 'Cachet et Signature\ndu Directeur', 'Signature des Parents']

  sigs.forEach((label, i) => {
    const sx = margin + i * (sigW + 5)
    doc.setDrawColor(...NAVY)
    doc.setLineWidth(0.4)
    doc.line(sx, y + 15, sx + sigW, y + 15)
    doc.setTextColor(...GRAY)
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(7)
    const lines = doc.splitTextToSize(label, sigW)
    doc.text(lines, sx + sigW / 2, y + 20, { align: 'center' })
  })

  // ── Pied de page ─────────────────────────
  doc.setFillColor(...NAVY)
  doc.rect(0, 285, W, 12, 'F')
  doc.setTextColor(...WHITE)
  doc.setFontSize(7)
  doc.setFont('helvetica', 'normal')
  doc.text(
    "ETIA — École des Transmissions et de l'Informatique des Armées — Document officiel",
    W / 2, 292, { align: 'center' }
  )

  // ── Sortie ────────────────────────────────
  const nom      = utilisateur?.nom?.replace(/\s+/g, '_') || 'Eleve'
  const prenom   = utilisateur?.prenoms?.replace(/\s+/g, '_') || ''
  const filename = `Bulletin_${nom}_${prenom}_${new Date().getFullYear()}.pdf`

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
