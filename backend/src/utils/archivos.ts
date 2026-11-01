import fs from 'node:fs/promises'

/** multer entrega el nombre original en latin1; lo devolvemos a UTF-8 para conservar tildes y ñ. */
export function nombreOriginal(archivo: Express.Multer.File): string {
  return Buffer.from(archivo.originalname, 'latin1').toString('utf8').slice(0, 255)
}

/** Borra un archivo subido (p. ej. si la operación falló). Nunca lanza error. */
export async function eliminarArchivo(ruta: string | undefined): Promise<void> {
  if (!ruta) return
  await fs.rm(ruta, { force: true }).catch(() => undefined)
}
