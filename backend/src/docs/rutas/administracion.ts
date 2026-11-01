import { conSesion, cuerpoJson, errores, exito, lista, ref, type Objeto } from '../ayudas'

/** Rutas que solo puede usar un administrador. */
export const rutasAdministracion: Record<string, Objeto> = {
  '/api/usuarios': {
    get: {
      tags: ['Administración'],
      summary: 'Listar usuarios del sistema',
      security: conSesion,
      responses: { 200: exito('Usuarios', lista({ type: 'object' })), ...errores(401, 403) },
    },
    post: {
      tags: ['Administración'],
      summary: 'Crear un usuario',
      security: conSesion,
      requestBody: cuerpoJson(ref('CrearUsuario')),
      responses: { 201: exito('Usuario creado', { type: 'object' }), ...errores(400, 401, 403, 409) },
    },
  },
  '/api/logo': {
    post: {
      tags: ['Administración'],
      summary: 'Subir el logo',
      description: 'Imagen JPG, PNG, WEBP o SVG de hasta 2 MB. Reemplaza al anterior y queda en la carpeta `logo/`.',
      security: conSesion,
      requestBody: {
        required: true,
        content: {
          'multipart/form-data': {
            schema: { type: 'object', required: ['logo'], properties: { logo: { type: 'string', format: 'binary' } } },
          },
        },
      },
      responses: {
        200: exito('Logo guardado', { type: 'object', properties: { url: { type: 'string', example: '/logo/logo.png' } } }),
        ...errores(400, 401, 403),
      },
    },
  },
}
