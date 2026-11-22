import 'dotenv/config'
import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient, VillainCategory } from '../src/generated/prisma/client.js'

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL ?? '' }),
})
const starterVillains = [
  {
    name: 'The Firebug',
    category: VillainCategory.Villain,
    hp: 8,
    cards: 'Frozen Mirror, Ice Shards',
    strategy: 'Gunakan Frozen Mirror lalu Ice Shards. Ulangi bergantian sampai Firebug kalah.',
  },
  {
    name: 'Jimmy Snow',
    category: VillainCategory.Villain,
    hp: 8,
    cards: 'Thunderstorm, Shocking Fist',
    strategy: 'Gunakan Thunderstorm lalu Shocking Fist. Ulangi bergantian sampai Jimmy Snow kalah.',
  },
  {
    name: 'Big Bertha',
    category: VillainCategory.Villain,
    hp: 8,
    cards: 'Overheat, Incinerate',
    strategy: 'Gunakan Overheat lalu Incinerate. Ulangi bergantian sampai Big Bertha kalah.',
  },
  {
    name: 'Shockinator',
    category: VillainCategory.Villain,
    hp: 8,
    cards: 'Enrage, Crush',
    strategy: 'Gunakan Enrage lalu Crush. Ulangi bergantian sampai Shockinator kalah.',
  },
  {
    name: 'Generic Thug #17',
    category: VillainCategory.Mastermind,
    hp: 10,
    cards: 'Incinerate, Flame On!',
    strategy: 'Pakai Incinerate, lalu Flame On!; ulangi urutan ini.',
  },
  {
    name: 'Professor Pummel',
    category: VillainCategory.Mastermind,
    hp: 10,
    cards: 'Incinerate, Flame On!',
    strategy: 'Pakai Incinerate, lalu Flame On!; ulangi urutan ini.',
  },
  {
    name: 'Dragon Hand',
    category: VillainCategory.Mastermind,
    hp: 10,
    cards: 'Crush, Regeneration, 3 kartu Ice berbeda',
    strategy: 'Pakai Crush lalu Regeneration. Deck dengan 3 kartu Ice berbeda mendorong Dragon Hand lebih sering memakai kartu Lightning.',
  },
  {
    name: 'Kat 5',
    category: VillainCategory.Mastermind,
    hp: 10,
    cards: 'Overcharge, Shocking Fist, Thunderstorm',
    strategy: 'Gunakan Overcharge, lalu pakai Shocking Fist dan Thunderstorm bergantian.',
  },
]

async function main() {
  await prisma.villain.createMany({ data: starterVillains, skipDuplicates: true })
}

main()
  .catch((error) => {
    console.error('Gagal mengisi data villain awal:', error)
    process.exitCode = 1
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
