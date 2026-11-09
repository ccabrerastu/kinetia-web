import { Gift, Phone } from 'lucide-react'
import { useState } from 'react'
import { Alerta } from '@/components/ui/alert'
import { Cargando } from '@/components/ui/cargando'
import { ConCatalogos } from '@/features/catalogos/components/ConCatalogos'
import type { HorarioAtencion, MotivoCancelacion } from '@/features/catalogos/types'
import type { CitaDeAgenda } from '@/features/citas/types'
import { diaDeSemana } from '@/lib/fechas'
import { formatearHora, horaActual, primerNombre } from '@/lib/texto'
import { cn } from '@/lib/utils'
import { agruparCitas, capacidadDe, citasDe, horasDeAtencion } from '../agrupar'
import { ESTILO_ESTADO, ETIQUETA_ESTADO, etiquetaSesion } from '../estados'
import { useCitasDeHoy } from '../hooks/useCitasDeHoy'
import { AccionesCita } from './AccionesCita'

interface AccionesDelDia {
  ahora: string
  motivos: MotivoCancelacion[]
  alCambiar: (aviso?: string) => void
}

function TarjetaCita({ cita, ...acciones }: { cita: CitaDeAgenda } & AccionesDelDia) {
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
      <AccionesCita cita={cita} {...acciones} />
    </li>
  )
}

interface HorasDelDiaProps extends AccionesDelDia {
  hoy: string
  citas: CitaDeAgenda[]
  horarios: HorarioAtencion[]
}

/** Cada hora de atención de hoy con sus citas debajo. */
function HorasDelDia({ hoy, citas, horarios, ...acciones }: HorasDelDiaProps) {
  const diaSemana = diaDeSemana(hoy)
  const horas = horasDeAtencion(horarios).filter((hora) => capacidadDe(horarios, diaSemana, hora) !== null)
  const porCelda = agruparCitas(citas)

  if (horas.length === 0) return <p className="text-muted-foreground">Hoy no hay atención.</p>

  return (
    <ol className="space-y-5">
      {horas.map((hora) => {
        const delHorario = citasDe(porCelda, hoy, hora)
        return (
          <li key={hora}>
            <h3 className="mb-2 text-lg font-extrabold tracking-tight">{formatearHora(hora)}</h3>
            {delHorario.length > 0 ? (
              <ul className="space-y-2">
                {delHorario.map((cita) => (
                  <TarjetaCita key={cita.idCita} cita={cita} {...acciones} />
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground/70">Sin citas</p>
            )}
          </li>
        )
      })}
    </ol>
  )
}

/** Las citas de hoy ordenadas por hora, con lo que se puede hacer con cada una. */
export function AgendaDeHoy() {
  const { hoy, citas, recargar } = useCitasDeHoy()
  const [aviso, setAviso] = useState<string>()

  const alCambiar = (mensaje?: string) => {
    setAviso(mensaje)
    recargar()
  }

  return (
    <ConCatalogos>
      {({ horarios, motivosCancelacion }) => {
        if (citas.estado === 'error') return <Alerta>{citas.mensaje}</Alerta>
        if (citas.estado !== 'listo') return <Cargando texto="Cargando citas…" />
        return (
          <div className="space-y-4">
            {aviso && <Alerta tono="exito">{aviso}</Alerta>}
            <HorasDelDia
              hoy={hoy}
              citas={citas.datos}
              horarios={horarios}
              ahora={horaActual()}
              motivos={motivosCancelacion}
              alCambiar={alCambiar}
            />
          </div>
        )
      }}
    </ConCatalogos>
  )
}
