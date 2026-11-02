import { conSesion, cuerpoJson, errores, exito, ref, type Objeto } from '../ayudas'

/** Estado del servidor, inicio de sesión y catálogos. */
export const rutasSistema: Record<string, Objeto> = {
  '/api/health': {
    get: {
      tags: ['Sistema'],
      summary: 'Estado del servidor',
      description: 'Sirve para comprobar que el backend y la base de datos responden. No pide sesión.',
      responses: {
        200: exito('El servidor responde', {
          type: 'object',
          properties: { ok: { type: 'boolean', example: true }, baseDeDatos: { type: 'boolean', example: true } },
        }),
      },
    },
  },
  '/api/auth/login': {
    post: {
      tags: ['Sesión'],
      summary: 'Iniciar sesión',
      description: 'Devuelve el `token`. Cópialo y pégalo en el botón **Authorize** de arriba para probar las demás rutas.',
      requestBody: cuerpoJson(ref('LoginRequest'), { usuario: 'admin-kinetia', password: 'tu contraseña' }),
      responses: { 200: exito('Sesión iniciada', ref('LoginResponse')), ...errores(400, 401) },
    },
  },
  '/api/auth/me': {
    get: {
      tags: ['Sesión'],
      summary: 'Datos de quien tiene la sesión abierta',
      security: conSesion,
      responses: { 200: exito('Usuario', ref('Usuario')), ...errores(401, 404) },
    },
  },
  '/api/auth/password': {
    patch: {
      tags: ['Sesión'],
      summary: 'Cambiar mi contraseña',
      description: 'Pide la contraseña actual. La sesión sigue abierta después de cambiarla.',
      security: conSesion,
      requestBody: cuerpoJson(ref('CambiarContrasena')),
      responses: { 200: exito('Contraseña actualizada', { type: 'object', properties: { ok: { type: 'boolean', example: true } } }), ...errores(400, 401, 404) },
    },
  },
  '/api/catalogos': {
    get: {
      tags: ['Sistema'],
      summary: 'Todos los catálogos activos',
      description:
        'Paquetes (con sus precios), patologías, canales de captación, motivos de cancelación, orígenes de precio, medios de pago, convenios, fisioterapeutas, roles y horarios de atención. Es lo que llena los combos de los formularios.',
      security: conSesion,
      responses: { 200: exito('Catálogos', { type: 'object' }), ...errores(401) },
    },
  },
}
