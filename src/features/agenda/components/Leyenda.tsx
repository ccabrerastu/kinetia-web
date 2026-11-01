import { cn } from '@/lib/utils'
import { ESTILO_ESTADO, ETIQUETA_ESTADO } from '../estados'

/** Qué significa cada color de las citas. */
export function Leyenda() {
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-2 text-sm text-muted-foreground" aria-label="Colores de las citas">
      {(Object.keys(ETIQUETA_ESTADO) as (keyof typeof ETIQUETA_ESTADO)[]).map((estado) => (
        <li key={estado} className="flex items-center gap-2">
          <span className={cn('size-3.5 rounded-sm border-l-4', ESTILO_ESTADO[estado])} aria-hidden />
          {ETIQUETA_ESTADO[estado]}
        </li>
      ))}
    </ul>
  )
}
