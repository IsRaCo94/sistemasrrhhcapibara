import { ApiProperty } from '@nestjs/swagger'
import { UnidadOrganizacional } from '../entity/unidad-organizacional.entity'
import { Puesto } from '../entity/puesto.entity'
// import { Organigrama } from '../entity/organigrama.entity'
export class RespuestaUnidadOrganizacionalDto {
  @ApiProperty()
  id: string

  @ApiProperty()
  nombre: string

  @ApiProperty()
  nivel: number

  @ApiProperty()
  sigla: string
  estado?: string

  @ApiProperty()
  dependencia?: UnidadOrganizacional

  @ApiProperty()
  hijos?: UnidadOrganizacional[]

  @ApiProperty()
  puestos?: Puesto[]
}
