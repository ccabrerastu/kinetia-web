import fs from 'node:fs/promises'

export function nombreOriginal(archivo: Express.Multer.File): string {
  return Buffer.from(archivo.originalname, 'latin1').toString('utf8').slice(0, 255)
}

export async function eliminarArchivo(ruta: string | undefined): Promise<void> {
  if (!ruta) return
  await fs.rm(ruta, { force: true }).catch(() => undefined)
}
