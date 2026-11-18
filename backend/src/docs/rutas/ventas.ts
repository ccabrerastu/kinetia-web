import { conSesion, errores, exito, lista, parametroQuery, parametroRuta, ref, type Objeto } from '../ayudas'

export const rutasVentas: Record<string, Objeto> = {
  '/api/ventas': {
    get: {
      tags: ['Pagos'],
      summary: 'Lista de ventas (12 por página)',
      description:
        'Una fila por cada pago (cada venta y cada abono): lo pagado ahí, lo cobrado a esa fecha, el saldo pendiente, las sesiones usadas y por usar. ' +
        'Las más recientes primero. Se puede buscar por nombre del paciente o DNI.',
      security: conSesion,
      parameters: [
        parametroQuery('buscar', 'Nombre, apellido o DNI. Vacío = todas.', { type: 'string' }),
        parametroQuery('pagina', 'Número de página, desde 1.', { type: 'integer', minimum: 1, default: 1 }),
      ],
      responses: { 200: exito('Una página de ventas', ref('ListaVentas')), ...errores(400, 401) },
    },
    post: {
      tags: ['Pagos'],
      summary: 'Registrar un pago',
      description:
        'Una **venta nueva** crea también su primera cita. Un **abono** (2.º o 3.º, con `idVentaOrigen`) no pide motivo ni cita. Pagar en partes y la primera terapia solo existen a **precio regular**: con otro precio el paquete se paga completo. ' +
        'Si el medio de pago es billetera digital o transferencia, el comprobante es obligatorio: usa `multipart/form-data` con el JSON en el campo `datos` y el archivo en `comprobante` (imagen o PDF, hasta 5 MB). ' +
        'Sin comprobante se puede enviar como JSON normal.',
      security: conSesion,
      requestBody: {
        required: true,
        content: {
          'application/json': { schema: ref('CrearVenta') },
          'multipart/form-data': {
            schema: {
              type: 'object',
              required: ['datos'],
              properties: {
                datos: { type: 'string', description: 'El mismo JSON de CrearVenta, como texto.' },
                comprobante: { type: 'string', format: 'binary' },
              },
            },
          },
        },
      },
      responses: { 201: exito('Pago registrado', ref('Venta')), ...errores(400, 401, 404, 409) },
    },
  },
  '/api/ventas/exportar': {
    get: {
      tags: ['Pagos'],
      summary: 'Todos los pagos, sin paginar (para exportar a Excel)',
      description: 'Los mismos datos de la lista de ventas, pero todos los que coinciden con la búsqueda. Los más recientes primero.',
      security: conSesion,
      parameters: [parametroQuery('buscar', 'Nombre, apellido o DNI. Vacío = todos.', { type: 'string' })],
      responses: {
        200: exito('Todos los pagos', { type: 'object', properties: { ventas: lista(ref('ResumenVenta')) } }),
        ...errores(400, 401),
      },
    },
  },
  '/api/ventas/pendientes': {
    get: {
      tags: ['Pagos'],
      summary: 'Abonos pendientes',
      description:
        'Pacientes a los que les falta un abono: el segundo (paquete de 10 o primera terapia) o el tercero ' +
        '(paquete de 10 a precio regular, mientras quede saldo).',
      security: conSesion,
      parameters: [parametroQuery('idPaciente', 'Solo los de este paciente.', { type: 'integer', minimum: 1 })],
      responses: { 200: exito('Pendientes', lista(ref('PagoPendiente'))), ...errores(400, 401) },
    },
  },
  '/api/ventas/{idVenta}': {
    get: {
      tags: ['Pagos'],
      summary: 'Una venta por su id',
      security: conSesion,
      parameters: [parametroRuta('idVenta', 'Id de la venta')],
      responses: { 200: exito('Venta', ref('Venta')), ...errores(400, 401, 404) },
    },
  },
  '/api/ventas/{idVenta}/pagos': {
    get: {
      tags: ['Pagos'],
      summary: 'Los pagos de un paquete (la venta y sus abonos)',
      description: 'Sirve el id de cualquiera de sus pagos. Devuelve cada pago en orden, con lo cobrado y el saldo.',
      security: conSesion,
      parameters: [parametroRuta('idVenta', 'Id de uno de los pagos del paquete')],
      responses: { 200: exito('Pagos del paquete', lista(ref('ResumenVenta'))), ...errores(400, 401, 404) },
    },
  },
  '/api/ventas/{idVenta}/comprobante': {
    get: {
      tags: ['Pagos'],
      summary: 'Descargar el comprobante de una venta',
      description: 'Solo con sesión iniciada: los comprobantes no son públicos.',
      security: conSesion,
      parameters: [parametroRuta('idVenta', 'Id de la venta')],
      responses: {
        200: {
          description: 'La imagen o el PDF subido',
          content: { 'image/*': { schema: { type: 'string', format: 'binary' } }, 'application/pdf': { schema: { type: 'string', format: 'binary' } } },
        },
        ...errores(401, 404),
      },
    },
  },
}
