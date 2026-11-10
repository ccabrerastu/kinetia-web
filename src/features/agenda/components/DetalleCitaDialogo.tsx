import { Dialogo } from '@/components/ui/dialog'
import type { Catalogos } from '@/features/catalogos/types'
import type { CitaDeAgenda } from '@/features/citas/types'
import { fechaLarga } from '@/lib/fechas'
import { formatearHora } from '@/lib/texto'
import { TarjetaCita } from './TarjetaCita'

interface DetalleCitaDialogoProps {
  /** La cita elegida en el calendario; null mientras no hay ninguna. */
  cita: CitaDeAgenda | null
  catalogos: Catalogos
  alCerrar: () => void
  /** Se llama tras cambiar la cita (reprogramar, cancelar o marcar asistencia). */
  alCambiar: (aviso?: string) => void
}

/** Los datos de una cita del calendario y sus acciones, en una ventana (en el celular ocupa casi todo el ancho). */
export function DetalleCitaDialogo({ cita, catalogos, alCerrar, alCambiar }: DetalleCitaDialogoProps) {
  if (!cita) return null

  return (
    <Dialogo
      open
      onOpenChange={(abierto) => !abierto && alCerrar()}
      titulo="Cita"
      descripcion={`${fechaLarga(cita.fecha)} · ${formatearHora(cita.hora)}`}
    >
      <ul>
        <TarjetaCita cita={cita} catalogos={catalogos} alCambiar={alCambiar} />
      </ul>
    </Dialogo>
  )
}
