import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common'
import { Prisma, type Villain as PrismaVillain } from '../generated/prisma/client.js'
import { PrismaService } from '../prisma/prisma.service'
import { CreateVillainDto } from './dto/create-villain.dto'
import { UpdateVillainDto } from './dto/update-villain.dto'
import { Villain, VillainCategory } from './entities/villain.entity'

@Injectable()
export class VillainsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateVillainDto): Promise<Villain> {
    const name = dto.name.trim()
    if (!name) throw new BadRequestException('Nama villain tidak boleh kosong.')

    const existing = await this.prisma.villain.findFirst({
      where: { name: { equals: name, mode: 'insensitive' } },
    })
    if (existing) throw this.duplicateName(name)

    try {
      const villain = await this.prisma.villain.create({ data: { ...dto, name } })
      return this.toEntity(villain)
    } catch (error) {
      if (this.isUniqueConstraintError(error)) throw this.duplicateName(name)
      throw error
    }
  }

  async findAll(): Promise<Villain[]> {
    const villains = await this.prisma.villain.findMany({ orderBy: { id: 'asc' } })
    return villains.map((villain) => this.toEntity(villain))
  }

  async findOne(id: number): Promise<Villain> {
    const villain = await this.prisma.villain.findUnique({ where: { id } })
    if (!villain) throw new NotFoundException(`Villain dengan ID ${id} tidak ditemukan.`)
    return this.toEntity(villain)
  }

  async update(id: number, dto: UpdateVillainDto): Promise<Villain> {
    const name = dto.name?.trim()
    if (dto.name !== undefined && !name) {
      throw new BadRequestException('Nama villain tidak boleh kosong.')
    }

    if (name) {
      const existing = await this.prisma.villain.findFirst({
        where: {
          id: { not: id },
          name: { equals: name, mode: 'insensitive' },
        },
      })
      if (existing) throw this.duplicateName(name)
    }

    try {
      const villain = await this.prisma.villain.update({
        where: { id },
        data: { ...dto, ...(dto.name !== undefined ? { name } : {}) },
      })
      return this.toEntity(villain)
    } catch (error) {
      if (this.isUniqueConstraintError(error)) throw this.duplicateName(name ?? dto.name ?? '')
      if (this.isMissingRecordError(error)) {
        throw new NotFoundException(`Villain dengan ID ${id} tidak ditemukan.`)
      }
      throw error
    }
  }

  async remove(id: number): Promise<Villain> {
    try {
      const villain = await this.prisma.villain.delete({ where: { id } })
      return this.toEntity(villain)
    } catch (error) {
      if (this.isMissingRecordError(error)) {
        throw new NotFoundException(`Villain dengan ID ${id} tidak ditemukan.`)
      }
      throw error
    }
  }

  private toEntity(villain: PrismaVillain): Villain {
    return {
      ...villain,
      category: villain.category as VillainCategory,
      createdAt: villain.createdAt.toISOString(),
    }
  }

  private duplicateName(name: string): ConflictException {
    return new ConflictException(`Villain bernama "${name}" sudah ada.`)
  }

  private isUniqueConstraintError(error: unknown): boolean {
    return error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002'
  }

  private isMissingRecordError(error: unknown): boolean {
    return error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025'
  }
}
