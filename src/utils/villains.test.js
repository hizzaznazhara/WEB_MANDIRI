import { describe, expect, it } from 'vitest'
import { filterVillains, summarizeVillains } from './villains.js'

const villains = [
  { id: 'firebug', name: 'The Firebug', category: 'Villain', cards: 'Ice Shards', strategy: 'Use frozen attacks' },
  { id: 'snow', name: 'Jimmy Snow', category: 'Villain', cards: 'Thunderstorm', strategy: 'Alternate attacks' },
  { id: 'dragon', name: 'Dragon Hand', category: 'Mastermind', cards: 'Crush', strategy: 'Use Crush first' },
]

describe('filterVillains', () => {
  it('returns every villain when search and category filters are empty', () => {
    expect(filterVillains(villains)).toEqual(villains)
  })

  it('matches names without case sensitivity and ignores surrounding spaces', () => {
    expect(filterVillains(villains, '  FIREBUG ')).toEqual([villains[0]])
  })

  it('matches card and strategy text while applying a category filter', () => {
    expect(filterVillains(villains, 'crush', 'Mastermind')).toEqual([villains[2]])
    expect(filterVillains(villains, 'crush', 'Villain')).toEqual([])
  })

  it('returns an empty list when there is no match', () => {
    expect(filterVillains(villains, 'not in this directory')).toEqual([])
  })
})

describe('summarizeVillains', () => {
  it('returns zero totals for an empty directory', () => {
    expect(summarizeVillains([])).toEqual({ total: 0, categories: {} })
  })

  it('counts total villains and each category', () => {
    expect(summarizeVillains(villains)).toEqual({
      total: 3,
      categories: { Villain: 2, Mastermind: 1 },
    })
  })

  it('does not change the source list or its records', () => {
    const source = villains.map((villain) => ({ ...villain }))
    summarizeVillains(source)
    expect(source).toEqual(villains)
  })
})
