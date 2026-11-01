import type { Request, Response } from 'express'
import { db } from '../config/db'

export async function salud(_req: Request, res: Response) {
  const baseDeDatos = await db.query('SELECT 1').then(
    () => true,
    () => false,
  )
  res.json({ ok: true, baseDeDatos })
}
