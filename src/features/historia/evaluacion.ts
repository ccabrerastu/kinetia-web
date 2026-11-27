/**
 * La hoja de evaluación clínica que llenan los terapistas. Esta definición manda en todo: el formulario, la vista
 * en pantalla y el PDF la recorren, así que para agregar o mover un campo basta cambiarla aquí (y en el servidor).
 */

export type ClaveEvaluacion =
  | 'factoresPersonales'
  | 'condicionSalud'
  | 'factoresAmbientales'
  | 'objetivoPaciente'
  | 'analisisTarea'
  | 'facilitacion'
  | 'desempenoSensoriomotor'
  | 'controlPostural'
  | 'secuenciasMovimientos'
  | 'facilitacionManual'
  | 'facilitacionVerbal'
  | 'facilitacionAmbiental'
  | 'diagnosticoFuncional'
  | 'hipotesisTratamiento'
  | 'identificacionPotencial'
  | 'tratamiento'
  | 'reevaluacion'

/** Lo escrito en cada campo; null si no se llenó. */
export type DatosEvaluacion = Record<ClaveEvaluacion, string | null>

export interface CampoEvaluacion {
  clave: ClaveEvaluacion
  etiqueta: string
  /** Pista que se ve en el campo vacío. */
  ayuda?: string
}

/** Un bloque de la hoja: campos en columnas, o la tabla de puntos críticos (cada fila: análisis de la tarea y facilitación). */
export type GrupoEvaluacion =
  | { tipo: 'columnas'; campos: CampoEvaluacion[] }
  | { tipo: 'puntosCriticos'; filas: [CampoEvaluacion, CampoEvaluacion][] }

const campo = (clave: ClaveEvaluacion, etiqueta: string, ayuda?: string): CampoEvaluacion => ({ clave, etiqueta, ayuda })

const POSITIVO_NEGATIVO = '+ve / -ve'

/** Los bloques de la hoja, en orden. */
export const GRUPOS_EVALUACION: GrupoEvaluacion[] = [
  {
    tipo: 'columnas',
    campos: [campo('factoresPersonales', 'Factores personales'), campo('condicionSalud', 'Condición de salud'), campo('factoresAmbientales', 'Factores ambientales')],
  },
  { tipo: 'columnas', campos: [campo('objetivoPaciente', 'Objetivo del paciente')] },
  { tipo: 'columnas', campos: [campo('analisisTarea', 'Análisis de la tarea'), campo('facilitacion', 'Facilitación')] },
  {
    tipo: 'puntosCriticos',
    filas: [
      [campo('desempenoSensoriomotor', 'Desempeño sensoriomotor', POSITIVO_NEGATIVO), campo('facilitacionManual', 'Manual', POSITIVO_NEGATIVO)],
      [campo('controlPostural', 'Control postural'), campo('facilitacionVerbal', 'Verbal')],
      [campo('secuenciasMovimientos', 'Secuencias de movimientos selectivos'), campo('facilitacionAmbiental', 'Ambiental')],
    ],
  },
  {
    tipo: 'columnas',
    campos: [
      campo('diagnosticoFuncional', 'Diagnóstico funcional'),
      campo('hipotesisTratamiento', 'Hipótesis de tratamiento / de trabajo'),
      campo('identificacionPotencial', 'Identificación del potencial'),
    ],
  },
  { tipo: 'columnas', campos: [campo('tratamiento', 'Tratamiento')] },
  { tipo: 'columnas', campos: [campo('reevaluacion', 'Re-evaluación')] },
]

/** Todos los campos, en el orden de la hoja. */
export const CAMPOS_EVALUACION: CampoEvaluacion[] = GRUPOS_EVALUACION.flatMap((grupo) =>
  grupo.tipo === 'columnas' ? grupo.campos : grupo.filas.flat(),
)

/** Lo máximo que cabe en un campo (igual que en el servidor). */
export const MAX_CARACTERES_EVALUACION = 2000

/** El formulario con todos los campos vacíos. */
export const EVALUACION_VACIA = Object.fromEntries(CAMPOS_EVALUACION.map(({ clave }) => [clave, ''])) as Record<ClaveEvaluacion, string>
