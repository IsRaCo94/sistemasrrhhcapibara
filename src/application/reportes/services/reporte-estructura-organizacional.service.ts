import { Injectable, PreconditionFailedException } from '@nestjs/common'
import { BaseService } from '../../../common/base/base-service'
import { CadenaService } from '../../../common/lib/cadena.service'
import { DateService } from '../../../common/lib/date.service'
import {
  TiposDocumento,
  asignacionFiltroReporteEstructuraOrganizcional,
} from '../../../common/constants'
import { HTMLPdfService } from '../../../common/lib/pdf.service'
import { UsuarioRepository } from '../../../core/usuario/repository/usuario.repository'
import { createReadStream } from 'fs'
import { CarboneService } from '../../../core/external-services/carbone/carbone.service'
import { CarboneInterface } from '../../../core/external-services/carbone/interfaces/carbone.interface'
import path from 'path'
import { bodyGenerarReporteEstructuraOrganizacionalDto } from '../dto/filtro-reportes.dto'
import { GestionRepository } from '../../../application/estructura-organizacional/repository/gestion.repository'
import { FiltroGestionDto } from '../../../application/estructura-organizacional/dto/filtro-gestion.dto'
import {
  RegistrosReporteEstructuraOrganizacional,
  ReporteEstructuraOrganizacionalConsolidado,
} from '../dto/estructura-organizacional-reporte.dto'
import { ArchivoService } from '../../../common/lib/archivo.service'
import { DocumentoService } from '../../../application/solicitud-salida/service/documento.service'
import { DocumentoRepository } from '../../../application/solicitud-salida/repository/documento.repository'
import { TextService } from '../../../common/lib/text.service'
import { EntityManager } from 'typeorm'
import { DocumentoEstado } from '../../../application/solicitud-salida/entities/documento.entity'
import { cleanText } from '../../../common/utils/file-upload.utils'
import { ParametroRepository } from '../../../application/parametro/parametro.repository'
import { PuestoService } from '../../../application/estructura-organizacional/service/puesto.service'
import { EntidadService } from '../../../application/estructura-organizacional/service/entidad.service'
import { UnidadOrganizacionalService } from '../../../application/estructura-organizacional/service/unidad-organizacional.service'

@Injectable()
export class ReporteEstructuraOrganizacionalService extends BaseService {
  constructor(
    private usuarioRepository: UsuarioRepository,
    private carboneServicio: CarboneService,
    private documentoService: DocumentoService,
    private archivoService: ArchivoService,
    private puestoService: PuestoService,
    private documentoRepository: DocumentoRepository,
    private gestionRepositorio: GestionRepository,
    private parametroRepository: ParametroRepository,
    private entidadService: EntidadService,
    private unidadOrganizacionalService: UnidadOrganizacionalService
  ) {
    super()
  }

  async listarReportesDeTodasLasGestiones(
    paginacionQueryDto: FiltroGestionDto
  ) {
    const gestiones =
      await this.gestionRepositorio.litarReportesDeTodasLasGestiones(
        paginacionQueryDto
      )
    const rutaBase = process.env.STORAGE_NFS_REPORTES_PATH
    if (!rutaBase) {
      throw new Error(
        'La variable de entorno STORAGE_NFS_REPORTES_PATH no está definida'
      )
    }
    const getionesConArchivosConExistente = await Promise.all(
      gestiones[0].map(async (gestion) => {
        const archivoExiste = await this.archivoService.existeArchivoFisico(
          rutaBase,
          gestion.nombre
        )
        return { ...gestion, archivoExiste }
      })
    )
    return [getionesConArchivosConExistente, gestiones[1]]
  }

  async obtenerDependencias(idsUnidadOrganizacional: string[]) {
    const totalDependencias: string[] = []
    for (const idUnidad of idsUnidadOrganizacional) {
      const dependencias =
        await this.unidadOrganizacionalService.obtenerDependencias(idUnidad)
      dependencias.map((dependencia) => {
        if (!idsUnidadOrganizacional.includes(dependencia.id)) {
          totalDependencias.push(dependencia.id)
        }
      })
    }
    const totalUnidades = idsUnidadOrganizacional.concat(totalDependencias)
    return totalUnidades
  }

  async generarReporteEstructuraOrganizacional(
    idUsuario: string,
    bodyFiltro: bodyGenerarReporteEstructuraOrganizacionalDto
  ) {
    const {
      tipoArchivo,
      tipoAsignacion,
      cargosIds,
      gestionId,
      unidadesOrganizacionalesIds,
    } = bodyFiltro
    const usuario = await this.usuarioRepository.buscarUsuarioRolPorId(
      idUsuario
    )

    if (!usuario) {
      throw new PreconditionFailedException('No se encontró al usuario.')
    }

    if (!tipoArchivo) {
      throw new PreconditionFailedException(
        'Debe especificar el tipo de archivo en el cual desea exportar el reporte. CSV, ODS o PDF.'
      )
    }
    if (
      tipoArchivo !== 'csv' &&
      tipoArchivo !== 'ods' &&
      tipoArchivo !== 'pdf'
    ) {
      throw new PreconditionFailedException('El tipo de extensión no es válido')
    }

    const gestion = await this.gestionRepositorio.obtenerPorId(gestionId)
    if (!gestion) {
      throw new PreconditionFailedException('La gestion no existe.')
    }

    if (!tipoAsignacion) {
      throw new PreconditionFailedException(
        'ES necesario un tipo de Asignacion.'
      )
    }

    let filtroTipoAsignacion = 'TODOS'
    if (tipoAsignacion !== '-1') {
      const parametroTipoAsignacion =
        await this.parametroRepository.buscarPorId(tipoAsignacion)
      if (!parametroTipoAsignacion) {
        throw new PreconditionFailedException(
          'No Existe el tipo de asignación.'
        )
      }
      filtroTipoAsignacion = parametroTipoAsignacion.codigo
    }

    const newBodyFiltro: bodyGenerarReporteEstructuraOrganizacionalDto = {
      gestionId: gestion.id,
      cargosIds: this.verSiIncliyeTodos(cargosIds, 'cargos'),
      tipoArchivo: tipoArchivo,
      tipoAsignacion: filtroTipoAsignacion,
      unidadesOrganizacionalesIds: this.verSiIncliyeTodos(
        unidadesOrganizacionalesIds,
        'unidades organizacionales'
      ),
    }

    newBodyFiltro.unidadesOrganizacionalesIds = await this.obtenerDependencias(
      newBodyFiltro.unidadesOrganizacionalesIds
    )
    const optenerPuestosEstructuraOrganizacional =
      await this.puestoService.ObtenerPuestosReporteEstructuraOrganizacional(
        newBodyFiltro
      )
    const datos: Array<RegistrosReporteEstructuraOrganizacional> =
      optenerPuestosEstructuraOrganizacional.map((puesto, index) => {
        return {
          no: index + 1,
          item:
            puesto.asignacionesPuestos && puesto.asignacionesPuestos.length > 0
              ? puesto.asignacionesPuestos[0].nroItem
              : 0,
          cargo: puesto.escalaSalarial.cargo,
          puesto: puesto.nombre,
          sueldo: puesto.escalaSalarial.haberMensual,
          nombreYApellido:
            puesto.asignacionesPuestos &&
            puesto.asignacionesPuestos.length > 0 &&
            puesto.asignacionesPuestos[0].usuario
              ? CadenaService.concatenarStrings(
                  [
                    puesto.asignacionesPuestos[0].usuario.persona.nombres,
                    puesto.asignacionesPuestos[0].usuario.persona
                      .primerApellido,
                    puesto.asignacionesPuestos[0].usuario.persona
                      .segundoApellido,
                  ],
                  true
                )
              : '-',
          ci:
            puesto.asignacionesPuestos &&
            puesto.asignacionesPuestos.length > 0 &&
            puesto.asignacionesPuestos[0].usuario
              ? puesto.asignacionesPuestos[0].usuario.persona.nroDocumento
              : '-',
          unidadOrganizacional: puesto.unidadOrganizacional.nombre,
          area: puesto.unidadOrganizacional.nombre,
          estado:
            puesto.asignacionesPuestos && puesto.asignacionesPuestos.length > 0
              ? asignacionFiltroReporteEstructuraOrganizcional.ASIGNADO
              : asignacionFiltroReporteEstructuraOrganizcional.ACEFALO,
        }
      })
    const entidad = await this.entidadService.obtenerLogoBase64()
    const logoBase64 = entidad.logoBase64 ?? ''
    const datosReporteEstructuraOrganizacional: ReporteEstructuraOrganizacionalConsolidado =
      {
        logo: logoBase64,
        tituloReporte: 'REPORTE DE ORGANIGRAMA, ESTRUCTURA ORGANIZACIONAL',
        gestion: gestion.periodo,
        version: `Version: ${gestion.version}`,
        tituloSistema: 'Sistema de Recursos Humanos "CAPIBARA"',
        usuarioGenerador: CadenaService.concatenarStrings(
          [
            usuario.persona?.nombres,
            usuario.persona?.primerApellido,
            usuario.persona?.segundoApellido,
          ],
          true
        ),
        fechaGeneracion: DateService.obtenerFechaFormatoDDMMYYYY(),
        registros: datos,
      }

    const rutaPlantilla = path.join(
      __dirname,
      tipoArchivo === 'pdf'
        ? '../../../assets/docx-templates/refrigerios-estructura-organizacional-plantilla.docx'
        : '../../../assets/ods-templates/reporte-estructura-organizacional-plantilla.ods'
    )

    const contenidoReporte: CarboneInterface<ReporteEstructuraOrganizacionalConsolidado> =
      {
        datosARenderizar: datosReporteEstructuraOrganizacional,
        plantilla: createReadStream(rutaPlantilla),
      }
    return await this.carboneServicio.generarReporte(
      contenidoReporte,
      tipoArchivo
    )
  }

  verSiIncliyeTodos(datos: string[], nombreFiltro: string) {
    if (datos.length > 1 && datos.includes('-1')) {
      throw new PreconditionFailedException(
        `No Se puede Seleccionar la opcion todos y ${nombreFiltro} especificos`
      )
    }
    if (datos.length === 0) {
      throw new PreconditionFailedException(
        `Es necesario que Seleccione una opcion en ${nombreFiltro}.`
      )
    }
    if (datos.length === 1 && datos.includes('-1')) {
      return []
    }

    return datos
  }

  async crearReporteConsolidadoEstructuraOrganizacional(
    usuarioAuditoria: string,
    body: bodyGenerarReporteEstructuraOrganizacionalDto
  ) {
    try {
      const { gestionId } = body
      const gestion = await this.gestionRepositorio.obtenerPorId(gestionId)
      if (!gestion) {
        throw new PreconditionFailedException('La gestión no existe.')
      }
      const reportesPorGestion = await this.documentoService.buscarPorIdGestion(
        gestionId
      )
      if (reportesPorGestion.length > 3) {
        throw new PreconditionFailedException(
          'Solo se Puede guardar un maximo de tres reportes por gestión y versión.'
        )
      }

      const reporte = await this.generarReporteEstructuraOrganizacional(
        usuarioAuditoria,
        body
      )

      const reporteBase64SinPrefijo = reporte.includes(
        'data:application/pdf;base64,'
      )
        ? reporte.split('data:application/pdf;base64,')[1]
        : reporte

      const nombre = `${TextService.generateUuid()}.pdf`
      const adjunto = {
        nombre: `reporte-estructura-organizacional-${gestion.periodo}-v${gestion.version}`,
        buffer: HTMLPdfService.convertirBase64Buffer(reporteBase64SinPrefijo),
        originalname: `reporte-estructura-organizacional-${nombre}`,
      }
      const op = async (transaction: EntityManager) => {
        const adjuntoCreado = await this.documentoService.crear(
          {
            estado: DocumentoEstado.CREADO,
            nombrePublico: cleanText(adjunto.originalname),
            nombre: nombre,
            tipo: TiposDocumento.REPORTE,
            idGestion: gestion.id,
          },
          usuarioAuditoria,
          transaction
        )

        if (!process.env.STORAGE_NFS_REPORTES_PATH) {
          throw new PreconditionFailedException(
            'Variable de entorno para archivos no configurada'
          )
        }
        this.archivoService.escribirArchivo(
          process.env.STORAGE_NFS_REPORTES_PATH,
          adjuntoCreado.nombre,
          adjunto.buffer
        )
      }
      return await this.documentoRepository.runTransaction(op)
    } catch (error) {
      if (error instanceof PreconditionFailedException) {
        throw error
      }
      throw new Error(error)
    }
  }
}
