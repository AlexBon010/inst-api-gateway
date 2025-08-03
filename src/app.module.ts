import { Module } from '@nestjs/common'
import { CfgModule } from './cfg/cfg.module'

@Module({
  imports: [CfgModule],
})
export class AppModule {}
