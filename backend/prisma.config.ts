import 'dotenv/config'
import { defineConfig } from 'prisma/config'

const migrationConnectionUrl = [
  process.env.DIRECT_URL,
  process.env.DATABASE_URL_UNPOOLED,
  process.env.DATABASE_URL,
].find((value) => value?.trim()) ?? ''

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
    seed: 'tsx prisma/seed.ts',
  },
  datasource: {
    // Use a direct connection for Prisma CLI operations when one is configured.
    // The running API continues to use DATABASE_URL through PrismaPg.
    url: migrationConnectionUrl,
  },
})
