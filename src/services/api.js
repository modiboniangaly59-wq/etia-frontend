import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
})

// Injecter le token JWT automatiquement
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Rediriger vers login si token expiré
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

// ── Auth ──────────────────────────────────────
export const authAPI = {
  login:   (data) => api.post('/auth/login', data),
  register:(data) => api.post('/auth/register', data),
  profile: ()     => api.get('/auth/profile'),
}

// ── Utilisateurs ─────────────────────────────
export const utilisateurAPI = {
  getAll:    (role) => api.get('/utilisateurs', { params: role ? { role } : {} }),
  getById:   (id)   => api.get(`/utilisateurs/${id}`),
  getByClasse:(id)  => api.get(`/utilisateurs/classe/${id}`),
  update:    (id, data) => api.put(`/utilisateurs/${id}`, data),
  delete:    (id)   => api.delete(`/utilisateurs/${id}`),
  register:  (data) => api.post('/auth/register', data),
}

// ── Classes ───────────────────────────────────
export const classeAPI = {
  getAll:  ()        => api.get('/classes'),
  getById: (id)      => api.get(`/classes/${id}`),
  create:  (data)    => api.post('/classes', data),
  update:  (id,data) => api.put(`/classes/${id}`, data),
  delete:  (id)      => api.delete(`/classes/${id}`),
}

// ── Matières ──────────────────────────────────
export const matiereAPI = {
  getAll:     ()        => api.get('/matieres'),
  getById:    (id)      => api.get(`/matieres/${id}`),
  getByClasse:(id)      => api.get(`/matieres/classe/${id}`),
  create:     (data)    => api.post('/matieres', data),
  update:     (id,data) => api.put(`/matieres/${id}`, data),
  delete:     (id)      => api.delete(`/matieres/${id}`),
}

// ── Notes ─────────────────────────────────────
export const noteAPI = {
  getAll:        ()        => api.get('/notes'),
  create:        (data)    => api.post('/notes', data),
  update:        (id,data) => api.put(`/notes/${id}`, data),
  delete:        (id)      => api.delete(`/notes/${id}`),
  getByEleve:    (id)      => api.get(`/notes/utilisateur/${id}`),
  bulletinEleve: (id)      => api.get(`/notes/bulletin/${id}`),
  bulletinClasse:(id)      => api.get(`/notes/bulletin/classe/${id}`),
  statsGlobales: ()        => api.get('/notes/stats'),
  statsClasse:   (id)      => api.get(`/notes/stats/classe/${id}`),
}

// ── Trimestres ────────────────────────────────
export const trimestreAPI = {
  getAll:   ()        => api.get('/trimestres'),
  getActif: ()        => api.get('/trimestres/actif'),
  getById:  (id)      => api.get(`/trimestres/${id}`),
  getStats: (id)      => api.get(`/trimestres/${id}/stats`),
  create:   (data)    => api.post('/trimestres', data),
  update:   (id,data) => api.put(`/trimestres/${id}`, data),
  setActif: (id)      => api.patch(`/trimestres/${id}/actif`),
  delete:   (id)      => api.delete(`/trimestres/${id}`),
}

// ── Emploi du temps ───────────────────────────
export const emploiAPI = {
  getAll:      ()        => api.get('/emploi-du-temps'),
  getByClasse: (id)      => api.get(`/emploi-du-temps/classe/${id}`),
  getByProf:   (id)      => api.get(`/emploi-du-temps/prof/${id}`),
  create:      (data)    => api.post('/emploi-du-temps', data),
  update:      (id,data) => api.put(`/emploi-du-temps/${id}`, data),
  delete:      (id)      => api.delete(`/emploi-du-temps/${id}`),
}

// ── Messages ──────────────────────────────────
export const messageAPI = {
  getReceived: ()        => api.get('/messages/recus'),
  getSent:     ()        => api.get('/messages/envoyes'),
  getUnread:   ()        => api.get('/messages/non-lus'),
  getById:     (id)      => api.get(`/messages/${id}`),
  send:        (data)    => api.post('/messages', data),
  delete:      (id)      => api.delete(`/messages/${id}`),
}

// ── Historique ────────────────────────────────
export const historiqueAPI = {
  getAll:         (limit) => api.get('/historique', { params: { limit } }),
  getMine:        ()      => api.get('/historique/moi'),
  getByRessource: (r)     => api.get(`/historique/ressource/${r}`),
  cleanup:        ()      => api.delete('/historique/cleanup'),
}

export default api
