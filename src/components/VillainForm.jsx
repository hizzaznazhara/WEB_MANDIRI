import { useEffect, useState } from 'react'

const emptyForm = {
  name: '',
  category: 'Villain',
  hp: '',
  cards: '',
  strategy: '',
}

export default function VillainForm({ onAdd, onUpdate, onGenerateDraft, editingVillain, onCancelEdit }) {
  const [form, setForm] = useState(emptyForm)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [description, setDescription] = useState('')
  const [isGenerating, setIsGenerating] = useState(false)
  const [aiMessage, setAiMessage] = useState('')

  useEffect(() => {
    if (!editingVillain) {
      setForm(emptyForm)
      return
    }
    setForm({
      name: editingVillain.name,
      category: editingVillain.category,
      hp: String(editingVillain.hp),
      cards: editingVillain.cards,
      strategy: editingVillain.strategy,
    })
    document.getElementById('villain-name')?.focus()
  }, [editingVillain])

  function handleChange(event) {
    const { name, value } = event.target
    setForm((currentForm) => ({ ...currentForm, [name]: value }))
  }

  async function handleGenerateDraft() {
    setIsGenerating(true)
    setAiMessage('')
    try {
      const draft = await onGenerateDraft(description)
      setForm({
        name: draft.name,
        category: draft.category,
        hp: String(draft.hp),
        cards: draft.cards,
        strategy: draft.strategy,
      })
      setAiMessage('Draf siap ditinjau. Periksa atau edit semua field, lalu tekan tombol Simpan jika sudah sesuai.')
    } catch (requestError) {
      setAiMessage(requestError.message || 'Draf AI gagal dibuat. Coba lagi sebentar.')
    } finally {
      setIsGenerating(false)
    }
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setIsSubmitting(true)
    const details = { ...form, hp: Number(form.hp) }
    const wasSaved = editingVillain
      ? await onUpdate(editingVillain.id, details)
      : await onAdd(details)
    if (wasSaved) {
      setForm(emptyForm)
      if (editingVillain) onCancelEdit()
    }
    setIsSubmitting(false)
  }

  return (
    <form className="villain-form" onSubmit={handleSubmit}>
      {!editingVillain && <>
        <label className="field-label" htmlFor="villain-ai-description">Deskripsikan villain untuk dibuatkan draf AI</label>
        <textarea
          id="villain-ai-description"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          rows="3"
          placeholder="Contoh: villain api dengan 8 HP, memakai kartu api dan menyerang cepat..."
          maxLength={600}
        />
        <button className="ai-draft-button" type="button" onClick={handleGenerateDraft} disabled={isGenerating || description.trim().length < 10}>
          {isGenerating ? 'Membuat draf...' : 'Buat draf dengan AI'}
        </button>
        {aiMessage && <p className="form-note ai-draft-message" role="status">{aiMessage}</p>}
      </>}

      <label className="field-label" htmlFor="villain-name">Nama karakter</label>
      <input
        id="villain-name"
        name="name"
        type="text"
        placeholder="Contoh: Ms. Terry"
        value={form.name}
        onChange={handleChange}
        maxLength={50}
        required
      />

      <div className="field-row">
        <div>
          <label className="field-label" htmlFor="villain-category">Kategori</label>
          <select id="villain-category" name="category" value={form.category} onChange={handleChange}>
            <option>Villain</option>
            <option>Mastermind</option>
            <option>Supervillain</option>
          </select>
        </div>
        <div>
          <label className="field-label" htmlFor="villain-hp">Health (HP)</label>
          <input
            id="villain-hp"
            name="hp"
            type="number"
            min="1"
            max="999"
            placeholder="8"
            value={form.hp}
            onChange={handleChange}
            required
          />
        </div>
      </div>

      <label className="field-label" htmlFor="villain-cards">Kartu andalan</label>
      <input
        id="villain-cards"
        name="cards"
        type="text"
        placeholder="Contoh: Frozen Mirror, Ice Shards"
        value={form.cards}
        onChange={handleChange}
        maxLength={100}
        required
      />

      <label className="field-label" htmlFor="villain-strategy">Strategi singkat</label>
      <textarea
        id="villain-strategy"
        name="strategy"
        rows="3"
        placeholder="Tulis urutan kartu atau tips untuk menghadapinya..."
        value={form.strategy}
        onChange={handleChange}
        maxLength={220}
        required
      />

      <button className="add-button" type="submit" disabled={isSubmitting}>
        <span aria-hidden="true">{editingVillain ? '✓' : '+'}</span>{' '}
        {isSubmitting ? 'Menyimpan...' : editingVillain ? 'Simpan perubahan' : 'Tambah ke direktori'}
      </button>
      {editingVillain && <button className="cancel-edit-button" type="button" onClick={onCancelEdit}>Batal mengedit</button>}
      <p className="form-note">Data disimpan ke backend GrowSimulator.</p>
    </form>
  )
}
