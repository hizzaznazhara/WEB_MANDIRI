import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import { PrismaService } from '../prisma/prisma.service'
import { LoginDto } from './dto/login.dto'
import { RegisterDto } from './dto/register.dto'
import * as bcrypt from 'bcryptjs'

@Injectable()
export class AuthService {
  constructor(private readonly prisma: PrismaService, private readonly jwtService: JwtService) {}

  async register(dto: RegisterDto) {
    const email = dto.email.trim().toLowerCase()
    const existing = await this.prisma.user.findUnique({ where: { email } })
    if (existing) throw new ConflictException('Email sudah terdaftar.')

    const passwordHash = await bcrypt.hash(dto.password, 12)
    const user = await this.prisma.user.create({ data: { email, passwordHash } })
    return { id: user.id, email: user.email, message: 'Registrasi berhasil. Silakan login.' }
  }

  async login(dto: LoginDto) {
    const email = dto.email.trim().toLowerCase()
    const user = await this.prisma.user.findUnique({ where: { email } })
    if (!user || !(await bcrypt.compare(dto.password, user.passwordHash))) {
      throw new UnauthorizedException('Email atau password salah.')
    }

    const accessToken = await this.jwtService.signAsync({ sub: user.id, email: user.email })
    return { accessToken, tokenType: 'Bearer', expiresIn: '1h', user: { id: user.id, email: user.email } }
  }
}
