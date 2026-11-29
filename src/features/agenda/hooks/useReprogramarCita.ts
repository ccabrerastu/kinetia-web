import { useState, type FormEvent } from 'react'
import { reprogramarCita } from '@/features/citas/citas.api'
import { AL_CAMBIAR_HORARIO } from '@/features/citas/horario'
import { horarioSchema } from '@/features/citas/schemas/cita.schema'
import type { CitaDeAgenda, ValoresHorario } from '@/features/citas/types'
import { erroresDeZod, erroresDelServidor, mostrarErrores } from '@/lib/formularios'

type Campo = keyof ValoresHorario | 'motivo'
type Errores = Partial<Record<Campo, string>>

/** Cómo se llaman en el servidor los campos que pueden venir con error. */
const CAMPOS_SERVIDOR: Record<string, Campo> = { idFisioterapeuta: 'idFisioterapeuta', fecha: 'fecha', hora: 'hora', idMotivoCancelacion: 'motivo' }

/** Lógica de la ventana de reprogramar: el motivo y el nuevo horario (empieza con el mismo fisioterapeuta), validación y envío. */
export function useReprogramarCita(cita: CitaDeAgenda, alReprogramar: () => void) {
  const [valores, setValores] = useState<ValoresHorario>({
    idFisioterapeuta: String(cita.idFisioterapeuta),
    fecha: '',
    hora: '',
  })
  const [motivo, setMotivo] = useState('')
  const [errores, setErrores] = useState<Errores>({})
  const [errorServidor, setErrorServidor] = useState<string | null>(null)
  const [enviando, setEnviando] = useState(false)

  const cambiar = (campo: keyof ValoresHorario, valor: string) => {
    setValores((actuales) => ({ ...actuales, [campo]: valor, ...AL_CAMBIAR_HORARIO[campo] }))
    setErrores((actuales) => ({ ...actuales, [campo]: undefined }))
    setErrorServidor(null)
  }

  const cambiarMotivo = (valor: string) => {
    setMotivo(valor)
    setErrores((actuales) => ({ ...actuales, motivo: undefined }))
    setErrorServidor(null)
  }

  const enviar = async (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault()
    if (enviando) return

    const validacion = horarioSchema.safeParse(valores)
    if (!validacion.success || !motivo) {
      mostrarErrores(() => setErrores({ ...(validacion.success ? {} : erroresDeZod<Campo>(validacion.error)), ...(motivo ? {} : { motivo: 'Selecciona el motivo' }) }))
      return
    }

    setEnviando(true)
    setErrorServidor(null)
    try {
      await reprogramarCita(cita.idCita, { ...valores, idFisioterapeuta: Number(valores.idFisioterapeuta), idMotivoCancelacion: Number(motivo) })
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

  return { motivo, valores, errores, errorServidor, enviando, cambiar, cambiarMotivo, enviar }
}
