export interface Cupo {
  hora: string
  capacidad: number
  ocupados: number
  libres: number
}

export interface SesionPaquete {
  idVenta: number
  codigoVenta: string
  paquete: string
  sesionesTotal: number
  sesionesRestantes: number
  sesionesPermitidas: number
  pagoPendiente: number
  ultimaCita: string | null
  /** Lo que aún debe del paquete (0 = pagado por completo; el canje cuenta como pagado). */
  saldoPendiente: number
  tieneHorarioFijo: number
}

export interface SesionGratis {
  idSesionGratis: number
  venceEn: string
}

export interface CitaAgendada {
  idCita: number
  fecha: string
  hora: string
  numeroSesion: number
  sesionesTotal: number
  esSesionGratis: number
  paciente: string
  fisioterapeuta: string
}

export interface CitaDeAgenda extends CitaAgendada {
  diaSemana: number
  estado: 'programada' | 'asistio' | 'no_asistio'
  telefono: string
  idFisioterapeuta: number
  /** Observaciones de la sesión, escritas al marcar que asistió. */
  observacionSesion: string | null
  puedeCancelar: number
}

export type Asistencia = 'asistio' | 'no_asistio'

export interface AsistenciaMarcada {
  idCita: number
  estado: Asistencia
  sesionGratisGanada: boolean
}

export interface SolicitudCancelacion {
  idMotivoCancelacion: number
  observacion?: string
}

export interface SolicitudCita {
  idVenta?: number
  idSesionGratis?: number
  idFisioterapeuta: number
  fecha: string
  hora: string
}

export interface ValoresHorario {
  idFisioterapeuta: string
  fecha: string
  hora: string
}

export interface SolicitudHorarioFijo extends Pick<SolicitudCita, 'idFisioterapeuta' | 'fecha' | 'hora'> {
  idVenta: number
  /** Si falta, se agendan todas las sesiones que le quedan al paquete. */
  sesiones?: number
}

/** Respuesta de POST /api/citas/horario-fijo: las sesiones que quedaron agendadas. */
export interface HorarioFijoCreado {
  idHorarioFijo: number
  creadas: { idCita: number; fecha: string; numeroSesion: number }[]
}
