import { useState, type FormEvent } from 'react'
import { reprogramarCita } from '@/features/citas/citas.api'
import { AL_CAMBIAR_HORARIO } from '@/features/citas/horario'
import { horarioSchema } from '@/features/citas/schemas/cita.schema'
import type { CitaDeAgenda, ValoresHorario } from '@/features/citas/types'
import { erroresDeZod, erroresDelServidor, mostrarErrores } from '@/lib/formularios'

type Campo = keyof ValoresHorario
type Errores = Partial<Record<Campo, string>>

/** Los campos del servidor se llaman igual que los del formulario. */
const CAMPOS_SERVIDOR: Record<string, Campo> = { idFisioterapeuta: 'idFisioterapeuta', fecha: 'fecha', hora: 'hora' }

/** Lógica de la ventana de reprogramar: el nuevo horario (empieza con el mismo fisioterapeuta), validación y envío. */
export function useReprogramarCita(cita: CitaDeAgenda, alReprogramar: () => void) {
  const [valores, setValores] = useState<ValoresHorario>({
    idFisioterapeuta: String(cita.idFisioterapeuta),
    fecha: '',
    hora: '',
  })
  const [errores, setErrores] = useState<Errores>({})
  const [errorServidor, setErrorServidor] = useState<string | null>(null)
  const [enviando, setEnviando] = useState(false)

  const cambiar = (campo: Campo, valor: string) => {
    setValores((actuales) => ({ ...actuales, [campo]: valor, ...AL_CAMBIAR_HORARIO[campo] }))
    setErrores((actuales) => ({ ...actuales, [campo]: undefined }))
    setErrorServidor(null)
  }

  const enviar = async (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault()
    if (enviando) return

    const validacion = horarioSchema.safeParse(valores)
    if (!validacion.success) {
      mostrarErrores(() => setErrores(erroresDeZod(validacion.error)))
      return
    }

    setEnviando(true)
    setErrorServidor(null)
    try {
      await reprogramarCita(cita.idCita, { ...valores, idFisioterapeuta: Number(valores.idFisioterapeuta) })
      alReprogramar()
    } catch (error) {
      const { porCampo, general } = erroresDelServidor(error, CAMPOS_SERVIDOR)
      mostrarErrores(() => {
        setErrores(porCampo)
        setErrorServidor(general)
      })
    } finally {
      setEnviando(false)
    }
  }

  return { valores, errores, errorServidor, enviando, cambiar, enviar }
}
