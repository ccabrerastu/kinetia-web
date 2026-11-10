import { Alerta } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Dialogo } from '@/components/ui/dialog'
import { SeleccionHorario } from '@/features/citas/components/SeleccionHorario'
import type { Catalogos } from '@/features/catalogos/types'
import type { CitaDeAgenda } from '@/features/citas/types'
import { formatearFecha, formatearHora } from '@/lib/texto'
import { useReprogramarCita } from '../hooks/useReprogramarCita'

interface ReprogramarCitaDialogoProps {
  cita: CitaDeAgenda
  catalogos: Catalogos
  open: boolean
  onOpenChange: (abierto: boolean) => void
  /** Se llama cuando la cita ya quedó en su nuevo horario. */
  alReprogramar: () => void
}

export function ReprogramarCitaDialogo({ cita, catalogos, open, onOpenChange, alReprogramar }: ReprogramarCitaDialogoProps) {
  return (
    <Dialogo
      open={open}
      onOpenChange={onOpenChange}
      titulo="Reprogramar cita"
      descripcion={`${cita.paciente} · ${formatearFecha(cita.fecha)} a las ${formatearHora(cita.hora)}. Elige el nuevo horario: la sesión no se descuenta.`}
    >
      <Formulario
        cita={cita}
        catalogos={catalogos}
        alCerrar={() => onOpenChange(false)}
        alReprogramar={alReprogramar}
      />
    </Dialogo>
  )
}

interface FormularioProps {
  cita: CitaDeAgenda
  catalogos: Catalogos
  alCerrar: () => void
  alReprogramar: () => void
}

/** Se monta solo mientras la ventana está abierta, así cada vez que se abre empieza vacío. */
function Formulario({ cita, catalogos, alCerrar, alReprogramar }: FormularioProps) {
  const { valores, errores, errorServidor, enviando, cambiar, enviar } = useReprogramarCita(cita, () => {
    alCerrar()
    alReprogramar()
  })

  return (
    <form onSubmit={enviar} noValidate className="space-y-5">
      <SeleccionHorario
        catalogos={catalogos}
        valores={valores}
        errores={errores}
        onCambiar={cambiar}
        disabled={enviando}
      />
      {errorServidor && <Alerta>{errorServidor}</Alerta>}
      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Button type="button" variant="outline" onClick={alCerrar} disabled={enviando}>
          Volver
        </Button>
        <Button type="submit" loading={enviando}>
          Reprogramar
        </Button>
      </div>
    </form>
  )
}
