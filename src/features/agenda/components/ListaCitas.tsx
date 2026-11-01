import { Gift } from 'lucide-react'
import type { CitaDeAgenda } from '@/features/citas/types'
import { cn } from '@/lib/utils'
import { ESTILO_ESTADO, ETIQUETA_ESTADO } from '../estados'

const etiquetaSesion = (cita: CitaDeAgenda) => (cita.esSesionGratis ? 'Gratis' : `Sesión ${cita.numeroSesion}/${cita.sesionesTotal}`)
const primerNombre = (nombreCompleto: string) => nombreCompleto.split(' ')[0]

function ItemCita({ cita }: { cita: CitaDeAgenda }) {
  const sesion = etiquetaSesion(cita)

  return (
    <li
      title={`${cita.paciente} · ${sesion} · ${cita.fisioterapeuta} · ${ETIQUETA_ESTADO[cita.estado]} · Tel. ${cita.telefono}`}
      className={cn('rounded-lg border-l-4 px-2 py-1.5 text-xs leading-tight', ESTILO_ESTADO[cita.estado])}
    >
      <p className="truncate text-[0.8rem] font-bold">{cita.paciente}</p>
      <p className="flex items-center gap-1 truncate opacity-80">
        {Boolean(cita.esSesionGratis) && <Gift className="size-3 shrink-0" aria-hidden />}
        {sesion} · {primerNombre(cita.fisioterapeuta)}
      </p>
    </li>
  )
}

interface ListaCitasProps {
  citas: CitaDeAgenda[]
  /** Cupos de ese horario; si las citas lo llenan se muestra "Lleno". */
  capacidad: number
}

/** Las citas de un mismo día y hora, una debajo de otra. */
export function ListaCitas({ citas, capacidad }: ListaCitasProps) {
  if (citas.length === 0) return null

  return (
    <div className="space-y-1.5">
      <ul className="space-y-1.5">
        {citas.map((cita) => (
          <ItemCita key={cita.idCita} cita={cita} />
        ))}
      </ul>
      {citas.length >= capacidad && (
        <p className="text-[0.7rem] font-semibold tracking-wide text-muted-foreground uppercase">Lleno</p>
      )}
    </div>
  )
}
