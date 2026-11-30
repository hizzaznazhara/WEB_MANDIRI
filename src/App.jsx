import { useEffect, useState } from 'react'
import Header from './components/Header.jsx'
import PageIntro from './components/PageIntro.jsx'
import SummaryCard from './components/SummaryCard.jsx'
import VillainForm from './components/VillainForm.jsx'
import VillainList from './components/VillainList.jsx'

const VILLAINS_API = '/api/v1/villains'

async function requestVillains(url = VILLAINS_API, options = {}, token = '') {
  const response = await fetch(url, {
    ...options,
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  })

  if (!response.ok) {
    const payload = await response.json().catch(() => null)
    const message = Array.isArray(payload?.message) ? payload.message.join(', ') : payload?.message
    throw new Error(message || `Permintaan API gagal (${response.status}). Coba lagi sebentar.`)
  }

  if (response.status === 204) return null
  return response.json()
}

export default function App() {
  const [villains, setVillains] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [editingVillain, setEditingVillain] = useState(null)
  const [accessToken, setAccessToken] = useState('')
  const [authMode, setAuthMode] = useState('login')
  const [authEmail, setAuthEmail] = useState('')
  const [authPassword, setAuthPassword] = useState('')
  const [authMessage, setAuthMessage] = useState('')

  async function refreshVillains() {
    const payload = await requestVillains()
    setVillains(payload)
  }

  useEffect(() => {
    let isCurrent = true

    requestVillains()
      .then((payload) => {
        if (isCurrent) setVillains(payload)
      })
      .catch((requestError) => {
        if (isCurrent) setError(requestError.message)
      })
      .finally(() => {
        if (isCurrent) setLoading(false)
      })

    return () => { isCurrent = false }
  }, [])

  async function addVillain(villainDetails) {
    setError('')
    try {
      await requestVillains(VILLAINS_API, {
        method: 'POST',
        body: JSON.stringify(villainDetails),
      }, accessToken)
      await refreshVillains()
      return true
    } catch (requestError) {
      setError(requestError.message)
      return false
    }
  }

  async function deleteVillain(id) {
    setError('')
    try {
      await requestVillains(`${VILLAINS_API}/${encodeURIComponent(id)}`, { method: 'DELETE' }, accessToken)
      await refreshVillains()
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  async function updateVillain(id, villainDetails) {
    setError('')
    try {
      await requestVillains(`${VILLAINS_API}/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        body: JSON.stringify(villainDetails),
      }, accessToken)
      await refreshVillains()
      return true
    } catch (requestError) {
      setError(requestError.message)
      return false
    }
  }

  async function handleAuth(event) {
    event.preventDefault()
    setError('')
    setAuthMessage('')
    try {
      const path = authMode === 'login' ? 'login' : 'register'
      const response = await requestVillains(`/api/v1/auth/${path}`, {
        method: 'POST',
        body: JSON.stringify({ email: authEmail, password: authPassword }),
      })
      if (authMode === 'login') {
        setAccessToken(response.accessToken)
        setAuthMessage(`Login sebagai ${response.user.email} berhasil.`)
      } else {
        setAuthMode('login')
        setAuthPassword('')
        setAuthMessage('Registrasi berhasil. Silakan login.')
      }
    } catch (requestError) {
      setError(requestError.message)
    }
  }

  function logout() {
    setAccessToken('')
    setEditingVillain(null)
    setAuthMessage('Kamu sudah logout.')
  }

  return (
    <div className="app-shell">
      <Header />
      <main className="main-content">
        <PageIntro />
        {error && <p className="api-error" role="alert">{error}</p>}
        <section className="panel auth-panel" aria-labelledby="auth-heading">
          <div className="section-heading">
            <div>
              <p className="section-kicker">AKSES ADMIN</p>
              <h2 id="auth-heading">{accessToken ? 'Admin terhubung' : authMode === 'login' ? 'Login untuk mengelola data' : 'Buat akun admin'}</h2>
            </div>
            {accessToken && <button className="cancel-edit-button auth-toggle" type="button" onClick={logout}>Logout</button>}
          </div>
          {accessToken ? <p className="form-note auth-message">{authMessage || 'Token JWT aktif. Aksi tambah, edit, dan hapus akan memakai Bearer token.'}</p> : (
            <form className="auth-form" onSubmit={handleAuth}>
              <div className="auth-field">
                <label className="field-label" htmlFor="auth-email">Email</label>
                <input id="auth-email" type="email" autoComplete="email" value={authEmail} onChange={(event) => setAuthEmail(event.target.value)} required maxLength={254} />
              </div>
              <div className="auth-field">
                <label className="field-label" htmlFor="auth-password">Password (minimal 8 karakter)</label>
                <input id="auth-password" type="password" autoComplete={authMode === 'login' ? 'current-password' : 'new-password'} value={authPassword} onChange={(event) => setAuthPassword(event.target.value)} required minLength={8} maxLength={72} />
              </div>
              <button className="add-button" type="submit">{authMode === 'login' ? 'Login' : 'Daftar akun'}</button>
              <button className="auth-mode-button" type="button" onClick={() => { setAuthMode(authMode === 'login' ? 'register' : 'login'); setAuthMessage('') }}>
                {authMode === 'login' ? 'Belum punya akun? Daftar' : 'Sudah punya akun? Login'}
              </button>
              {authMessage && <p className="form-note auth-message" role="status">{authMessage}</p>}
            </form>
          )}
        </section>
        <SummaryCard villains={villains} />

        <div className="workspace-grid">
          <section className="panel form-panel" aria-labelledby="form-heading">
            <div className="section-heading">
              <div>
                <p className="section-kicker">TAMBAHKAN CATATAN</p>
                <h2 id="form-heading">Villain baru</h2>
              </div>
              <span className="heading-icon" aria-hidden="true">+</span>
            </div>
            {accessToken ? <VillainForm
              onAdd={addVillain}
              onUpdate={updateVillain}
              editingVillain={editingVillain}
              onCancelEdit={() => setEditingVillain(null)}
            /> : <p className="form-note">Login admin terlebih dahulu untuk menambah, mengubah, atau menghapus data.</p>}
          </section>

          <section className="list-section" aria-labelledby="list-heading">
            <div className="section-heading list-heading">
              <div>
                <p className="section-kicker">DATABASE KARAKTER</p>
                <h2 id="list-heading">Daftar Villain</h2>
              </div>
              <span className="list-count">{villains.length} DATA</span>
            </div>
            <VillainList villains={villains} onDelete={deleteVillain} onEdit={setEditingVillain} loading={loading} canManage={Boolean(accessToken)} />
          </section>
        </div>
      </main>
      <footer className="site-footer">GrowSimulator <span>·</span> Growtopia practice hub</footer>
    </div>
  )
}
