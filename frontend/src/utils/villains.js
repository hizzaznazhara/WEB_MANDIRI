export function filterVillains(villains, query = '', category = 'all') {
  const normalizedQuery = query.trim().toLocaleLowerCase('id')

  return villains.filter((villain) => {
    const matchesCategory = category === 'all' || villain.category === category
    if (!matchesCategory) return false
    if (!normalizedQuery) return true

    const searchableText = [villain.name, villain.category, villain.cards, villain.strategy]
      .filter(Boolean)
      .join(' ')
      .toLocaleLowerCase('id')

    return searchableText.includes(normalizedQuery)
  })
}

export function summarizeVillains(villains) {
  const categories = {}

  for (const villain of villains) {
    categories[villain.category] = (categories[villain.category] ?? 0) + 1
  }

  return { total: villains.length, categories }
}
