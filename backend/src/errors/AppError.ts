/** Error esperado de la aplicación: lleva el código HTTP con el que se responde. */
export class AppError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message)
    this.name = 'AppError'
  }

  static badRequest(message: string) {
    return new AppError(message, 400)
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
