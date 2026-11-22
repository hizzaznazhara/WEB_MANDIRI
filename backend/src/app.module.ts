import { Module } from '@nestjs/common'
import { PrismaModule } from './prisma/prisma.module'
import { VillainsModule } from './villains/villains.module'

@Module({
  imports: [PrismaModule, VillainsModule],
})
export class AppModule {}
