import { esquemas } from './esquemas'
import { rutasAdministracion } from './rutas/administracion'
import { rutasCitas } from './rutas/citas'
import { rutasHistoria } from './rutas/historia'
import { rutasPacientes } from './rutas/pacientes'
import { rutasSistema } from './rutas/sistema'
import { rutasVentas } from './rutas/ventas'

/** Documentación de la API en formato OpenAPI 3; Swagger UI la muestra en /swagger. */
export const openapi = {
  openapi: '3.0.3',
  info: {
    title: 'Kinetia API',
    version: '1.0.0',
    description:
      'Sistema de gestión del centro de terapia física y rehabilitación.\n\n' +
      '**Cómo probarla:** 1) ejecuta `POST /api/auth/login`, 2) copia el `token` de la respuesta, ' +
      '3) pulsa **Authorize** y pégalo, 4) ya puedes ejecutar las demás rutas.',
  },
  servers: [{ url: '/', description: 'Este mismo servidor' }],
  tags: [
    { name: 'Sistema' },
    { name: 'Sesión' },
    { name: 'Pacientes' },
    { name: 'Pagos' },
    { name: 'Citas' },
    { name: 'Historia clínica' },
    { name: 'Administración', description: 'Solo para el rol admin' },
  ],
  paths: { ...rutasSistema, ...rutasPacientes, ...rutasVentas, ...rutasCitas, ...rutasHistoria, ...rutasAdministracion },
  components: {
    securitySchemes: { bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' } },
    schemas: esquemas,
  },
}
