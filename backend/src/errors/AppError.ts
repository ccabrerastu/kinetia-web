/** Qué campo falló y por qué (para que el formulario lo marque). */
export interface DetalleCampo {
  campo: string
  mensaje: string
}

/** Error esperado de la aplicación: lleva el código HTTP con el que se responde. */
export class AppError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly detalles?: DetalleCampo[],
  ) {
    super(message)
    this.name = 'AppError'
  }

  static badRequest(message: string) {
    return new AppError(message, 400)
  }

  /** Error 400 que además señala el campo del formulario que lo causó. */
  static campoInvalido(campo: string, mensaje: string) {
    return new AppError(mensaje, 400, [{ campo, mensaje }])
  }

  static unauthorized(message: string) {
    return new AppError(message, 401)
  }

  static forbidden(message: string) {
    return new AppError(message, 403)
  }

  static notFound(message: string) {
    return new AppError(message, 404)
  }

  static conflict(message: string) {
    return new AppError(message, 409)
  }
}
