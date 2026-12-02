import { randomUUID } from 'node:crypto'
import type { Db } from '../config/db'

export const codigoTemporal = () => randomUUID().replaceAll('-', '').slice(0, 10)

interface DatosCodigo {
  tabla: string
  columnaId: string
  prefijo: string
  id: number
}

export async function asignarCodigo(tx: Db, { tabla, columnaId, prefijo, id }: DatosCodigo): Promise<void> {
  await tx.query(`UPDATE ?? SET codigo = CONCAT(?, LPAD(??, 4, '0')) WHERE ?? = ?`, [
    tabla,
    prefijo,
    columnaId,
    columnaId,
    id,
  ])
}
