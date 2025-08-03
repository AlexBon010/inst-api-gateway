import { NestFactory, Reflector } from '@nestjs/core'
import { ConfigService } from '@nestjs/config'
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger'
import cookieParser from 'cookie-parser'
import { json } from 'express'
import {
  ClassSerializerInterceptor,
  Logger,
  ValidationPipe,
} from '@nestjs/common'

import { AppModule } from './app.module'
import { HttpExceptionFilter } from '@utils'

async function bootstrap() {
  const app = await NestFactory.create(AppModule)

  const configService = app.get(ConfigService)

  const port = configService.get<number>('APP_PORT')!
  const clientUrl = configService.get<string>('CLIENT_URL')!
  const isDev = configService.get<string>('APP_MODE') === 'development'

  app.setGlobalPrefix('api')

  app.use(json())
  app.use(cookieParser())
  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      transformOptions: {
        excludeExtraneousValues: true,
      },
    }),
  )
  app.useGlobalInterceptors(
    new ClassSerializerInterceptor(app.get(Reflector), {
      excludeExtraneousValues: true,
    }),
  )

  app.enableCors({
    origin: [clientUrl],
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    credentials: true,
  })

  const logger = new Logger()
  app.useGlobalFilters(new HttpExceptionFilter(logger))

  if (isDev) {
    const config = new DocumentBuilder()
      .setTitle('Gateway app api')
      .setDescription('API description')
      .setVersion('1.0')
      .build()

    const documentFactory = () => SwaggerModule.createDocument(app, config)
    SwaggerModule.setup('api', app, documentFactory)
  }

  await app.listen(port, () => {
    console.log(`Server is running on port ${port}`)
  })
}
bootstrap()
