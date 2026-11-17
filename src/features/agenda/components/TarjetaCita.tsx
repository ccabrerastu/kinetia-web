import { Gift, Phone } from 'lucide-react'
import type { Catalogos } from '@/features/catalogos/types'
import type { CitaDeAgenda } from '@/features/citas/types'
import { primerNombre } from '@/lib/texto'
import { cn } from '@/lib/utils'
import { ESTILO_ESTADO, ETIQUETA_ESTADO, etiquetaSesion } from '../estados'
import { AccionesCita } from './AccionesCita'

interface TarjetaCitaProps {
  cita: CitaDeAgenda
  catalogos: Catalogos
  /** Se llama tras cambiar la cita; `aviso` trae un mensaje para mostrar (ej. sesión gratis ganada). */
  alCambiar: (aviso?: string) => void
}

/** Una cita con todos sus datos y lo que se puede hacer con ella. Va dentro de una lista (`ul`). */
export function TarjetaCita({ cita, catalogos, alCambiar }: TarjetaCitaProps) {
  return (
    <li className={cn('rounded-xl border-l-4 px-4 py-3', ESTILO_ESTADO[cita.estado])}>
      <div className="flex items-start justify-between gap-3">
        <p className="min-w-0 font-bold">{cita.paciente}</p>
        <span className="shrink-0 text-xs font-semibold opacity-80">{ETIQUETA_ESTADO[cita.estado]}</span>
      </div>
      <p className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-sm opacity-80">
        <span className="flex items-center gap-1">
          {Boolean(cita.esSesionGratis) && <Gift className="size-3.5" aria-hidden />}
          {etiquetaSesion(cita)}
        </span>
        <span>{primerNombre(cita.fisioterapeuta)}</span>
        <span className="flex items-center gap-1">
          <Phone className="size-3.5" aria-hidden />
          {cita.telefono}
        </span>
      </p>
      {cita.observacionSesion && (
        <p className="mt-2 text-sm whitespace-pre-line opacity-90">
          <span className="font-semibold">Observaciones: </span>
          {cita.observacionSesion}
        </p>
      )}
      <AccionesCita cita={cita} catalogos={catalogos} alCambiar={alCambiar} />
    </li>
  )
}
