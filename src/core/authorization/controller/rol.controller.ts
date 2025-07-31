import { Controller, Get, Param, Query, Req, UseGuards } from '@nestjs/common'
import { ApiTags } from '@nestjs/swagger'
import { RolService } from '../service/rol.service'
import { BaseController } from '../../../common/base/base-controller'
import { CasbinGuard } from '../guards/casbin.guard'
import { JwtAuthGuard } from '../../authentication/guards/jwt-auth.guard'
import { PaginacionQueryDto } from '../../../common/dto/paginacion-query.dto'
import { nivelUnidad } from '../../../common/dto/params-id.dto'

@ApiTags('Roles')
@UseGuards(JwtAuthGuard, CasbinGuard)
@Controller('autorizacion/roles')
export class RolController extends BaseController {
  constructor(private rolService: RolService) {
    super()
  }

  @Get()
  async listar(@Req() req: Request) {
    const rol = this.getRol(req)
    const result = await this.rolService.listar(rol)
    return this.successList(result)
  }

  @Get('todos')
  async listarTodos(@Query() paginacionQueryDto: PaginacionQueryDto) {
    const result = await this.rolService.listarTodos(paginacionQueryDto)
    return this.successListRows(result)
  }

  @Get('permitidos')
  async listarParaCreacion() {
    const result = await this.rolService.listarSolicitantes()
    return this.successList(result)
  }

  @Get('roles-flujo/:nivel')
  async listarRolesAptosParaElFlujo(@Req() req, @Param() params: nivelUnidad) {
    const { nivel: nivelDeUnidad } = params
    const rolToken = this.getRol(req)
    return await this.rolService.listatRolesAptosParaElFlujo(
      nivelDeUnidad,
      rolToken
    )
  }
}
