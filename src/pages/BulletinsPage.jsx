import { useEffect, useState } from 'react'
import { noteAPI, classeAPI, utilisateurAPI } from '../services/api'
import { useAuth } from '../context/AuthContext'
import PageHeader from '../components/PageHeader'
import Spinner from '../components/Spinner'
import { toast } from '../components/Toast'
import { ChevronDown, Award, Users, Printer, Download } from 'lucide-react'
import { generateBulletinPDF } from '../utils/generateBulletin'

function AppreciationBadge({ moy }) {
  if (!moy && moy !== 0) return <span className="badge bg-ink-100 text-ink-400">—</span>
  if (moy >= 16) return <span className="badge badge-success">Très Bien</span>
  if (moy >= 14) return <span className="badge badge-success">Bien</span>
  if (moy >= 12) return <span className="badge bg-blue-100 text-blue-600">Assez Bien</span>
  if (moy >= 10) return <span className="badge badge-warning">Passable</span>
  return <span className="badge badge-danger">Insuffisant</span>
}

function MoyBar({ moy }) {
  if (!moy && moy !== 0) return <div className="h-2 bg-ink-100 rounded-full w-full" />
  const pct = Math.min((moy / 20) * 100, 100)
  const color = moy >= 14 ? 'bg-sage-400' : moy >= 10 ? 'bg-amber-400' : 'bg-rose-400'
  return (
    <div className="h-2 bg-ink-100 rounded-full w-full overflow-hidden">
      <div className={`h-full rounded-full transition-all duration-700 ${color}`} style={{ width: pct + '%' }} />
    </div>
  )
}

export default function BulletinsPage() {
  const { user } = useAuth()
  const [classes, setClasses]               = useState([])
  const [selectedClasse, setSelectedClasse] = useState('')
  const [bulletin, setBulletin]             = useState(null)
  const [eleves, setEleves]                 = useState([])
  const [selectedEleve, setSelectedEleve]   = useState('')
  const [eleveBulletin, setEleveBulletin]   = useState(null)
  const [loading, setLoading]               = useState(false)
  const [mode, setMode]                     = useState(user?.role === 'eleve' ? 'eleve' : 'classe')

  useEffect(() => {
    classeAPI.getAll().then(r => setClasses(r.data.data))
    utilisateurAPI.getAll('eleve').then(r => setEleves(r.data.data))
    if (user?.role === 'eleve') {
      setLoading(true)
      noteAPI.bulletinEleve(user.id).then(r => setEleveBulletin(r.data.data)).finally(() => setLoading(false))
    }
  }, [])

  const loadBulletinClasse = async (id) => {
    if (!id) return
    setLoading(true)
    try { const r = await noteAPI.bulletinClasse(id); setBulletin(r.data.data) }
    catch { toast.error('Erreur chargement bulletin') }
    finally { setLoading(false) }
  }

  const loadBulletinEleve = async (id) => {
    if (!id) return
    setLoading(true)
    try { const r = await noteAPI.bulletinEleve(id); setEleveBulletin(r.data.data) }
    catch { toast.error('Erreur chargement bulletin') }
    finally { setLoading(false) }
  }

  const handleExport = (action) => {
    if (!eleveBulletin) return toast.error('Aucun bulletin à exporter')
    try {
      const filename = generateBulletinPDF(eleveBulletin, action)
      if (action === 'download') toast.success('PDF téléchargé : ' + filename)
    } catch (e) {
      toast.error('Erreur lors de la génération du PDF')
    }
  }

  return (
    <div>
      <PageHeader title="Bulletins scolaires" subtitle="Moyennes, classements et appréciations" />

      {user?.role !== 'eleve' && (
        <div className="flex gap-2 mb-6">
          {[['classe', 'Par classe', Users], ['eleve', 'Par élève', Award]].map(([val, lbl, Icon]) => (
            <button key={val} onClick={() => setMode(val)}
              className={'flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ' + (mode === val ? 'bg-ink-600 text-white' : 'bg-white text-ink-500 border border-ink-200 hover:border-ink-400')}>
              <Icon size={15} />{lbl}
            </button>
          ))}
        </div>
      )}

      {mode === 'classe' && user?.role !== 'eleve' && (
        <>
          <div className="flex gap-3 mb-6 items-center">
            <div className="relative">
              <select value={selectedClasse} onChange={e => { setSelectedClasse(e.target.value); loadBulletinClasse(e.target.value) }}
                className="input w-48 appearance-none pr-8">
                <option value="">Choisir une classe</option>
                {classes.map(c => <option key={c.id} value={c.id}>{c.libelle}</option>)}
              </select>
              <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-400 pointer-events-none" />
            </div>
          </div>
          {loading && <Spinner />}
          {bulletin && !loading && (
            <>
              {bulletin.stats_classe && (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                  {[
                    ['Élèves', bulletin.stats_classe.nombre_eleves],
                    ['Moyenne classe', bulletin.stats_classe.moyenne_classe + '/20'],
                    ['Meilleure moy.', bulletin.stats_classe.meilleure_moyenne + '/20'],
                    ['Plus basse moy.', bulletin.stats_classe.plus_basse_moyenne + '/20'],
                  ].map(([label, val]) => (
                    <div key={label} className="card text-center">
                      <p className="text-xl font-display font-bold text-ink-900">{val}</p>
                      <p className="text-xs text-ink-400 mt-1">{label}</p>
                    </div>
                  ))}
                </div>
              )}
              <div className="card p-0 overflow-hidden">
                <table className="w-full">
                  <thead>
                    <tr>{['Rang','Élève','Nb notes','Moyenne','Progression','Appréciation'].map(h => <th key={h} className="table-header text-left">{h}</th>)}</tr>
                  </thead>
                  <tbody>
                    {bulletin.bulletins.map((b, i) => (
                      <tr key={b.eleve.id} className="hover:bg-ink-50/40 transition-colors">
                        <td className="table-cell">
                          <span className={'w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold ' + (i===0?'bg-amber-100 text-amber-600':i===1?'bg-ink-100 text-ink-600':i===2?'bg-amber-50 text-amber-500':'text-ink-400')}>
                            {b.rang ?? '—'}
                          </span>
                        </td>
                        <td className="table-cell">
                          <div className="flex items-center gap-2">
                            <div className="w-7 h-7 rounded-lg bg-ink-100 flex items-center justify-center text-ink-600 font-bold text-xs">{b.eleve.nom[0]}</div>
                            <p className="font-medium text-ink-800">{b.eleve.prenoms} {b.eleve.nom}</p>
                          </div>
                        </td>
                        <td className="table-cell text-ink-500">{b.notes.length}</td>
                        <td className="table-cell"><span className="font-mono font-semibold text-ink-800">{b.moyenne !== null ? b.moyenne + '/20' : '—'}</span></td>
                        <td className="table-cell w-32"><MoyBar moy={b.moyenne} /></td>
                        <td className="table-cell"><AppreciationBadge moy={b.moyenne} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </>
      )}

      {(mode === 'eleve' || user?.role === 'eleve') && (
        <>
          {user?.role !== 'eleve' && (
            <div className="flex gap-3 mb-6 items-center flex-wrap">
              <div className="relative">
                <select value={selectedEleve} onChange={e => { setSelectedEleve(e.target.value); loadBulletinEleve(e.target.value) }}
                  className="input w-64 appearance-none pr-8">
                  <option value="">Choisir un élève</option>
                  {eleves.map(e => <option key={e.id} value={e.id}>{e.prenoms} {e.nom}</option>)}
                </select>
                <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-400 pointer-events-none" />
              </div>
              {eleveBulletin && (
                <>
                  <button onClick={() => handleExport('download')} className="btn-secondary"><Download size={15} /> Télécharger PDF</button>
                  <button onClick={() => handleExport('print')} className="btn-primary"><Printer size={15} /> Imprimer</button>
                </>
              )}
            </div>
          )}

          {loading && <Spinner />}

          {eleveBulletin && !loading && (
            <>
              {user?.role === 'eleve' && (
                <div className="flex gap-3 justify-end mb-4">
                  <button onClick={() => handleExport('download')} className="btn-secondary"><Download size={15} /> Télécharger PDF</button>
                  <button onClick={() => handleExport('print')} className="btn-primary"><Printer size={15} /> Imprimer</button>
                </div>
              )}

              <div className="space-y-6">
                <div className="card flex items-center gap-5">
                  <div className="w-14 h-14 rounded-2xl bg-ink-100 flex items-center justify-center text-ink-700 font-display font-bold text-2xl">
                    {eleveBulletin.utilisateur?.nom?.[0]}
                  </div>
                  <div className="flex-1">
                    <h2 className="font-display text-xl text-ink-900">{eleveBulletin.utilisateur?.prenoms} {eleveBulletin.utilisateur?.nom}</h2>
                    <p className="text-sm text-ink-400">Classe : {eleveBulletin.utilisateur?.classe || '—'}</p>
                  </div>
                  <div className="ml-auto text-right">
                    <p className="text-3xl font-display font-bold text-ink-900">
                      {eleveBulletin.moyenne_generale ?? '—'}
                      {eleveBulletin.moyenne_generale && <span className="text-lg text-ink-400">/20</span>}
                    </p>
                    <AppreciationBadge moy={eleveBulletin.moyenne_generale} />
                  </div>
                </div>

                {eleveBulletin.rang && (
                  <div className="grid grid-cols-3 gap-4">
                    {[
                      ['Rang dans la classe',   eleveBulletin.rang,                 'text-amber-500'],
                      ['Élèves dans la classe', eleveBulletin.total_eleves_classe,  'text-ink-700'],
                      ['Notes enregistrées',    eleveBulletin.notes?.length || 0,   'text-sage-600'],
                    ].map(([label, val, color]) => (
                      <div key={label} className="card text-center">
                        <p className={'text-3xl font-display font-bold ' + color}>{val}</p>
                        <p className="text-xs text-ink-400 mt-1">{label}</p>
                      </div>
                    ))}
                  </div>
                )}

                <div className="card p-0 overflow-hidden">
                  <div className="table-header px-4 py-3 bg-ink-50/60 border-b border-ink-100">Notes par matière</div>
                  {!eleveBulletin.notes?.length ? (
                    <p className="text-center text-ink-400 text-sm py-8">Aucune note enregistrée</p>
                  ) : (
                    <table className="w-full">
                      <thead><tr>{['Matière','Note','Progression','Appréciation'].map(h => <th key={h} className="table-header text-left">{h}</th>)}</tr></thead>
                      <tbody>
                        {eleveBulletin.notes.map(n => (
                          <tr key={n.id} className="hover:bg-ink-50/40">
                            <td className="table-cell font-medium text-ink-800">{n.matiere}</td>
                            <td className="table-cell font-mono font-semibold text-ink-800">{n.valeur}/20</td>
                            <td className="table-cell w-40"><MoyBar moy={parseFloat(n.valeur)} /></td>
                            <td className="table-cell"><AppreciationBadge moy={parseFloat(n.valeur)} /></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              </div>
            </>
          )}
        </>
      )}
    </div>
  )
}
