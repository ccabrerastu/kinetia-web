import fs from 'node:fs/promises'
import path from 'node:path'
import { LOGO_DIR } from '../config/upload'

/** Deja solo el logo recién subido: borra versiones anteriores con otra extensión (logo.png, logo.jpg...). */
export async function reemplazarLogo(archivoNuevo: string): Promise<string> {
  const archivos = await fs.readdir(LOGO_DIR)
  const anteriores = archivos.filter((archivo) => archivo.startsWith('logo.') && archivo !== archivoNuevo)
  await Promise.all(anteriores.map((archivo) => fs.rm(path.join(LOGO_DIR, archivo), { force: true })))
  return `/logo/${archivoNuevo}`
}
