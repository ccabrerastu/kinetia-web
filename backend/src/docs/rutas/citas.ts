import { conSesion, cuerpoJson, errores, exito, fecha, lista, parametroQuery, parametroRuta, ref, type Objeto } from '../ayudas'

export const rutasCitas: Record<string, Objeto> = {
  '/api/citas': {
    post: {
      tags: ['Citas'],
      summary: 'Agendar una cita',
      description:
        'Descuenta una sesión del paquete (o canjea la sesión gratis). Reglas: dentro del horario de atención, máximo 3 pacientes por hora, ' +
        'el paciente no puede tener dos citas a la misma hora, y cada sesión debe ir después de la anterior.',
      security: conSesion,
      requestBody: cuerpoJson(ref('AgendarCita'), { idVenta: 1, idFisioterapeuta: 1, fecha: '2026-11-10', hora: '09:00' }),
      responses: { 201: exito('Cita agendada', ref('CitaAgenda')), ...errores(400, 401, 404, 409) },
    },
  },
  '/api/citas/horario-fijo': {
    post: {
      tags: ['Citas'],
      summary: 'Agendar un horario fijo (todas las semanas, mismo día y hora)',
      description:
        'Solo con el paquete pagado por completo (el canje cuenta como pagado) y con al menos 2 sesiones por agendar. ' +
        'La fecha elegida marca el día de la semana (lunes a sábado). Agenda una cita por semana, hasta `sesiones` ' +
        '(o todas las que le quedan al paquete), con las mismas reglas que una cita suelta. Todo o nada: si en alguna semana el ' +
        'horario no está libre (lleno, fuera de atención...), responde 409 con las fechas ocupadas y no agenda nada. No revisa feriados.',
      security: conSesion,
      requestBody: cuerpoJson(ref('HorarioFijo'), { idVenta: 1, idFisioterapeuta: 1, fecha: '2026-12-01', hora: '19:00', sesiones: 8 }),
      responses: { 201: exito('Horario fijo creado', ref('HorarioFijoCreado')), ...errores(400, 401, 404, 409) },
    },
  },
  '/api/citas/hoy': {
    get: {
      tags: ['Citas'],
      summary: 'Citas de hoy',
      security: conSesion,
      responses: { 200: exito('Citas de hoy', lista(ref('CitaAgenda'))), ...errores(401) },
    },
  },
  '/api/citas/agenda': {
    get: {
      tags: ['Citas'],
      summary: 'Citas de un rango de fechas (el calendario)',
      description: 'Citas no canceladas, hasta 31 días.',
      security: conSesion,
      parameters: [parametroQuery('desde', 'Primer día', fecha, true), parametroQuery('hasta', 'Último día', fecha, true)],
      responses: { 200: exito('Citas del rango', lista(ref('CitaAgenda'))), ...errores(400, 401) },
    },
  },
  '/api/citas/cupos': {
    get: {
      tags: ['Citas'],
      summary: 'Cupos libres de cada hora de un día',
      security: conSesion,
      parameters: [parametroQuery('fecha', 'Día a consultar', fecha, true)],
      responses: { 200: exito('Cupos (vacío si ese día no se atiende)', lista(ref('Cupo'))), ...errores(400, 401) },
    },
  },
  '/api/citas/sesiones': {
    get: {
      tags: ['Citas'],
      summary: 'Paquetes de un paciente con sus sesiones',
      description: 'Indica el paciente con `idPaciente`, o busca por nombre, apellido o DNI con `buscar`.',
      security: conSesion,
      parameters: [
        parametroQuery('idPaciente', 'Id del paciente', { type: 'integer', minimum: 1 }),
        parametroQuery('buscar', 'Nombre, apellido o DNI (mínimo 2 letras)', { type: 'string' }),
        parametroQuery('soloDisponibles', 'Solo los que aún tienen sesiones', { type: 'string', enum: ['true', 'false'], default: 'true' }),
      ],
      responses: { 200: exito('Paquetes con sesiones', lista(ref('SesionPaquete'))), ...errores(400, 401) },
    },
  },
  '/api/citas/sesiones-gratis': {
    get: {
      tags: ['Citas'],
      summary: 'Sesiones gratis disponibles',
      description: 'Ganadas, sin canjear y no vencidas. Mismos parámetros que `/api/citas/sesiones`.',
      security: conSesion,
      parameters: [
        parametroQuery('idPaciente', 'Id del paciente', { type: 'integer', minimum: 1 }),
        parametroQuery('buscar', 'Nombre, apellido o DNI (mínimo 2 letras)', { type: 'string' }),
      ],
      responses: { 200: exito('Sesiones gratis', lista(ref('SesionGratis'))), ...errores(400, 401) },
    },
  },
  '/api/citas/{idCita}/cancelar': {
    post: {
      tags: ['Citas'],
      summary: 'Cancelar una cita',
      description: 'Solo hasta 1 hora antes. Una cancelación a tiempo no descuenta la sesión y se puede reprogramar.',
      security: conSesion,
      parameters: [parametroRuta('idCita', 'Id de la cita')],
      requestBody: cuerpoJson(ref('CancelarCita')),
      responses: {
        200: exito('Cita cancelada', { type: 'object', properties: { idCita: { type: 'integer' }, estado: { type: 'string', example: 'cancelada' } } }),
        ...errores(400, 401, 404, 409),
      },
    },
  },
  '/api/citas/{idCita}/reprogramar': {
    post: {
      tags: ['Citas'],
      summary: 'Reprogramar una cita',
      description:
        'Cancela la cita con el motivo elegido (el mismo catálogo que al cancelar) y crea la nueva en el horario indicado, ' +
        'ligada a la original (idCitaOrigen) para el historial del paciente. Aplica las mismas reglas que agendar ' +
        '(cupo, horario de atención, orden de sesiones) y que cancelar (hasta 1 hora antes). ' +
        'Todo o nada: si el nuevo horario no vale, la cita original queda igual.',
      security: conSesion,
      parameters: [parametroRuta('idCita', 'Id de la cita a mover')],
      requestBody: cuerpoJson(ref('ReprogramarCita')),
      responses: { 201: exito('La cita nueva', ref('CitaAgenda')), ...errores(400, 401, 404, 409) },
    },
  },
  '/api/citas/{idCita}/asistencia': {
    patch: {
      tags: ['Citas'],
      summary: 'Marcar si el paciente vino o no',
      description:
        'Solo cuando ya llegó la hora de la cita. "No asistió" sí descuenta la sesión. ' +
        'Al marcar "asistió" se revisa si el paciente ganó su sesión gratis (10 sesiones en 6 meses, una sola vez).',
      security: conSesion,
      parameters: [parametroRuta('idCita', 'Id de la cita')],
      requestBody: cuerpoJson(ref('AsistenciaCita')),
      responses: {
        200: exito('Asistencia marcada', {
          type: 'object',
          properties: {
            idCita: { type: 'integer' },
            estado: { type: 'string', example: 'asistio' },
            sesionGratisGanada: { type: 'boolean', description: 'true si con esta sesión ganó la sesión gratis.' },
          },
        }),
        ...errores(400, 401, 404, 409),
      },
    },
  },
}
