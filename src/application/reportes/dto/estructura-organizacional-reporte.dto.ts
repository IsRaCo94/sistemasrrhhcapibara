export interface RegistrosReporteEstructuraOrganizacional {
  no: number
  item: number
  puesto: string
  cargo: string
  sueldo: number
  nombreYApellido: string
  ci: string
  unidadOrganizacional: string
  area: string
  estado: string
}

export interface ReporteEstructuraOrganizacionalConsolidado {
  tituloReporte: string
  gestion: string
  version: string
  usuarioGenerador: string
  tituloSistema: string
  fechaGeneracion: string
  registros: RegistrosReporteEstructuraOrganizacional[]
  logo: string
}
