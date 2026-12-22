import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common'
import { PrismaService } from '../prisma/prisma.service'
import { CreateTaskDto } from './dto/create-task.dto'
import { UpdateTaskDto } from './dto/update-task.dto'

@Injectable()
export class TasksService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(userId: number) {
    return this.prisma.task.findMany({ where: { userId }, orderBy: { createdAt: 'desc' } })
  }

  create(userId: number, dto: CreateTaskDto) {
    return this.prisma.task.create({
      data: { userId, title: dto.title.trim(), description: dto.description?.trim() || null, completed: dto.completed ?? false },
    })
  }

  async update(userId: number, id: number, dto: UpdateTaskDto) {
    const task = await this.ownedTask(userId, id)
    return this.prisma.task.update({
      where: { id: task.id },
      data: {
        ...(dto.title !== undefined ? { title: dto.title.trim() } : {}),
        ...(dto.description !== undefined ? { description: dto.description?.trim() || null } : {}),
        ...(dto.completed !== undefined ? { completed: dto.completed } : {}),
      },
    })
  }

  async remove(userId: number, id: number) {
    const task = await this.ownedTask(userId, id)
    return this.prisma.task.delete({ where: { id: task.id } })
  }

  private async ownedTask(userId: number, id: number) {
    const task = await this.prisma.task.findUnique({ where: { id } })
    if (!task) throw new NotFoundException('Task tidak ditemukan.')
    if (task.userId !== userId) throw new ForbiddenException('Task ini milik akun lain.')
    return task
  }
}
