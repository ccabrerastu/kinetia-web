export const soloDigitos = (texto: string, max: number) => texto.replace(/\D/g, '').slice(0, max)

export function soloMonto(texto: string): string {
  const [entero, ...resto] = texto.replace(',', '.').replace(/[^\d.]/g, '').split('.')
  return resto.length > 0 ? `${entero}.${resto.join('').slice(0, 2)}` : entero
}

export function enteroPositivo(texto: string | null): number | null {
  const numero = Number(texto)
  return texto !== null && Number.isInteger(numero) && numero > 0 ? numero : null
}

export const hoyISO = () => new Date().toLocaleDateString('en-CA')

export const horaActual = () => new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })

export const formatearFecha = (iso: string) => iso.split('-').reverse().join('/')

export const formatearFechaHora = (fechaHora: string) => `${formatearFecha(fechaHora.slice(0, 10))} ${fechaHora.slice(11, 16)}`

export const formatearHora = (hora: string) => hora.slice(0, 5)

const FORMATO_SOLES = new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' })

export const formatearSoles = (monto: number) => FORMATO_SOLES.format(monto)

export const capitalizar = (texto: string) => texto.charAt(0).toUpperCase() + texto.slice(1)

export const primerNombre = (nombreCompleto: string) => nombreCompleto.trim().split(/\s+/)[0] ?? ''

export const iniciales = (nombres: string, apellidos: string) =>
  `${nombres.trim()[0] ?? ''}${apellidos.trim()[0] ?? ''}`.toUpperCase()
