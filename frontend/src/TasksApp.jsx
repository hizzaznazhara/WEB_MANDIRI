import { useCallback, useEffect, useState } from 'react'
import { apiRequest } from './lib/api.js'
import './tasks.css'

export default function TasksApp() {
  const [token, setToken] = useState('')
  const [mode, setMode] = useState('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [tasks, setTasks] = useState([])
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [prompt, setPrompt] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const refresh = useCallback(async (authToken) => setTasks(await apiRequest('/tasks', { token: authToken })), [])

  useEffect(() => {
    if (token) refresh(token).catch((err) => setError(err.message))
  }, [token, refresh])

  async function submitAuth(event) {
    event.preventDefault()
    setError('')
    setBusy(true)
    try {
      const response = await apiRequest(`/auth/${mode === 'login' ? 'login' : 'register'}`, {
        method: 'POST', body: JSON.stringify({ email, password }),
      })
      if (mode === 'login') setToken(response.accessToken)
      else { setMode('login'); setError('Akun terdaftar. Silakan login.') }
      setPassword('')
    } catch (err) { setError(err.message) } finally { setBusy(false) }
  }

  async function addTask(event) {
    event.preventDefault()
    setError('')
    try {
      await apiRequest('/tasks', { token, method: 'POST', body: JSON.stringify({ title, description }) })
      setTitle(''); setDescription(''); await refresh(token)
    } catch (err) { setError(err.message) }
  }

  async function toggleTask(task) {
    try {
      await apiRequest(`/tasks/${task.id}`, { token, method: 'PATCH', body: JSON.stringify({ completed: !task.completed }) })
      await refresh(token)
    } catch (err) { setError(err.message) }
  }

  async function deleteTask(id) {
    try { await apiRequest(`/tasks/${id}`, { token, method: 'DELETE' }); await refresh(token) }
    catch (err) { setError(err.message) }
  }

  async function makeDraft(event) {
    event.preventDefault()
    setError('')
    try {
      const draft = await apiRequest('/ai/task-draft', { token, method: 'POST', body: JSON.stringify({ description: prompt }) })
      setTitle(draft.title); setDescription(draft.description || ''); setPrompt('')
    } catch (err) { setError(err.message) }
  }

  return <main className="tasks-page">
    <header className="tasks-header"><a href="/">GrowSimulator</a><span>Task planner</span><a href="/villains.html">Direktori Villain →</a></header>
    <section className="tasks-card">
      <p className="task-eyebrow">PRAKTIKUM MODUL 15</p>
      <h1>Daftar tugas</h1>
      <p className="task-lead">Simpan rencana, tandai yang selesai, dan minta AI menyusun draf task dari satu kalimat.</p>
      {error && <p className="task-error" role="alert">{error}</p>}
      {!token ? <form className="task-auth" onSubmit={submitAuth}>
        <h2>{mode === 'login' ? 'Masuk ke akun' : 'Buat akun'}</h2>
        <label>Email<input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required maxLength={254}/></label>
        <label>Password<input type="password" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8}/></label>
        <button disabled={busy}>{busy ? 'Tunggu…' : mode === 'login' ? 'Login' : 'Daftar'}</button>
        <button className="text-button" type="button" onClick={() => setMode(mode === 'login' ? 'register' : 'login')}>{mode === 'login' ? 'Belum punya akun? Daftar' : 'Sudah punya akun? Login'}</button>
      </form> : <>
        <div className="task-actions"><button className="text-button" onClick={() => { setToken(''); setTasks([]) }}>Logout</button><span>{tasks.length} task</span></div>
        <form className="ai-draft" onSubmit={makeDraft}><label htmlFor="task-prompt">Buat draf dengan AI</label><div><input id="task-prompt" value={prompt} onChange={(e) => setPrompt(e.target.value)} placeholder="Contoh: siapkan laporan praktikum sebelum Jumat" minLength={3} maxLength={500} required/><button>Isi form</button></div></form>
        <form className="task-create" onSubmit={addTask}><label>Judul<input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={120} required/></label><label>Catatan (opsional)<textarea value={description} onChange={(e) => setDescription(e.target.value)} maxLength={500} rows={2}/></label><button>Tambah task</button></form>
        <ul className="task-list">{tasks.map((task) => <li key={task.id} className={task.completed ? 'is-done' : ''}><label><input type="checkbox" checked={task.completed} onChange={() => toggleTask(task)}/><span><strong>{task.title}</strong>{task.description && <small>{task.description}</small>}</span></label><button className="delete-task" onClick={() => deleteTask(task.id)} aria-label={`Hapus ${task.title}`}>Hapus</button></li>)}{!tasks.length && <li className="task-empty">Belum ada task. Tambahkan task pertamamu.</li>}</ul>
      </>}
    </section>
  </main>
}
