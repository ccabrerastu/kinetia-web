import { conSesion, cuerpoJson, errores, exito, lista, parametroQuery, parametroRuta, ref, type Objeto } from '../ayudas'

export const rutasPacientes: Record<string, Objeto> = {
  '/api/pacientes': {
    get: {
      tags: ['Pacientes'],
      summary: 'Buscar pacientes',
      description: 'Por nombre, apellido o DNI. Cada palabra puede estar en cualquiera de ellos ("perez juan" y "juan perez" coinciden).',
      security: conSesion,
      parameters: [
        parametroQuery('buscar', 'Texto a buscar. Vacío = los más recientes.', { type: 'string' }),
        parametroQuery('limit', 'Cantidad máxima de resultados.', { type: 'integer', minimum: 1, maximum: 50, default: 20 }),
      ],
      responses: { 200: exito('Pacientes encontrados', lista(ref('Paciente'))), ...errores(400, 401) },
    },
    post: {
      tags: ['Pacientes'],
      summary: 'Registrar un paciente nuevo',
      description: 'El código (P0001, P0002...) se genera automáticamente.',
      security: conSesion,
      requestBody: cuerpoJson(ref('CrearPaciente')),
      responses: { 201: exito('Paciente registrado', ref('Paciente')), ...errores(400, 401, 409) },
    },
  },
  '/api/pacientes/{idPaciente}': {
    get: {
      tags: ['Pacientes'],
      summary: 'Un paciente por su id',
      security: conSesion,
      parameters: [parametroRuta('idPaciente', 'Id del paciente')],
      responses: { 200: exito('Paciente', ref('Paciente')), ...errores(400, 401, 404) },
    },
  },
}
