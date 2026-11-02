import { useState, type FormEvent } from 'react'
import { erroresDeZod, erroresDelServidor, mostrarErrores } from '@/lib/formularios'
import { cambiarContrasena } from '../cuenta.api'
import { contrasenaSchema, type ContrasenaFormValues } from '../schemas/contrasena.schema'

type Campo = keyof ContrasenaFormValues
type Errores = Partial<Record<Campo, string>>

const VALORES_INICIALES: ContrasenaFormValues = { contrasenaActual: '', contrasenaNueva: '', confirmacion: '' }

/** Cómo se llaman en el servidor los campos que pueden venir con error. */
const CAMPOS_SERVIDOR: Record<string, Campo> = {
  contrasenaActual: 'contrasenaActual',
  contrasenaNueva: 'contrasenaNueva',
}

/** Lógica de la ventana de cambio de contraseña: valores, validación, envío y resultado. */
export function useCambiarContrasena() {
  const [valores, setValores] = useState<ContrasenaFormValues>(VALORES_INICIALES)
  const [errores, setErrores] = useState<Errores>({})
  const [errorServidor, setErrorServidor] = useState<string | null>(null)
  const [enviando, setEnviando] = useState(false)
  const [actualizada, setActualizada] = useState(false)

  const cambiar = (campo: Campo, valor: string) => {
    setValores((actuales) => ({ ...actuales, [campo]: valor }))
    setErrores((actuales) => ({ ...actuales, [campo]: undefined }))
    setErrorServidor(null)
  }

  const enviar = async (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault()
    if (enviando) return

    const validacion = contrasenaSchema.safeParse(valores)
    if (!validacion.success) {
      mostrarErrores(() => setErrores(erroresDeZod(validacion.error)))
      return
    }

    setEnviando(true)
    setErrorServidor(null)
    try {
      await cambiarContrasena({ contrasenaActual: valores.contrasenaActual, contrasenaNueva: valores.contrasenaNueva })
      setActualizada(true)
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

  return { valores, errores, errorServidor, enviando, actualizada, cambiar, enviar }
}
