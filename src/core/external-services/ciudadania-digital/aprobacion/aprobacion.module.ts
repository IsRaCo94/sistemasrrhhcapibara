import { HttpModule } from '@nestjs/axios'
import { Module } from '@nestjs/common'
import { ConfigModule, ConfigService } from '@nestjs/config'
import { CiudadaniaDigitalService } from './aprobacion.service'

@Module({
  imports: [
    HttpModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        baseURL: configService.get('IOP_APROBACIONES_URL'),
        headers: {
          Authorization: `Bearer ${configService.get(
            'IOP_APROBACIONES_TOKEN'
          )}`,
          'Content-Type': 'application/json',
        },
      }),
    }),
  ],
  providers: [CiudadaniaDigitalService, ConfigService],
  exports: [CiudadaniaDigitalService],
})
export class AprobacionModule {}
