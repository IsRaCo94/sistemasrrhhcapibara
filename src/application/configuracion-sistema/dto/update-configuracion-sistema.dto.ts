import { PartialType } from '@nestjs/swagger'
import { CreateConfiguracionSistemaDto } from './create-configuracion-sistema.dto'

export class UpdateConfiguracionSistemaDto extends PartialType(
  CreateConfiguracionSistemaDto
) {}
