/** Piezas pequeñas para describir las rutas en OpenAPI sin repetir las mismas estructuras. */

export type Objeto = Record<string, unknown>

export const ref = (esquema: string): Objeto => ({ $ref: `#/components/schemas/${esquema}` })

export const lista = (esquema: Objeto): Objeto => ({ type: 'array', items: esquema })

const json = (esquema: Objeto): Objeto => ({ content: { 'application/json': { schema: esquema } } })

/** Respuesta correcta, con o sin cuerpo JSON. */
export const exito = (descripcion: string, esquema?: Objeto): Objeto => ({
  description: descripcion,
  ...(esquema ? json(esquema) : {}),
})

const TEXTO_ERROR: Record<number, string> = {
  400: 'Datos inválidos (el mensaje dice cuál campo)',
  401: 'Sin sesión, o la sesión venció',
  403: 'No tienes permiso para esta acción',
  404: 'No existe lo que se pide',
  409: 'Choca con el estado actual (horario lleno, dato repetido, ya canjeada...)',
}

/** Respuestas de error que puede dar una ruta, todas con el mismo formato `{ error }`. */
export const errores = (...codigos: number[]): Objeto =>
  Object.fromEntries(codigos.map((codigo) => [String(codigo), { description: TEXTO_ERROR[codigo], ...json(ref('Error')) }]))

export const parametroQuery = (name: string, description: string, schema: Objeto, required = false): Objeto => ({
  name,
  in: 'query',
  required,
  description,
  schema,
})

export const parametroRuta = (name: string, description: string): Objeto => ({
  name,
  in: 'path',
  required: true,
  description,
  schema: { type: 'integer', minimum: 1 },
})

/** La ruta pide haber iniciado sesión (botón "Authorize" con el token del login). */
export const conSesion = [{ bearerAuth: [] }]

export const cuerpoJson = (esquema: Objeto, ejemplo?: Objeto): Objeto => ({
  required: true,
  content: { 'application/json': { schema: esquema, ...(ejemplo ? { example: ejemplo } : {}) } },
})

export const fecha: Objeto = { type: 'string', format: 'date', example: '2026-11-10' }
export const id: Objeto = { type: 'integer', minimum: 1, example: 1 }
