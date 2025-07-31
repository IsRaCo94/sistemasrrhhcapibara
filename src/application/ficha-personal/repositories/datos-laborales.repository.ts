import { Injectable } from '@nestjs/common'
import { DataSource, EntityManager } from 'typeorm'
import {
  DatoLaboral,
  DatosLaboralesEstado,
} from '../entities/dato-laboral.entity'
import {
  CrearEditarDatoLaboralDto,
  filtroDatoLaboralDto,
} from '../dto/dato-laboral.dto'
import {
  Order,
  Status,
  TiposAsignacionPuesto,
  TiposMovimientosConsultor,
  TiposMovimientosItem,
} from '../../../common/constants'
import { DateService } from '../../../common/lib/date.service'

@Injectable()
export class DatosLaboralesRepository {
  constructor(private dataSource: DataSource) {}

  async runTransaction<T>(op: (entityManager: EntityManager) => Promise<T>) {
    return this.dataSource.manager.transaction<T>(op)
  }

  async crear(
    datoLaboralDto: CrearEditarDatoLaboralDto,
    usuarioAuditoria: string,
    transaction?: EntityManager
  ) {
    const esPuestoAnterior = datoLaboralDto.esPuestoAnterior === 'true'
    delete datoLaboralDto.esPuestoAnterior

    const datoLaboral = new DatoLaboral({
      ...datoLaboralDto,
      esPuestoAnterior: esPuestoAnterior,
      estado: datoLaboralDto.estado
        ? datoLaboralDto.estado
        : DatosLaboralesEstado.ACTIVE,
      usuarioCreacion: usuarioAuditoria,
      fechaModificacion: null,
    })

    return await (
      transaction?.getRepository(DatoLaboral) ??
      this.dataSource.getRepository(DatoLaboral)
    ).save(datoLaboral)
  }

  async obtenerUltimaIncorporacionItemPorFichaPersonal(
    idFichaPersonal: string
  ) {
    return await this.dataSource
      .getRepository(DatoLaboral)
      .createQueryBuilder('datoLaboral')
      .select(['datoLaboral.id', 'datoLaboral.fechaIngreso'])
      .where({ idFichaPersonal: idFichaPersonal })
      .andWhere({ tipoMovimiento: TiposMovimientosItem.INCORPORACION })
      .orderBy('datoLaboral.fechaIngreso', Order.DESC)
      .getOne()
  }

  async obtenerUltimoRegistroContratoConsultorPorFichaPersonal(
    idFichaPersonal: string
  ) {
    return await this.dataSource
      .getRepository(DatoLaboral)
      .createQueryBuilder('datoLaboral')
      .select(['datoLaboral.id', 'datoLaboral.fechaIngreso'])
      .where({ idFichaPersonal: idFichaPersonal })
      .andWhere({ tipoMovimiento: TiposMovimientosConsultor.REGISTRO_CONTRATO })
      .orderBy('datoLaboral.fechaIngreso', Order.DESC)
      .getOne()
  }

  async listarPorFichaPersonal(
    idFichaPersonal: string,
    paginacionQueryDto: filtroDatoLaboralDto
  ) {
    const { limite, saltar, Estado } = paginacionQueryDto
    const query = this.dataSource
      .getRepository(DatoLaboral)
      .createQueryBuilder('datosLaborales')
      .leftJoinAndSelect('datosLaborales.documentos', 'documento')
      .leftJoin('datosLaborales.fichaPersonal', 'fichaPersonal')
      .leftJoin('fichaPersonal.persona', 'persona')
      .leftJoin('persona.usuarios', 'usuarios')
      .leftJoin(
        'usuarios.asignacionPuesto',
        'asignacionPuesto',
        'asignacionPuesto.estado = :estadoAP',
        { estadoAP: Status.ACTIVE }
      )
      .leftJoinAndSelect('asignacionPuesto.puesto', 'puesto')
      .leftJoinAndSelect('puesto.unidadOrganizacional', 'unidadOrganizacional')
      .leftJoin(
        'usuarios.asignacionPuestoEventual',
        'asignacionPuestoEventual',
        'asignacionPuestoEventual.estado = :estado',
        { estado: Status.ACTIVE }
      )
      .leftJoinAndSelect(
        'asignacionPuestoEventual.puestoEventual',
        'puestoEventual'
      )
      .leftJoinAndSelect(
        'puestoEventual.unidadOrganizacional',
        'unidadOrganizacionalEventual'
      )
      .select([
        'datosLaborales.id',
        'datosLaborales.fechaIngreso',
        'datosLaborales.tipoFuncionario',
        'datosLaborales.nroPrograma',
        'datosLaborales.nroContrato',
        'datosLaborales.nroItem',
        'datosLaborales.fechaDesvinculacion',
        'datosLaborales.cargo',
        'datosLaborales.estado',
        'datosLaborales.tipoMovimiento',
        'datosLaborales.fechaDocumento',
        'datosLaborales.nroDocumento',
        'datosLaborales.unidadOrganizacional',
        'datosLaborales.esPuestoAnterior',
        'documento.nombre',
        'documento.nombrePublico',
        'fichaPersonal.id',
        'asignacionPuesto.id',
        'asignacionPuestoEventual.id',
        'persona.id',
        'usuarios.id',
        'puesto.nombre',
        'unidadOrganizacional.nombre',
        'puestoEventual.nombre',
        'unidadOrganizacionalEventual.nombre',
      ])
      .where('datosLaborales.idFichaPersonal = :idFichaPersonal', {
        idFichaPersonal,
      })
    if (Estado) {
      query.andWhere('datosLaborales.estado = :estado', {
        estado: Estado,
      })
    }
    query.andWhere('datosLaborales.estado != :estatus', {
      estatus: DatosLaboralesEstado.INACTIVE,
    })
    query.limit(limite).offset(saltar).orderBy('datosLaborales.id', Order.ASC)
    return await query.getManyAndCount()
  }

  async editarDatoLaboral(
    idDatoLaboral: string,
    datoLaboral: DatoLaboral,
    transaction?: EntityManager
  ) {
    return await (
      transaction?.getRepository(DatoLaboral) ??
      this.dataSource.getRepository(DatoLaboral)
    ).update(idDatoLaboral, datoLaboral)
  }

  async buscarPorId(id: string) {
    return await this.dataSource
      .getRepository(DatoLaboral)
      .createQueryBuilder('datoLaboral')
      .where({ id: id })
      .getOne()
  }

  async listarPorFichaPersonalReporte(idFichaPersonal: string) {
    const query = this.dataSource
      .getRepository(DatoLaboral)
      .createQueryBuilder('datosLaborales')
      .select([
        'datosLaborales.id',
        'datosLaborales.fechaIngreso',
        'datosLaborales.tipoFuncionario',
        'datosLaborales.nroPrograma',
        'datosLaborales.nroContrato',
        'datosLaborales.nroItem',
        'datosLaborales.cargo',
        'datosLaborales.estado',
        'datosLaborales.fechaDesvinculacion',
        'datosLaborales.estado',
      ])
      .where('datosLaborales.idFichaPersonal = :idFichaPersonal', {
        idFichaPersonal,
      })
      .andWhere('datosLaborales.estado = :estado', {
        estado: Status.ACTIVE,
      })
      .orderBy('datosLaborales.fechaIngreso', 'DESC')
      .addOrderBy('datosLaborales.fechaDesvinculacion', 'DESC')
    return await query.getManyAndCount()
  }

  async ObtnerDatoLaboralEntreFechas(
    idFichaPersonal: string,
    fechaIngreso: string,
    fechaDesvinculacion?: string,
    idDatoLaboral?: string
  ) {
    const query = this.dataSource
      .getRepository(DatoLaboral)
      .createQueryBuilder('datosLaborales')
      .leftJoin('datosLaborales.documentos', 'documento')
      .select([
        'datosLaborales.id',
        'datosLaborales.fechaIngreso',
        'datosLaborales.tipoFuncionario',
        'datosLaborales.nroPrograma',
        'datosLaborales.nroContrato',
        'datosLaborales.nroItem',
        'datosLaborales.fechaDesvinculacion',
        'datosLaborales.cargo',
        'datosLaborales.estado',
        'documento.nombre',
        'documento.nombrePublico',
      ])
      .where('(datosLaborales.fechaIngreso = :fechaIngreso)', {
        fechaIngreso: fechaIngreso,
        fechaDesvinculacion: fechaDesvinculacion,
      })
      .andWhere('datosLaborales.idFichaPersonal = :idFichaPersonal', {
        idFichaPersonal,
      })
      .andWhere('datosLaborales.estado != :estado', {
        estado: Status.INACTIVE,
      })
    if (idDatoLaboral) {
      query.andWhere('datosLaborales.id != :idDatoLaboral', {
        idDatoLaboral: idDatoLaboral,
      })
    }
    query.orderBy('datosLaborales.fechaIngreso', Order.DESC)
    return await query.getOne()
  }

  async obtenerRegistrosActivos(idFichaPersonal: string) {
    const query = this.dataSource
      .getRepository(DatoLaboral)
      .createQueryBuilder('datosLaborales')
      .leftJoin('datosLaborales.documentos', 'documento')
      .select([
        'datosLaborales.id',
        'datosLaborales.fechaIngreso',
        'datosLaborales.tipoFuncionario',
        'datosLaborales.nroPrograma',
        'datosLaborales.nroContrato',
        'datosLaborales.nroItem',
        'datosLaborales.fechaDesvinculacion',
        'datosLaborales.cargo',
        'datosLaborales.estado',
        'documento.nombre',
        'documento.nombrePublico',
      ])
      .andWhere('datosLaborales.idFichaPersonal = :idFichaPersonal', {
        idFichaPersonal,
      })
      .andWhere('datosLaborales.estado = :estado', {
        estado: Status.ACTIVE,
      })
      .orderBy('datosLaborales.fechaIngreso', Order.DESC)
    return await query.getOne()
  }

  async obtenerUsuariosConFechaCumplimiento(mes: number, dia: number) {
    const gestion = DateService.obtenerGestionActual()
    const query = this.dataSource
      .getRepository(DatoLaboral)
      .createQueryBuilder('datosLaborales')
      .leftJoin('datosLaborales.fichaPersonal', 'fichaPersonal')
      .leftJoin('fichaPersonal.persona', 'persona')
      .select([
        'datosLaborales.id',
        'datosLaborales.fechaIngreso',
        'datosLaborales.tipoFuncionario',
        'datosLaborales.nroPrograma',
        'datosLaborales.nroContrato',
        'datosLaborales.nroItem',
        'datosLaborales.fechaDesvinculacion',
        'datosLaborales.cargo',
        'datosLaborales.estado',
        'fichaPersonal.id',
        'persona.id',
      ])
      .where('EXTRACT(MONTH FROM datosLaborales.fechaIngreso) = :mes', { mes })
      .andWhere('EXTRACT(DAY FROM datosLaborales.fechaIngreso) = :dia', { dia })
      .andWhere('EXTRACT(YEAR FROM datosLaborales.fechaIngreso) < :gestion', {
        gestion,
      })
      .andWhere('datosLaborales.tipoFuncionario = :tipo', {
        tipo: TiposAsignacionPuesto.ITEM,
      })
      .andWhere('datosLaborales.tipoMovimiento =:movimiento', {
        movimiento: TiposMovimientosItem.INCORPORACION,
      })
      .orderBy('datosLaborales.fechaIngreso', Order.DESC)
    return await query.getMany()
  }
}
