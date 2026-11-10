import { Gift } from 'lucide-react'
import type { CitaDeAgenda } from '@/features/citas/types'
import { primerNombre } from '@/lib/texto'
import { cn } from '@/lib/utils'
import { ESTILO_ESTADO, ETIQUETA_ESTADO, etiquetaSesion } from '../estados'

interface ItemCitaProps {
  cita: CitaDeAgenda
  alElegir: (cita: CitaDeAgenda) => void
}

function ItemCita({ cita, alElegir }: ItemCitaProps) {
  const sesion = etiquetaSesion(cita)

  return (
    <li>
      <button
        type="button"
        onClick={() => alElegir(cita)}
        title={`${cita.paciente} · ${sesion} · ${cita.fisioterapeuta} · ${ETIQUETA_ESTADO[cita.estado]} · Tel. ${cita.telefono}`}
        className={cn(
          'block w-full rounded-lg border-l-4 px-2 py-1.5 text-left text-xs leading-tight transition-shadow hover:shadow-md',
          'focus-visible:ring-4 focus-visible:ring-ring/30 focus-visible:outline-none',
          ESTILO_ESTADO[cita.estado],
        )}
      >
        <span className="block truncate text-[0.8rem] font-bold">{cita.paciente}</span>
        <span className="flex items-center gap-1 truncate opacity-80">
          {Boolean(cita.esSesionGratis) && <Gift className="size-3 shrink-0" aria-hidden />}
          {sesion} · {primerNombre(cita.fisioterapeuta)}
        </span>
      </button>
    </li>
  )
}

interface ListaCitasProps {
  citas: CitaDeAgenda[]
  /** Se llama al tocar una cita. */
  alElegir: (cita: CitaDeAgenda) => void
  /** Cupos de ese horario; si las citas lo llenan se muestra "Lleno". */
  capacidad: number
}

/** Las citas de un mismo día y hora, una debajo de otra. */
export function ListaCitas({ citas, capacidad, alElegir }: ListaCitasProps) {
  if (citas.length === 0) return null

  return (
    <div className="space-y-1.5">
      <ul className="space-y-1.5">
        {citas.map((cita) => (
          <ItemCita key={cita.idCita} cita={cita} alElegir={alElegir} />
        ))}
      </ul>
      {citas.length >= capacidad && (
        <p className="text-[0.7rem] font-semibold tracking-wide text-muted-foreground uppercase">Lleno</p>
      )}
    </div>
  )
}
