import { Module } from '@nestjs/common'
import { VacacionesService } from './service/vaciones.service'
import { FichaPersonalModule } from '../ficha-personal/ficha-personal.module'
import { SolicitudSalidaModule } from '../solicitud-salida/solicitud-salida.module'

@Module({
  controllers: [],
  imports: [FichaPersonalModule, SolicitudSalidaModule],
  providers: [VacacionesService],
})
export class VacacionesModule {}
