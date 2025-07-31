import { Inject, Injectable } from '@nestjs/common'
import { Cron } from '@nestjs/schedule'
import { DatosLaboralesRepository } from '../../ficha-personal/repositories/datos-laborales.repository'
import { CasService } from '../../ficha-personal/services/cas.service'
import { PermisoRepository } from '../../solicitud-salida/repository/permiso.repository'
import { SaldoRepository } from '../../solicitud-salida/repository/saldo.repository'
import { BaseService } from '../../../common/base/base-service'
import { CALCULAR_VACACIONES, USUARIO_SISTEMA } from '../../../common/constants'
import { DateService } from '../../../common/lib/date.service'
import { CalculoSistema } from '../../solicitud-salida/dto/registroGasto.dto'
import { Saldos } from '../../solicitud-salida/entities/saldo.entity'

@Injectable()
export class VacacionesService extends BaseService {
  constructor(
    private casService: CasService,
    @Inject(SaldoRepository)
    private saldoRepository: SaldoRepository,
    private permisoRepository: PermisoRepository,
    private datosLaboralesRepository: DatosLaboralesRepository
  ) {
    super()
  }

  @Cron(CALCULAR_VACACIONES, {
    name: 'calcularVacaciones',
    timeZone: 'America/La_Paz',
  })
  async calcularAutomaticmente() {
    this.logger.info(
      `🚀 [CRON][${DateService.obtenerFechaHoraYYYYMMDDHHmm()}] Iniciando cálculo automático de vacaciones...`
    )
    const mes = DateService.obtenerMesActual()
    const dia = DateService.obtenerDiaActual()

    const usuariosFechaCumplimiento =
      await this.datosLaboralesRepository.obtenerUsuariosConFechaCumplimiento(
        mes,
        dia
      )

    const idUsuarioCumplimiento = usuariosFechaCumplimiento.map(
      (item) => item.fichaPersonal.id
    )

    const resultados: string[] = []
    for (const idFichaPersonal of idUsuarioCumplimiento) {
      const resultado = await this.registrarNuevoSaldoVacaciones(
        idFichaPersonal
      )
      resultados.push(resultado)
    }

    this.logger.info(
      `🚀 [CRON][${DateService.obtenerFechaHoraYYYYMMDDHHmm()}] ${resultados}`
    )

    return
  }

  async registrarNuevoSaldoVacaciones(idFichaPersonal: string) {
    const resultado = await this.casService.obtenerCasParaCalculoVacaciones(
      idFichaPersonal
    )

    const permiso = await this.permisoRepository.buscarPorSigla('V')
    if (!permiso) return 'No se encontró el tipo de permiso.'

    const totalDias: number = 15 + resultado
    const gestionAnterior = DateService.obtenerAnteriorGestion()
    const saldos =
      await this.saldoRepository.obtenerSaldosDeUnUsuarioPorUnTipoDePermisoDeNGestiones(
        idFichaPersonal,
        permiso.id,
        [gestionAnterior]
      )

    if (saldos.length > 0)
      return `\nEl usuario (id: ${idFichaPersonal}) ya tiene saldo de vacaciones para la gestión ${gestionAnterior}`

    const calculo = new CalculoSistema()
    calculo.fechaCalculo = DateService.obtenerFechaActualYYYYMMDD()
    calculo.diasGestion = 15
    calculo.diasCas = resultado
    calculo.totalDias = 15 + resultado
    calculo.observacion = 'Cálculo automático'
    calculo.automatico = true
    calculo.diasGasto = 0

    const saldoNuevo = new Saldos()
    saldoNuevo.totalDias = totalDias
    saldoNuevo.totalHoras = 0
    saldoNuevo.totalMinutos = 0
    saldoNuevo.diasSaldo = totalDias
    saldoNuevo.horasSaldo = 0
    saldoNuevo.minutosSaldo = 0
    saldoNuevo.gestion = gestionAnterior
    saldoNuevo.idUsuario = idFichaPersonal
    saldoNuevo.idPermiso = permiso.id
    saldoNuevo.arrayCalculoSistema = [calculo]
    saldoNuevo.cas = resultado

    await this.saldoRepository.crear(saldoNuevo, USUARIO_SISTEMA)

    await this.actualizarSaldosVencidos(idFichaPersonal, permiso.id)

    return `\nEl usuario (id: ${idFichaPersonal}) tiene nuevo saldo ${saldoNuevo.totalDias}d ${saldoNuevo.totalHoras}h ${saldoNuevo.totalMinutos}m de vacaciones`
  }

  async actualizarSaldosVencidos(idFichaPersonal: string, idPermiso: string) {
    const gestionNoValida = DateService.calcularGestionInvalido(3)
    const gestionVencida =
      await this.saldoRepository.obtenerSaldosDeUnUsuarioPorUnTipoDePermisoDeNGestiones(
        idFichaPersonal,
        idPermiso,
        [gestionNoValida]
      )

    if (gestionVencida.length > 0) {
      const salgoGestionVencida = await this.saldoRepository.obtenerPorId(
        gestionVencida[0].id
      )

      if (salgoGestionVencida && salgoGestionVencida.diasSaldo > 0) {
        const calculo = new CalculoSistema()
        calculo.fechaCalculo = DateService.obtenerFechaActualYYYYMMDD()
        calculo.diasGestion = (salgoGestionVencida?.diasSaldo || 0) * -1
        calculo.diasCas = 0
        calculo.totalDias = (salgoGestionVencida?.diasSaldo || 0) * -1
        calculo.observacion =
          'Reducción por cumplimiento de tercer año sin solicitar vacación'
        calculo.automatico = false
        calculo.diasGasto = 0

        Object.assign(salgoGestionVencida, {
          totalDias: 0,
          diasSaldo: 0,
          horasSaldo: 0,
          totalHoras: 0,
          minutosSaldo: 0,
          totalMinutos: 0,
        })

        salgoGestionVencida.arrayCalculoSistema = [
          ...(salgoGestionVencida.arrayCalculoSistema || []),
          calculo,
        ]

        await this.saldoRepository.actualizarSaldo(
          salgoGestionVencida.id,
          salgoGestionVencida
        )
      }
    }

    return
  }
}
