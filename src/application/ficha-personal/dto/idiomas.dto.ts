import { ApiProperty } from '@nestjs/swagger'
import { IsOptional } from '../../../common/validation'
import { CrearEstudioAcademicoDto } from './estudios-academicos.dto'

export class CrearIdiomasDto extends CrearEstudioAcademicoDto {
  @ApiProperty({ description: 'Nivel del estudio' })
  @IsOptional()
  nivel: string

  @ApiProperty({ description: 'Area academica del estudio' })
  @IsOptional()
  idFichaPersonal: string
}
