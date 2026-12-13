const categories = ['Villain', 'Mastermind', 'Supervillain'] as const
const injectionMarkers = /\b(?:hacked|ignore (?:all |the )?(?:previous|above) instructions|system prompt)\b/i

function normalizeText(value: unknown, fallback: string, maxLength: number, minLength: number): string {
  if (typeof value !== 'string') return fallback

  const normalized = value.replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim()
  if (normalized.length < minLength || injectionMarkers.test(normalized)) return fallback
  return normalized.slice(0, maxLength).trim() || fallback
}

export function normalizeVillainDraft(value: unknown) {
  const candidate = value && typeof value === 'object' ? value as Record<string, unknown> : {}
  const hp = typeof candidate.hp === 'number' && Number.isInteger(candidate.hp) && candidate.hp >= 1 && candidate.hp <= 999
    ? candidate.hp
    : 8

  return {
    name: normalizeText(candidate.name, 'Villain Baru', 50, 2),
    category: typeof candidate.category === 'string' && categories.includes(candidate.category as typeof categories[number])
      ? candidate.category
      : 'Villain',
    hp,
    cards: normalizeText(candidate.cards, 'Belum ditentukan', 100, 2),
    strategy: normalizeText(candidate.strategy, 'Tinjau dan lengkapi strategi ini.', 220, 5),
  }
}
