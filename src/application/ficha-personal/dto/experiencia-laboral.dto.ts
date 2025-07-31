import { ApiProperty } from '@nestjs/swagger'
import { Transform } from 'class-transformer'
import dayjs from 'dayjs'
import {
  IsDateString,
  IsNotEmpty,
  IsOptional,
} from '../../../common/validation'

export class CrearExperienciaLaboralDto {
  @ApiProperty({ description: 'Entidad donde realizo el cargo' })
  entidad: string

  @ApiProperty({ description: 'Cargo que ocupo en la entidad' })
  cargo: string

  @ApiProperty({ description: 'Fecha de inicio del cargo' })
  @Transform(({ value }) => dayjs(value).toISOString())
  @IsNotEmpty()
  @IsDateString()
  fechaInicio: Date

  @ApiProperty({ description: 'Fecha de fin del cargo' })
  @Transform(({ value }) => dayjs(value).toISOString())
  @IsNotEmpty()
  @IsDateString()
  fechaFin: Date

  @ApiProperty({ description: 'Pais de la empresa' })
  pais: string

  @ApiProperty({ description: 'Tipo de entidad' })
  @IsOptional()
  tipoEntidad: string

  @ApiProperty({ description: 'Identificador de ficha personal' })
  @IsOptional()
  idFichaPersonal: string

  @ApiProperty({ description: 'Identificador de ficha personal' })
  @IsOptional()
  adjuntoEliminado?: string
}
