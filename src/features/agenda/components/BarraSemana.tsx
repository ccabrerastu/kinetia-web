import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface BarraSemanaProps {
  esSemanaDeHoy: boolean
  onAnterior: () => void
  onSiguiente: () => void
  onHoy: () => void
}

/** Flechas para pasar a la semana anterior o siguiente, y volver a la de hoy. */
export function BarraSemana({ esSemanaDeHoy, onAnterior, onSiguiente, onHoy }: BarraSemanaProps) {
  return (
    <div className="grid grid-cols-[auto_1fr_auto] gap-2 sm:flex">
      <Button type="button" variant="outline" size="lg" className="px-3" onClick={onAnterior} aria-label="Semana anterior">
        <ChevronLeft className="size-5" aria-hidden />
      </Button>
      <Button type="button" variant="outline" size="lg" onClick={onHoy} disabled={esSemanaDeHoy}>
        Hoy
      </Button>
      <Button type="button" variant="outline" size="lg" className="px-3" onClick={onSiguiente} aria-label="Semana siguiente">
        <ChevronRight className="size-5" aria-hidden />
      </Button>
    </div>
  )
}
