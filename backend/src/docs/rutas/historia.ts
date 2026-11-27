import { conSesion, cuerpoJson, errores, exito, parametroQuery, parametroRuta, ref, type Objeto } from '../ayudas'

export const rutasHistoria: Record<string, Objeto> = {
  '/api/historia-clinica': {
    get: {
      tags: ['Historia clínica'],
      summary: 'Lista de pacientes (12 por página)',
      description: 'Ordenada por apellido. Se puede buscar por nombre, apellido o DNI.',
      security: conSesion,
      parameters: [
        parametroQuery('buscar', 'Texto a buscar. Vacío = todos.', { type: 'string' }),
        parametroQuery('pagina', 'Número de página, desde 1.', { type: 'integer', minimum: 1, default: 1 }),
      ],
      responses: { 200: exito('Una página de pacientes', ref('ListaHistoria')), ...errores(400, 401) },
    },
  },
  '/api/historia-clinica/{idPaciente}': {
    get: {
      tags: ['Historia clínica'],
      summary: 'Historia clínica completa de un paciente',
      description:
        'Datos personales, pagos (con la fecha en que pagó) y sesiones (fecha, fisioterapeuta que atendió, ' +
        'observaciones, cancelaciones y reprogramaciones). Es lo que se muestra en pantalla y se exporta a PDF.',
      security: conSesion,
      parameters: [parametroRuta('idPaciente', 'Id del paciente')],
      responses: { 200: exito('Historia clínica', ref('HistoriaClinica')), ...errores(400, 401, 404) },
    },
  },
  '/api/historia-clinica/{idPaciente}/evaluacion': {
    get: {
      tags: ['Historia clínica'],
      summary: 'La evaluación clínica de un paciente',
      description: 'Solo la evaluación, sin el resto de la historia. Devuelve null si todavía no se ha llenado.',
      security: conSesion,
      parameters: [parametroRuta('idPaciente', 'Id del paciente')],
      responses: { 200: exito('La evaluación, o null', { ...ref('EvaluacionGuardada'), nullable: true }), ...errores(400, 401, 404) },
    },
    put: {
      tags: ['Historia clínica'],
      summary: 'Guardar la evaluación clínica del paciente',
      description:
        'La crea la primera vez y después la reemplaza completa: lo que no se envía queda sin llenar. ' +
        'Queda anotado quién la editó. Se considera completa cuando están llenos todos los campos menos la re-evaluación.',
      security: conSesion,
      parameters: [parametroRuta('idPaciente', 'Id del paciente')],
      requestBody: cuerpoJson(ref('Evaluacion'), { factoresPersonales: 'Vive solo, trabaja sentado', objetivoPaciente: 'Volver a correr' }),
      responses: { 200: exito('La evaluación guardada', ref('EvaluacionGuardada')), ...errores(400, 401, 404) },
    },
  },
}
