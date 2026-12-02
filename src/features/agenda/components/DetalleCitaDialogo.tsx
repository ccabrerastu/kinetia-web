import { Dialogo } from '@/components/ui/dialog'
import type { Catalogos } from '@/features/catalogos/types'
import type { CitaDeAgenda } from '@/features/citas/types'
import { fechaLarga } from '@/lib/fechas'
import { formatearHora } from '@/lib/texto'
import { TarjetaCita } from './TarjetaCita'

interface DetalleCitaDialogoProps {
  cita: CitaDeAgenda | null
  catalogos: Catalogos
  alCerrar: () => void
  alCambiar: (aviso?: string) => void
}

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
