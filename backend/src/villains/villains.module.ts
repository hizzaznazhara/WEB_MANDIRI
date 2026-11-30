import { Module } from '@nestjs/common'
import { AuthModule } from '../auth/auth.module'
import { JwtAuthGuard } from '../auth/jwt-auth.guard'
import { VillainsController } from './villains.controller'
import { VillainsService } from './villains.service'

@Module({
  imports: [AuthModule],
  controllers: [VillainsController],
  providers: [VillainsService, JwtAuthGuard],
})
export class VillainsModule {}
