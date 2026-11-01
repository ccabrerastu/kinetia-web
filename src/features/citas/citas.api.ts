import { apiFetch } from '@/lib/api'
import type { Cupo } from './types'

export const obtenerCupos = (fecha: string) => apiFetch<Cupo[]>(`/citas/cupos?fecha=${fecha}`)
