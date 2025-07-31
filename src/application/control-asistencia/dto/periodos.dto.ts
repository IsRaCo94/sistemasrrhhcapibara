import { Length } from 'class-validator'
import {
  IsBoolean,
  IsNotEmpty,
  IsOptional,
  IsString,
} from '../../../common/validation'
import { ApiProperty } from '@nestjs/swagger'

export class CreatePeriodosDto {
  @ApiProperty()
  @IsOptional()
  @IsString()
  id?: string

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  horaEntrada: string

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  entradaMaxima: string

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  entradaMinima: string

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  horaSalida: string

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  salidaMaxima: string

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  salidaMinima: string

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  minutosTolerancia: string

  @ApiProperty()
  @IsNotEmpty()
  @IsBoolean()
  incluirMinutosTolerancia: boolean
}

export class ParamGrupoDto {
  @IsString()
  @IsNotEmpty()
  @Length(2, 5)
  grupo: string
}

export class UpdatePeriodosDto {
  @ApiProperty()
  @IsNotEmpty()
  periodosEntrada: string
  @ApiProperty()
  @IsNotEmpty()
  entradaMaxima: string
  @ApiProperty()
  @IsNotEmpty()
  entradaMinima: string
  @ApiProperty()
  @IsNotEmpty()
  periodosSalida: string
  @ApiProperty()
  @IsNotEmpty()
  salidaMaxima: string
  @ApiProperty()
  @IsNotEmpty()
  salidaMinima: string
  @ApiProperty()
  minutosTolerancia: string

  @ApiProperty()
  incluirMinutosTolerancia: boolean

  estado?: string
}
