import fs from 'node:fs'
import { randomUUID } from 'node:crypto'
import path from 'node:path'
import multer from 'multer'
import { AppError } from '../errors/AppError'

const MB = 1024 * 1024

export const COMPROBANTES_DIR = path.resolve(import.meta.dirname, '../../uploads/comprobantes')
export const LOGO_DIR = path.resolve(import.meta.dirname, '../../../logo')
fs.mkdirSync(COMPROBANTES_DIR, { recursive: true })
fs.mkdirSync(LOGO_DIR, { recursive: true })

const TIPOS_COMPROBANTE = new Set(['image/jpeg', 'image/png', 'image/webp', 'application/pdf'])
const TIPOS_LOGO = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml'])

const filtrarTipos = (permitidos: Set<string>, mensaje: string): multer.Options['fileFilter'] =>
  (_req, archivo, cb) => (permitidos.has(archivo.mimetype) ? cb(null, true) : cb(AppError.badRequest(mensaje)))

/** El archivo se guarda con un nombre único (nombre de alojamiento), nunca con el que envía el cliente. */
export const subirComprobante = multer({
  storage: multer.diskStorage({
    destination: COMPROBANTES_DIR,
    filename: (_req, archivo, cb) => cb(null, `${randomUUID()}${path.extname(archivo.originalname).toLowerCase()}`),
  }),
  limits: { fileSize: 5 * MB, files: 1 },
  fileFilter: filtrarTipos(TIPOS_COMPROBANTE, 'El comprobante debe ser una imagen (JPG, PNG, WEBP) o un PDF'),
}).single('comprobante')

/** El logo siempre se llama logo.<ext> y vive en la carpeta /logo de la raíz del proyecto. */
export const subirLogo = multer({
  storage: multer.diskStorage({
    destination: LOGO_DIR,
    filename: (_req, archivo, cb) => cb(null, `logo${path.extname(archivo.originalname).toLowerCase()}`),
  }),
  limits: { fileSize: 2 * MB, files: 1 },
  fileFilter: filtrarTipos(TIPOS_LOGO, 'El logo debe ser JPG, PNG, WEBP o SVG'),
}).single('logo')
