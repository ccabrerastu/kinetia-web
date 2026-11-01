import { nombreCortoDia, numeroDia } from '@/lib/fechas'
import { cn } from '@/lib/utils'
import type { DiaDeAgenda } from '../agrupar'

interface SelectorDiaProps {
  dias: DiaDeAgenda[]
  /** Posición (0 = lunes) del día elegido. */
  indiceElegido: number
  hoy: string
  /** Cantidad de citas de cada día, para marcar los días con actividad. */
  citasPorDia: number[]
  onElegir: (indice: number) => void
}

/** Los seis días de la semana como botones, para ver uno a la vez en el celular. */
export function SelectorDia({ dias, indiceElegido, hoy, citasPorDia, onElegir }: SelectorDiaProps) {
  return (
    <div className="grid grid-cols-6 gap-1.5" role="group" aria-label="Día de la semana">
      {dias.map(({ fecha }, indice) => {
        const elegido = indice === indiceElegido
        return (
          <button
            key={fecha}
            type="button"
            onClick={() => onElegir(indice)}
            aria-pressed={elegido}
            aria-current={fecha === hoy ? 'date' : undefined}
            aria-label={`${nombreCortoDia(fecha)} ${numeroDia(fecha)}, ${citasPorDia[indice]} citas`}
            className={cn(
              'relative grid min-h-16 place-items-center rounded-xl border py-2 text-center transition-colors',
              'focus-visible:ring-4 focus-visible:ring-ring/30 focus-visible:outline-none',
              elegido ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-background hover:border-brand-300',
              fecha === hoy && !elegido && 'border-brand-500',
            )}
          >
            <span className="text-[0.7rem] font-semibold tracking-wide uppercase opacity-80">{nombreCortoDia(fecha)}</span>
            <span className="text-lg leading-none font-extrabold">{numeroDia(fecha)}</span>
            <span
              aria-hidden
              className={cn('mt-0.5 size-1.5 rounded-full', citasPorDia[indice] > 0 ? (elegido ? 'bg-white' : 'bg-brand-500') : 'bg-transparent')}
            />
          </button>
        )
      })}
    </div>
  )
}
