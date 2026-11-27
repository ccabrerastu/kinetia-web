import { z } from 'zod'

/** Los campos de la evaluación clínica, en el orden de la hoja. Cada uno es texto libre. */
export const CAMPOS_EVALUACION = [
  'factoresPersonales',
  'condicionSalud',
  'factoresAmbientales',
  'objetivoPaciente',
  'analisisTarea',
  'facilitacion',
  'desempenoSensoriomotor',
  'controlPostural',
  'secuenciasMovimientos',
  'facilitacionManual',
  'facilitacionVerbal',
  'facilitacionAmbiental',
  'diagnosticoFuncional',
  'hipotesisTratamiento',
  'identificacionPotencial',
  'tratamiento',
  'reevaluacion',
] as const

export type CampoEvaluacion = (typeof CAMPOS_EVALUACION)[number]

const MAX_CARACTERES_CAMPO = 2000

/** Texto libre: sin espacios sobrantes, y vacío o en blanco queda sin llenar (null). */
const textoLibre = z
  .string({ error: 'Debe ser texto' })
  .trim()
  .max(MAX_CARACTERES_CAMPO, `Admite hasta ${MAX_CARACTERES_CAMPO} caracteres`)
  .nullish()
  .transform((texto) => texto || null)

/** La evaluación completa: lo que no se envía queda sin llenar. */
export const evaluacionSchema = z.object(Object.fromEntries(CAMPOS_EVALUACION.map((campo) => [campo, textoLibre])) as Record<CampoEvaluacion, typeof textoLibre>)

export type EvaluacionDto = z.infer<typeof evaluacionSchema>
