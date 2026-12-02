export interface DetalleCampo {
  campo: string
  mensaje: string
}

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
