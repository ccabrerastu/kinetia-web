import { capitalizar } from '@/lib/texto'

const ORDINAL_ABONO: Record<number, string> = { 2: 'segundo', 3: 'tercer' }

/** "segundo" o "tercer", según qué abono se está pagando (2 o 3). */
export const ordinalAbono = (numeroAbono: number) => ORDINAL_ABONO[numeroAbono] ?? `${numeroAbono}.º`

/** "Segundo abono", "Tercer abono"... */
export const tituloAbono = (numeroAbono: number) => `${capitalizar(ordinalAbono(numeroAbono))} abono`
