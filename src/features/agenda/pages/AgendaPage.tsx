import { useMemo, useState } from 'react'
import { Pagina } from '@/components/layout/Pagina'
import { Alerta } from '@/components/ui/alert'
import type { CitaDeAgenda } from '@/features/citas/types'
import { ConCatalogos } from '@/features/catalogos/components/ConCatalogos'
import type { Catalogos } from '@/features/catalogos/types'
import { rangoSemana } from '@/lib/fechas'
import { agruparCitas, citasDelDia, horasDeAtencion } from '../agrupar'
import { AgendaDia } from '../components/AgendaDia'
import { AgendaSemana } from '../components/AgendaSemana'
import { BarraSemana } from '../components/BarraSemana'
import { DetalleCitaDialogo } from '../components/DetalleCitaDialogo'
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
      <ConCatalogos>{(catalogos) => <Calendario agenda={agenda} catalogos={catalogos} />}</ConCatalogos>
    </Pagina>
  )
}

const SIN_CITAS: CitaDeAgenda[] = []

/** Calendario de la semana: completo en pantallas grandes, día por día en el celular. */
function Calendario({ agenda, catalogos }: { agenda: Agenda; catalogos: Catalogos }) {
  const { dias, hoy, indiceDia, citas } = agenda
  const { horarios } = catalogos
  const [citaElegida, setCitaElegida] = useState<CitaDeAgenda | null>(null)
  const [aviso, setAviso] = useState<string>()
  const lista = citas.estado === 'listo' ? citas.datos : SIN_CITAS
  const porCelda = useMemo(() => agruparCitas(lista), [lista])
  const horas = horasDeAtencion(horarios)

  return (
    <div className="space-y-4">
      {aviso && <Alerta tono="exito">{aviso}</Alerta>}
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
      <AgendaDia dia={dias[indiceDia]} horas={horas} horarios={horarios} citas={porCelda} alElegirCita={setCitaElegida} />
      <AgendaSemana dias={dias} horas={horas} horarios={horarios} citas={porCelda} hoy={hoy} alElegirCita={setCitaElegida} />

      <Leyenda />

      <DetalleCitaDialogo
        cita={citaElegida}
        catalogos={catalogos}
        alCerrar={() => setCitaElegida(null)}
        alCambiar={(mensaje) => {
          setCitaElegida(null)
          setAviso(mensaje)
          agenda.recargar()
        }}
      />
    </div>
  )
}
