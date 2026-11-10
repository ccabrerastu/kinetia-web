import { useState } from 'react'
import { Alerta } from '@/components/ui/alert'
import { Cargando } from '@/components/ui/cargando'
import { ConCatalogos } from '@/features/catalogos/components/ConCatalogos'
import type { Catalogos } from '@/features/catalogos/types'
import type { CitaDeAgenda } from '@/features/citas/types'
import { diaDeSemana } from '@/lib/fechas'
import { formatearHora } from '@/lib/texto'
import { agruparCitas, capacidadDe, citasDe, horasDeAtencion } from '../agrupar'
import { useCitasDeHoy } from '../hooks/useCitasDeHoy'
import { TarjetaCita } from './TarjetaCita'

/** Desde esta hora ("HH:MM") las citas son del turno de la tarde. */
const MEDIODIA = '12:00'

interface HorasDelDiaProps {
  hoy: string
  citas: CitaDeAgenda[]
  catalogos: Catalogos
  alCambiar: (aviso?: string) => void
}

/** Cada hora de atención de hoy con sus citas debajo. */
function HorasDelDia({ hoy, citas, ...acciones }: HorasDelDiaProps) {
  const { horarios } = acciones.catalogos
  const diaSemana = diaDeSemana(hoy)
  const horas = horasDeAtencion(horarios).filter((hora) => capacidadDe(horarios, diaSemana, hora) !== null)
  const porCelda = agruparCitas(citas)

  if (horas.length === 0) return <p className="text-muted-foreground">Hoy no hay atención.</p>

  const mañana = horas.filter((hora) => hora < MEDIODIA)
  const tarde = horas.filter((hora) => hora >= MEDIODIA)

  const columna = (titulo: string, delTurno: string[]) =>
    delTurno.length > 0 && (
      <div>
        <h3 className="mb-3 text-sm font-bold tracking-wide text-muted-foreground uppercase">{titulo}</h3>
        <ol className="space-y-5">
          {delTurno.map((hora) => {
            const delHorario = citasDe(porCelda, hoy, hora)
            return (
              <li key={hora}>
                <h4 className="mb-2 text-lg font-extrabold tracking-tight">{formatearHora(hora)}</h4>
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
      </div>
    )

  return (
    <div className="grid gap-x-8 gap-y-8 md:grid-cols-2">
      {columna('Mañana', mañana)}
      {columna('Tarde', tarde)}
    </div>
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
      {(catalogos) => {
        if (citas.estado === 'error') return <Alerta>{citas.mensaje}</Alerta>
        if (citas.estado !== 'listo') return <Cargando texto="Cargando citas…" />
        return (
          <div className="space-y-4">
            {aviso && <Alerta tono="exito">{aviso}</Alerta>}
            <HorasDelDia hoy={hoy} citas={citas.datos} catalogos={catalogos} alCambiar={alCambiar} />
          </div>
        )
      }}
    </ConCatalogos>
  )
}
