import { BaseService } from '../../../common/base/base-service'
import {
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
  PreconditionFailedException,
} from '@nestjs/common'
import { RolRepository } from '../repository/rol.repository'
import { CrearRolDto } from '../dto/crear-rol.dto'
import { Messages } from '../../../common/constants/response-messages'
import { ParticipacionFlujo, Roles, Status } from '../../../common/constants'
import { PaginacionQueryDto } from '../../../common/dto/paginacion-query.dto'
import { Rol } from '../entity/rol.entity'
import { RolEnum } from '../rol.enum'

interface RolFiltro extends Rol {
  esEditable: boolean
}
@Injectable()
export class RolService extends BaseService {
  constructor(
    @Inject(RolRepository)
    private rolRepositorio: RolRepository
  ) {
    super()
  }

  async listar(rol: string) {
    const rolesExcluidos: Array<string> = [Roles.CIUDADANIA_DIGITAL]
    const roles: Array<string> = [
      Roles.CIUDADANIA_DIGITAL,
      Roles.INMEDIATO_SUPERIOR,
      Roles.SUPERIOR_JERARQUICO,
      Roles.DIRECTOR,
      Roles.CIUDADANO_DIGITAL,
    ]
    if (rol !== Roles.ADMINISTRADOR) {
      roles.push(Roles.ADMINISTRADOR)
    }
    const resultado = await this.rolRepositorio.listar()
    const nuevoResultado: Partial<RolFiltro>[] = []
    for (const rol of resultado) {
      if (rolesExcluidos.includes(rol.rol)) {
        continue
      }
      if (roles.includes(rol.rol)) {
        nuevoResultado.push({ ...rol, esEditable: true })
      } else {
        nuevoResultado.push({ ...rol, esEditable: false })
      }
    }
    return nuevoResultado
  }

  async listarTodos(paginacionQueryDto: PaginacionQueryDto) {
    return await this.rolRepositorio.listarTodos(paginacionQueryDto)
  }

  async crear(rolDto: CrearRolDto, usuarioAuditoria: string) {
    return await this.rolRepositorio.crear(rolDto, usuarioAuditoria)
  }

  async actualizar(id: string, rolDto: CrearRolDto, usuarioAuditoria: string) {
    const rol = await this.rolRepositorio.buscarPorId(id)
    if (!rol) {
      throw new NotFoundException(Messages.EXCEPTION_DEFAULT)
    }

    await this.rolRepositorio.actualizar(id, rolDto, usuarioAuditoria)
    return { id }
  }

  async activar(idRol: string, usuarioAuditoria: string) {
    const rol = await this.rolRepositorio.buscarPorId(idRol)
    if (!rol) {
      throw new NotFoundException(Messages.EXCEPTION_DEFAULT)
    }

    const rolDto = new CrearRolDto()
    rolDto.estado = Status.ACTIVE
    await this.rolRepositorio.actualizar(idRol, rolDto, usuarioAuditoria)
    return { id: idRol, estado: rolDto.estado }
  }

  async inactivar(idRol: string, usuarioAuditoria: string) {
    const rol = await this.rolRepositorio.buscarPorId(idRol)
    if (!rol) {
      throw new NotFoundException(Messages.EXCEPTION_DEFAULT)
    }

    if (idRol === '1') {
      throw new ForbiddenException(
        'No se puede desactivar el rol de ADMINISTRADOR'
      )
    }

    const rolDto = new CrearRolDto()
    rolDto.estado = Status.INACTIVE
    await this.rolRepositorio.actualizar(idRol, rolDto, usuarioAuditoria)
    return { id: idRol, estado: rolDto.estado }
  }

  async listarRolesPorUsuario(idUsuario: number) {
    return this.rolRepositorio.listarRolesPorUsuario(idUsuario)
  }

  async listarSolicitantes() {
    const rolesSolicitantes = [Roles.RECURSOS_HUMANOS, Roles.USUARIO]
    return await this.rolRepositorio.listarSolicitantes(rolesSolicitantes)
  }

  async buscarRolPorRol(Rol: string) {
    return await this.rolRepositorio.buscarPorNombreRol(Rol)
  }

  async buscarRolDeUsuario(rolToken: RolEnum, idUsuario: string) {
    return await this.rolRepositorio.obtnerRolDeUsuario(rolToken, idUsuario)
  }

  async listatRolesAptosParaElFlujo(nivelDeUnidad: string, RolToken: string) {
    if (RolToken !== RolEnum.RECURSOS_HUMANOS) {
      throw new PreconditionFailedException(
        'No Tienes un rol valido para hacer esta solicitud'
      )
    }

    const roles = await this.rolRepositorio.listar()
    const rolesValidos: {
      id: string
      nombre: string
      rol: string
      tipoParticipacion: string
    }[] = []
    const RolesDependiendoLaUnidad: RolEnum[] = []
    if (nivelDeUnidad === '2' || nivelDeUnidad === '3') {
      RolesDependiendoLaUnidad.push(
        RolEnum.INMEDIATO_SUPERIOR,
        RolEnum.SUPERIOR_JERARQUICO
      )
    }
    if (nivelDeUnidad === '1') {
      RolesDependiendoLaUnidad.push(RolEnum.DIRECTOR)
    }
    for (const rol of roles) {
      if (RolesDependiendoLaUnidad.includes(rol.rol as RolEnum)) {
        rolesValidos.push({
          id: rol.id,
          nombre: rol.nombre,
          rol: rol.rol,
          tipoParticipacion: [
            RolEnum.SUPERIOR_JERARQUICO,
            RolEnum.DIRECTOR,
          ].includes(rol.rol as RolEnum)
            ? ParticipacionFlujo.PARA
            : rol.rol === RolEnum.INMEDIATO_SUPERIOR
            ? ParticipacionFlujo.VIA
            : ParticipacionFlujo.DE,
        })
      }
    }
    return rolesValidos
  }
}
