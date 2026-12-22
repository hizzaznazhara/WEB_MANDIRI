import { Body, Controller, Post, UseGuards } from '@nestjs/common'
import { Throttle } from '@nestjs/throttler'
import { JwtAuthGuard } from '../auth/jwt-auth.guard'
import { AiService } from './ai.service'
import { VillainDraftDto } from './dto/villain-draft.dto'
import { TaskDraftDto } from './dto/task-draft.dto'

@Controller('ai')
@UseGuards(JwtAuthGuard)
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Post('villain-draft')
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  createVillainDraft(@Body() dto: VillainDraftDto) {
    return this.aiService.createVillainDraft(dto)
  }

  @Post('task-draft')
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  createTaskDraft(@Body() dto: TaskDraftDto) {
    return this.aiService.createTaskDraft(dto)
  }
}
