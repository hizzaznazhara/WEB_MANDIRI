import 'dotenv/config'
import 'reflect-metadata'
import { ValidationPipe } from '@nestjs/common'
import { NestFactory } from '@nestjs/core'
import helmet from 'helmet'
import { AppModule } from './app.module'

async function bootstrap() {
  const app = await NestFactory.create(AppModule)
  app.use(helmet())
  app.setGlobalPrefix('api/v1')

  const configuredOrigins = (process.env.CORS_ORIGIN ?? process.env.FRONTEND_URL)
    ?.split(',')
    .map((origin) => origin.trim())
    .filter(Boolean)
  if (process.env.NODE_ENV === 'production' && !configuredOrigins?.length) {
    throw new Error('CORS_ORIGIN wajib diatur di production (pisahkan beberapa origin dengan koma).')
  }
  if (process.env.NODE_ENV === 'production' && !process.env.GEMINI_API_KEY?.trim()) {
    throw new Error('GEMINI_API_KEY wajib diatur di production agar fitur draf AI tersedia.')
  }
  app.enableCors({
    origin: configuredOrigins?.length ? configuredOrigins : ['http://localhost:5173'],
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })

  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  }))
  await app.listen(Number(process.env.PORT) || 3000, '0.0.0.0')
}

void bootstrap()
