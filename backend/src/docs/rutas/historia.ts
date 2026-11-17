import { conSesion, errores, exito, parametroQuery, parametroRuta, ref, type Objeto } from '../ayudas'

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
}
