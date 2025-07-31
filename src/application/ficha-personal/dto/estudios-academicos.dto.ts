import { ApiProperty } from '@nestjs/swagger'
import { Transform } from 'class-transformer'
import dayjs from 'dayjs'
import {
  IsDateString,
  IsNotEmpty,
  IsOptional,
} from '../../../common/validation'
import { TipoEstudioAcademico } from '../../../common/constants'

export class CrearEstudioAcademicoDto {
  @ApiProperty({ description: 'Tipo ya sea IDIOMA o ACADEMICO' })
  tipo: TipoEstudioAcademico

  @ApiProperty({ description: 'opcional dependiendo del usuario' })
  otro?: string

  @ApiProperty({ description: 'Area en la que se iso el estudio' })
  areaEstudio: string

  @ApiProperty({ description: 'fecha de emision del estudio' })
  @Transform(({ value }) => dayjs(value).toISOString())
  @IsNotEmpty()
  @IsDateString()
  fechaEmision: Date

  @ApiProperty({ description: 'Institucion en la que se realizo el estudio' })
  institucion: string

  @ApiProperty({ description: 'Nivel de estudio' })
  nivel: string

  @ApiProperty({ description: 'Horas Academcas de estudio' })
  @IsOptional()
  horasAcademicas?: number

  @ApiProperty({ description: 'Identificador de ficha personal' })
  @IsOptional()
  idFichaPersonal: string

  @ApiProperty({ description: 'Identificador de ficha personal' })
  @IsOptional()
  adjuntoEliminado?: string
}
