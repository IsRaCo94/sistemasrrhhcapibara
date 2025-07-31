export class DetallePermisoDto {
  idSolicitudSalida: string
  fechaSolicitudSalida: Date
  horaInicio: string
  horaFin: string
  horaInicioMarcado?: string
  horaFinMarcado?: string
  horasPermiso?: number
  minutosDeAtraso?: number
  marcacionInicio?: string
  marcacionFin?: string
}
export class DetalleConHorarios {
  idPermiso: string
  horaEntrada: string
  horaEntradaMarcada: string
  horaSalida: string
  horaSalidaMarcada: string
  minutosDeAtraso: number
}
