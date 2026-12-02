import { capitalizar } from '@/lib/texto'

const ORDINAL_ABONO: Record<number, string> = { 2: 'segundo', 3: 'tercer' }

export const ordinalAbono = (numeroAbono: number) => ORDINAL_ABONO[numeroAbono] ?? `${numeroAbono}.º`

export const tituloAbono = (numeroAbono: number) => `${capitalizar(ordinalAbono(numeroAbono))} abono`
