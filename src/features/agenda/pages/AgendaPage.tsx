import { useMemo } from 'react'
import { Pagina } from '@/components/layout/Pagina'
import { Alerta } from '@/components/ui/alert'
import type { CitaDeAgenda } from '@/features/citas/types'
import { ConCatalogos } from '@/features/catalogos/components/ConCatalogos'
import type { HorarioAtencion } from '@/features/catalogos/types'
import { rangoSemana } from '@/lib/fechas'
import { agruparCitas, citasDelDia, horasDeAtencion } from '../agrupar'
import { AgendaDia } from '../components/AgendaDia'
import { AgendaSemana } from '../components/AgendaSemana'
import { BarraSemana } from '../components/BarraSemana'
import { Leyenda } from '../components/Leyenda'
import { SelectorDia } from '../components/SelectorDia'
import { useAgenda, type Agenda } from '../hooks/useAgenda'

export default function AgendaPage() {
  const agenda = useAgenda()

  return (
    <Pagina
      ancho="amplio"
      titulo="Agenda"
      descripcion={rangoSemana(agenda.lunes)}
      acciones={
        <BarraSemana
          esSemanaDeHoy={agenda.esSemanaDeHoy}
          onAnterior={agenda.semanaAnterior}
          onSiguiente={agenda.semanaSiguiente}
          onHoy={agenda.irAHoy}
        />
      }
    >
      <ConCatalogos>{(catalogos) => <Calendario agenda={agenda} horarios={catalogos.horarios} />}</ConCatalogos>
    </Pagina>
  )
}

const SIN_CITAS: CitaDeAgenda[] = []

/** Calendario de la semana: completo en pantallas grandes, día por día en el celular. */
function Calendario({ agenda, horarios }: { agenda: Agenda; horarios: HorarioAtencion[] }) {
  const { dias, hoy, indiceDia, citas } = agenda
  const lista = citas.estado === 'listo' ? citas.datos : SIN_CITAS
  const porCelda = useMemo(() => agruparCitas(lista), [lista])
  const horas = horasDeAtencion(horarios)

  return (
    <div className="space-y-4">
      {citas.estado === 'error' && <Alerta>{citas.mensaje}</Alerta>}
      {citas.estado === 'cargando' && <p className="text-sm text-muted-foreground">Cargando citas…</p>}

      <div className="lg:hidden">
        <SelectorDia
          dias={dias}
          indiceElegido={indiceDia}
          hoy={hoy}
          citasPorDia={dias.map(({ fecha }) => citasDelDia(lista, fecha))}
          onElegir={agenda.elegirDia}
        />
      </div>
      <AgendaDia dia={dias[indiceDia]} horas={horas} horarios={horarios} citas={porCelda} />
      <AgendaSemana dias={dias} horas={horas} horarios={horarios} citas={porCelda} hoy={hoy} />

      <Leyenda />
    </div>
  )
}
