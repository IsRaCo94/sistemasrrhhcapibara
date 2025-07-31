import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common'
import { ParametroService } from './parametro.service'
import { JwtAuthGuard } from '../../core/authentication/guards/jwt-auth.guard'
import { CasbinGuard } from '../../core/authorization/guards/casbin.guard'
import { PaginacionQueryDto } from '../../common/dto/paginacion-query.dto'
import { BaseController } from '../../common/base/base-controller'
import { ParamGrupoDto } from './dto/grupo.dto'
import { ApiOperation, ApiTags } from '@nestjs/swagger'
import { ParamGrupoEstadoDto } from './dto/grupo-estado.dto'
import { ParamGrupoNombreDto } from './dto/grupo-nombre.dto'

@ApiTags('Parámetros')
@Controller('parametros')
@UseGuards(JwtAuthGuard, CasbinGuard)
export class ParametroController extends BaseController {
  constructor(private parametroService: ParametroService) {
    super()
  }

  @Get()
  async listar(@Query() paginacionQueryDto: PaginacionQueryDto) {
    const result = await this.parametroService.listar(paginacionQueryDto)
    return this.successListRows(result)
  }

  @Get('/:grupo/listado')
  async listarPorGrupo(@Param() params: ParamGrupoDto) {
    const { grupo } = params
    const result = await this.parametroService.listarPorGrupo(grupo)
    return this.successList(result)
  }

  @Get('/:grupo/:estado/listado')
  async listarPorGrupoEstado(@Param() params: ParamGrupoEstadoDto) {
    const { grupo, estado } = params
    const result = await this.parametroService.listarPorGrupoEstado(
      grupo,
      estado
    )
    return this.successList(result)
  }

  @Get('/:grupo/listado/tipo-empleado')
  async listarPorGrupoTipoFuncionario(@Param() params: ParamGrupoDto) {
    const { grupo } = params
    const result = await this.parametroService.listarPorGrupoTipoFuncionario(
      grupo
    )
    return this.successList(result)
  }

  @Get('/:grupo/:nombre/listadoNombre')
  async listarPorGrupoNombre(@Param() params: ParamGrupoNombreDto) {
    const { grupo, nombre } = params
    const result = await this.parametroService.listarPorGrupoNombre(
      grupo,
      nombre
    )
    return this.successList(result)
  }

  @ApiOperation({
    summary: 'obtener la configuracion de archivos adjuntos desde env.',
  })
  @Get('adjuntos')
  async obtenerConfiguracionArchivoAdjunto(
    @Query() imagen?: { imagen: string }
  ) {
    let filtroImagen = false
    if (imagen && imagen.imagen === 'true') {
      filtroImagen = true
    }
    return this.parametroService.obtenerConfiguracionArchivoAdjunto(
      filtroImagen
    )
  }
}
