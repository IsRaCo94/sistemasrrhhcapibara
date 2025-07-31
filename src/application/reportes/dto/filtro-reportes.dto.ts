import {
  IsArray,
  IsDateYYYYMMDD,
  IsNotEmpty,
  IsNumberString,
  IsOptional,
  IsString,
} from '../../../common/validation'

export class FiltroBoletasSalidaDto {
  @IsOptional()
  @IsDateYYYYMMDD()
  fechaDesde?: string

  @IsOptional()
  @IsDateYYYYMMDD()
  fechaHasta?: string

  @IsOptional()
  @IsArray()
  unidadOrganizacional?: string[]

  @IsOptional()
  @IsString()
  periodo?: string

  @IsOptional()
  @IsArray()
  tipoFuncionario?: string[]

  @IsOptional()
  @IsArray()
  usuarios?: string[]

  @IsOptional()
  @IsString()
  tipoArchivo?: string
}

export class FiltroReporteAsistenciaDto {
  @IsOptional()
  @IsDateYYYYMMDD()
  fechaDesde?: string

  @IsOptional()
  @IsDateYYYYMMDD()
  fechaHasta?: string

  @IsOptional()
  @IsArray()
  observaciones?: string[]

  @IsOptional()
  @IsArray()
  usuarios?: string[]

  @IsOptional()
  @IsArray()
  tipoFuncionario?: string[]

  @IsOptional()
  @IsArray()
  unidadOrganizacional?: string[]

  @IsOptional()
  @IsString()
  periodo?: string

  @IsOptional()
  @IsString()
  tipoSolicitudSalida?: string

  @IsOptional()
  @IsString()
  tipoArchivo?: string
}

export class bodyGenerarReporteEstructuraOrganizacionalDto {
  @IsNotEmpty()
  @IsString()
  tipoArchivo: string

  @IsNotEmpty()
  @IsNumberString()
  gestionId: string

  @IsNotEmpty()
  @IsArray()
  cargosIds: string[]

  @IsNotEmpty()
  @IsArray()
  unidadesOrganizacionalesIds: string[]

  @IsNotEmpty()
  @IsString()
  tipoAsignacion: string
}
