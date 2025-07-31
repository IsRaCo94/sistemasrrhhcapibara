import { Module } from '@nestjs/common'
import { ReporteadorService } from './reporteador.service'
import { ConfigModule, ConfigService } from '@nestjs/config'
import { HttpModule } from '@nestjs/axios'

@Module({
  imports: [
    HttpModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        baseURL: configService.get('URL_REPORTEADOR'),
      }),
    }),
  ],
  providers: [ReporteadorService],
  exports: [ReporteadorService],
})
export class ReporteadorModule {}
