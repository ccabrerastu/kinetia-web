import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'
import { GRUPOS_EVALUACION, type CampoEvaluacion } from '../evaluacion'

/** Columnas según cuántos campos tiene el bloque (en el celular siempre es una). */
const COLUMNAS: Record<number, string> = { 1: '', 2: 'sm:grid-cols-2', 3: 'lg:grid-cols-3' }

interface RejillaEvaluacionProps {
  /** Cómo se dibuja cada campo: de solo lectura o como campo de texto para editar. */
  renderCampo: (campo: CampoEvaluacion) => ReactNode
}

/** La hoja de evaluación con su distribución (la misma para ver y para editar). */
export function RejillaEvaluacion({ renderCampo }: RejillaEvaluacionProps) {
  return (
    <div className="space-y-5">
      {GRUPOS_EVALUACION.map((grupo, indice) =>
        grupo.tipo === 'columnas' ? (
          <div key={indice} className={cn('grid gap-4', COLUMNAS[grupo.campos.length])}>
            {grupo.campos.map((campo) => (
              <div key={campo.clave}>{renderCampo(campo)}</div>
            ))}
          </div>
        ) : (
          <div key={indice} className="space-y-3">
            <p className="text-sm font-bold text-brand-700">Puntos críticos</p>
            <div className="grid gap-4 sm:grid-cols-2">
              {grupo.filas.flat().map((campo) => (
                <div key={campo.clave}>{renderCampo(campo)}</div>
              ))}
            </div>
          </div>
        ),
      )}
    </div>
  )
}
