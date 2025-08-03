import { plainToInstance } from 'class-transformer'
import {
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsString,
  validateSync,
} from 'class-validator'

enum AppMode {
  DEVELOPMENT = 'development',
  PRODUCTION = 'production',
}

class EnvironmentVariables {
  @IsNotEmpty()
  @IsNumber()
  APP_PORT: number

  @IsNotEmpty()
  @IsString()
  CLIENT_URL: string

  @IsNotEmpty()
  @IsEnum(AppMode)
  APP_MODE: string

  @IsNotEmpty()
  @IsNumber()
  AUTH_APP_PORT: number

  @IsNotEmpty()
  @IsString()
  AUTH_APP_HOST: string
}

export function validate(config: Record<string, unknown>) {
  const validatedConfig = plainToInstance(EnvironmentVariables, config, {
    enableImplicitConversion: true,
  })
  const errors = validateSync(validatedConfig, {
    skipMissingProperties: false,
  })

  if (errors.length > 0) {
    throw new Error(errors.toString())
  }

  return validatedConfig
}
