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

export type DatosEvaluacion = Record<ClaveEvaluacion, string | null>

export interface CampoEvaluacion {
  clave: ClaveEvaluacion
  etiqueta: string
  ayuda?: string
}

export type GrupoEvaluacion =
  | { tipo: 'columnas'; campos: CampoEvaluacion[] }
  | { tipo: 'puntosCriticos'; filas: [CampoEvaluacion, CampoEvaluacion][] }

const campo = (clave: ClaveEvaluacion, etiqueta: string, ayuda?: string): CampoEvaluacion => ({ clave, etiqueta, ayuda })

const POSITIVO_NEGATIVO = '+ve / -ve'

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

export const CAMPOS_EVALUACION: CampoEvaluacion[] = GRUPOS_EVALUACION.flatMap((grupo) =>
  grupo.tipo === 'columnas' ? grupo.campos : grupo.filas.flat(),
)

export const MAX_CARACTERES_EVALUACION = 2000

export const EVALUACION_VACIA = Object.fromEntries(CAMPOS_EVALUACION.map(({ clave }) => [clave, ''])) as Record<ClaveEvaluacion, string>
