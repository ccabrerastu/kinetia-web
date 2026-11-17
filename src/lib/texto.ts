/** Deja solo los dígitos de un texto y lo corta al largo máximo. */
export const soloDigitos = (texto: string, max: number) => texto.replace(/\D/g, '').slice(0, max)

/** Deja un monto válido mientras se escribe: dígitos y un solo punto con hasta 2 decimales. */
export function soloMonto(texto: string): string {
  const [entero, ...resto] = texto.replace(',', '.').replace(/[^\d.]/g, '').split('.')
  return resto.length > 0 ? `${entero}.${resto.join('').slice(0, 2)}` : entero
}

/** "12" -> 12; cualquier otra cosa (vacío, letras, 0, negativos) -> null. */
export function enteroPositivo(texto: string | null): number | null {
  const numero = Number(texto)
  return texto !== null && Number.isInteger(numero) && numero > 0 ? numero : null
}

/** Fecha local de hoy como AAAA-MM-DD (formato de <input type="date">). */
export const hoyISO = () => new Date().toLocaleDateString('en-CA')

/** Hora actual como "HH:MM". */
export const horaActual = () => new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })

/** "AAAA-MM-DD" -> "DD/MM/AAAA". */
export const formatearFecha = (iso: string) => iso.split('-').reverse().join('/')

/** "AAAA-MM-DD HH:MM:SS" -> "DD/MM/AAAA HH:MM". */
export const formatearFechaHora = (fechaHora: string) => `${formatearFecha(fechaHora.slice(0, 10))} ${fechaHora.slice(11, 16)}`

/** "08:00:00" -> "08:00". */
export const formatearHora = (hora: string) => hora.slice(0, 5)

const FORMATO_SOLES = new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' })

/** 450 -> "S/ 450.00". */
export const formatearSoles = (monto: number) => FORMATO_SOLES.format(monto)

/** "administrador" -> "Administrador". */
export const capitalizar = (texto: string) => texto.charAt(0).toUpperCase() + texto.slice(1)

/** "Ana María López" -> "Ana". */
export const primerNombre = (nombreCompleto: string) => nombreCompleto.trim().split(/\s+/)[0] ?? ''

/** "Ana María López" -> "AM" (para el avatar). */
export const iniciales = (nombres: string, apellidos: string) =>
  `${nombres.trim()[0] ?? ''}${apellidos.trim()[0] ?? ''}`.toUpperCase()
