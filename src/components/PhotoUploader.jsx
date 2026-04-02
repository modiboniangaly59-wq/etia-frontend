// ============================================
//  COMPOSANT : PHOTO UPLOADER + CAMÉRA
//  Fonctionne en mode AJOUT et MODIFICATION
//  Permet : upload fichier OU prise de photo
// ============================================
import { useRef, useState } from 'react'
import { Camera, Upload, X, RefreshCw, Check } from 'lucide-react'
import api from '../services/api'
import { toast } from './Toast'

export default function PhotoUploader({ user, onUpdate, onFileSelect, size = 80 }) {
  const fileRef    = useRef(null)
  const videoRef   = useRef(null)
  const canvasRef  = useRef(null)
  const streamRef  = useRef(null)

  const [preview, setPreview]     = useState(user && user.photo ? 'http://localhost:3000' + user.photo : null)
  const [uploading, setUploading] = useState(false)
  const [camOpen, setCamOpen]     = useState(false)
  const [captured, setCaptured]   = useState(false)

  // ── Ouvrir la caméra ─────────────────────
  const openCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 400, height: 400, facingMode: 'user' }
      })
      streamRef.current = stream
      setCamOpen(true)
      setCaptured(false)
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream
          videoRef.current.play()
        }
      }, 100)
    } catch {
      toast.error('Impossible d\'accéder à la caméra. Vérifiez les permissions.')
    }
  }

  // ── Fermer la caméra ──────────────────────
  const closeCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop())
      streamRef.current = null
    }
    setCamOpen(false)
    setCaptured(false)
  }

  // ── Prendre la photo ──────────────────────
  const capture = () => {
    const video  = videoRef.current
    const canvas = canvasRef.current
    if (!video || !canvas) return
    canvas.width  = video.videoWidth  || 400
    canvas.height = video.videoHeight || 400
    canvas.getContext('2d').drawImage(video, 0, 0)
    const dataUrl = canvas.toDataURL('image/jpeg', 0.85)
    setPreview(dataUrl)
    setCaptured(true)
    // Mettre en pause la vidéo
    video.pause()
  }

  // ── Reprendre (réessayer) ─────────────────
  const retake = () => {
    setCaptured(false)
    setPreview(null)
    if (videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current
      videoRef.current.play()
    }
  }

  // ── Confirmer la photo capturée ───────────
  const confirmCapture = async () => {
    const canvas = canvasRef.current
    if (!canvas) return
    canvas.toBlob(async (blob) => {
      const file = new File([blob], 'photo_camera.jpg', { type: 'image/jpeg' })
      closeCamera()

      if (!user || !user.id) {
        if (onFileSelect) onFileSelect(file)
        return
      }

      // Upload immédiat si utilisateur existant
      setUploading(true)
      try {
        const fd = new FormData()
        fd.append('photo', file)
        const r = await api.post('/upload/photo/' + user.id, fd, {
          headers: { 'Content-Type': 'multipart/form-data' }
        })
        if (onUpdate) onUpdate(r.data.data.photo)
        toast.success('Photo enregistrée !')
      } catch {
        toast.error('Erreur upload photo')
      } finally {
        setUploading(false)
      }
    }, 'image/jpeg', 0.85)
  }

  // ── Upload depuis fichier ──────────────────
  const handleFile = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => setPreview(ev.target.result)
    reader.readAsDataURL(file)

    if (!user || !user.id) {
      if (onFileSelect) onFileSelect(file)
      return
    }
    setUploading(true)
    try {
      const fd = new FormData()
      fd.append('photo', file)
      const r = await api.post('/upload/photo/' + user.id, fd, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      if (onUpdate) onUpdate(r.data.data.photo)
      toast.success('Photo mise à jour !')
    } catch {
      toast.error('Erreur upload photo')
    } finally {
      setUploading(false)
    }
  }

  // ── Supprimer la photo ────────────────────
  const handleRemove = async () => {
    setPreview(null)
    if (onFileSelect) onFileSelect(null)
    if (!user || !user.id) return
    try {
      await api.delete('/upload/photo/' + user.id)
      if (onUpdate) onUpdate(null)
      toast.success('Photo supprimée')
    } catch {
      toast.error('Erreur suppression photo')
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', flexShrink: 0 }}>

      {/* Zone photo principale */}
      <div style={{ position: 'relative', width: size, height: size, borderRadius: 14, overflow: 'hidden', background: '#f0f4ff', border: '2px solid #6070f0', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {preview ? (
          <>
            <img src={preview} alt="photo" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            <button
              type="button"
              onClick={handleRemove}
              style={{ position: 'absolute', top: 3, right: 3, background: 'rgba(225,29,72,0.9)', border: 'none', borderRadius: '50%', width: 20, height: 20, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}
            >
              <X size={11} />
            </button>
          </>
        ) : (
          <div style={{ textAlign: 'center', color: '#8093f8' }}>
            <Camera size={28} />
            <p style={{ fontSize: '9px', margin: '3px 0 0', color: '#8093f8' }}>Photo</p>
          </div>
        )}
        {uploading && (
          <div style={{ position: 'absolute', inset: 0, background: 'rgba(255,255,255,0.85)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ width: 24, height: 24, border: '3px solid #6070f0', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
          </div>
        )}
      </div>

      {/* Boutons d'action */}
      <div style={{ display: 'flex', gap: '6px' }}>
        {/* Prendre une photo */}
        <button
          type="button"
          onClick={openCamera}
          title="Prendre une photo"
          style={{ display: 'flex', alignItems: 'center', gap: '4px', padding: '5px 8px', fontSize: '10px', fontWeight: 600, color: '#6070f0', background: '#f0f4ff', border: '1px solid #c7d6fe', borderRadius: '8px', cursor: 'pointer' }}
        >
          <Camera size={12} /> Caméra
        </button>
        {/* Upload fichier */}
        <button
          type="button"
          onClick={() => { if (fileRef.current) fileRef.current.click() }}
          title="Choisir un fichier"
          style={{ display: 'flex', alignItems: 'center', gap: '4px', padding: '5px 8px', fontSize: '10px', fontWeight: 600, color: '#6070f0', background: '#f0f4ff', border: '1px solid #c7d6fe', borderRadius: '8px', cursor: 'pointer' }}
        >
          <Upload size={12} /> Fichier
        </button>
      </div>
      <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" style={{ display: 'none' }} onChange={handleFile} />

      {/* Canvas caché pour capture */}
      <canvas ref={canvasRef} style={{ display: 'none' }} />

      {/* Modal caméra */}
      {camOpen && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 99999, background: 'rgba(28,31,77,0.9)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: '16px' }}>
          {/* Titre */}
          <div style={{ color: 'white', fontSize: '16px', fontWeight: 'bold' }}>
            {captured ? 'Aperçu de la photo' : 'Prise de photo'}
          </div>

          {/* Vidéo / Aperçu */}
          <div style={{ position: 'relative', borderRadius: '16px', overflow: 'hidden', border: '3px solid #6070f0', width: '320px', height: '320px', background: '#000' }}>
            {!captured ? (
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                style={{ width: '100%', height: '100%', objectFit: 'cover', transform: 'scaleX(-1)' }}
              />
            ) : (
              <img src={preview} alt="capture" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            )}
          </div>

          {/* Boutons */}
          <div style={{ display: 'flex', gap: '12px' }}>
            {!captured ? (
              <>
                {/* Capturer */}
                <button
                  type="button"
                  onClick={capture}
                  style={{ width: 60, height: 60, borderRadius: '50%', background: 'white', border: '4px solid #6070f0', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                >
                  <Camera size={24} color="#6070f0" />
                </button>
                {/* Annuler */}
                <button
                  type="button"
                  onClick={closeCamera}
                  style={{ width: 60, height: 60, borderRadius: '50%', background: 'rgba(255,255,255,0.15)', border: '2px solid rgba(255,255,255,0.3)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}
                >
                  <X size={24} />
                </button>
              </>
            ) : (
              <>
                {/* Confirmer */}
                <button
                  type="button"
                  onClick={confirmCapture}
                  style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 24px', borderRadius: '12px', background: '#6070f0', border: 'none', color: 'white', fontSize: '14px', fontWeight: 'bold', cursor: 'pointer' }}
                >
                  <Check size={18} /> Utiliser cette photo
                </button>
                {/* Reprendre */}
                <button
                  type="button"
                  onClick={retake}
                  style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 24px', borderRadius: '12px', background: 'rgba(255,255,255,0.15)', border: '2px solid rgba(255,255,255,0.3)', color: 'white', fontSize: '14px', cursor: 'pointer' }}
                >
                  <RefreshCw size={18} /> Reprendre
                </button>
              </>
            )}
          </div>

          <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '12px' }}>
            {captured ? 'Vérifiez la photo avant de confirmer' : 'Cliquez sur le bouton pour capturer'}
          </p>
        </div>
      )}
    </div>
  )
}
