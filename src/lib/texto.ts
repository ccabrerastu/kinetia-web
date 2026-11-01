/** Deja solo los dígitos de un texto y lo corta al largo máximo. */
export const soloDigitos = (texto: string, max: number) => texto.replace(/\D/g, '').slice(0, max)

/** Fecha local de hoy como AAAA-MM-DD (formato de <input type="date">). */
export const hoyISO = () => new Date().toLocaleDateString('en-CA')

/** "Ana María López" -> "AM" (para el avatar). */
export const iniciales = (nombres: string, apellidos: string) =>
  `${nombres.trim()[0] ?? ''}${apellidos.trim()[0] ?? ''}`.toUpperCase()
