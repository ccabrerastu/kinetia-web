/** Cupos de un bloque horario en una fecha, tal como los entrega GET /api/citas/cupos. */
export interface Cupo {
  /** Inicio del bloque, "HH:MM:SS". */
  hora: string
  capacidad: number
  ocupados: number
  libres: number
}

/** Paquete de un paciente con sus sesiones, tal como lo entrega GET /api/citas/sesiones. */
export interface SesionPaquete {
  idVenta: number
  codigoVenta: string
  paquete: string
  sesionesTotal: number
  sesionesRestantes: number
  /** Cuántas sesiones se pueden agendar hoy: menos que el total si falta el segundo abono. */
  sesionesPermitidas: number
  /** 1 si debe el segundo abono. */
  pagoPendiente: number
  /** Cuándo es su última cita vigente ("AAAA-MM-DD HH:MM:SS"); la próxima debe ser después. */
  ultimaCita: string | null
}

/** Sesión gratis ganada, tal como la entrega GET /api/citas/sesiones-gratis. */
export interface SesionGratis {
  idSesionGratis: number
  /** Último día para canjearla ("AAAA-MM-DD"). */
  venceEn: string
}

/** Cita agendada, tal como la entrega POST /api/citas. */
export interface CitaAgendada {
  idCita: number
  fecha: string
  /** Inicio de la hora, "HH:MM:SS". */
  hora: string
  numeroSesion: number
  sesionesTotal: number
  esSesionGratis: number
  paciente: string
  fisioterapeuta: string
}

/** Cita de la agenda, tal como la entrega GET /api/citas/agenda. */
export interface CitaDeAgenda extends CitaAgendada {
  /** 1 = lunes ... 6 = sábado. */
  diaSemana: number
  estado: 'programada' | 'asistio' | 'no_asistio'
  telefono: string
  /** 1 si aún falta más de 1 hora para la cita (el servidor es quien lo calcula). */
  puedeCancelar: number
}

/** Si el paciente vino o no a su cita. */
export type Asistencia = 'asistio' | 'no_asistio'

/** Lo que responde PATCH /api/citas/:id/asistencia. */
export interface AsistenciaMarcada {
  idCita: number
  estado: Asistencia
  sesionGratisGanada: boolean
}

/** Datos que recibe POST /api/citas/:id/cancelar. */
export interface SolicitudCancelacion {
  idMotivoCancelacion: number
  observacion?: string
}

/** Datos que recibe POST /api/citas: el paquete (`idVenta`) o la sesión gratis, nunca ambos. */
export interface SolicitudCita {
  idVenta?: number
  idSesionGratis?: number
  idFisioterapeuta: number
  fecha: string
  hora: string
}

/** Quién atiende, qué día y a qué hora. */
export interface ValoresHorario {
  idFisioterapeuta: string
  fecha: string
  hora: string
}
