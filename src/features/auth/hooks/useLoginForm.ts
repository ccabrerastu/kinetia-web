import { useState, type ChangeEvent, type FormEvent } from 'react'
import { ApiError } from '@/lib/api'
import { useAuth } from '../context/auth-context'
import { loginSchema, type LoginValues } from '../schemas/login.schema'

type Errores = Partial<Record<keyof LoginValues, string>>

/** Lógica del formulario de ingreso: valores, validación, envío y errores. */
export function useLoginForm() {
  const { iniciarSesion } = useAuth()
  const [valores, setValores] = useState<LoginValues>({ usuario: '', password: '' })
  const [errores, setErrores] = useState<Errores>({})
  const [errorServidor, setErrorServidor] = useState<string | null>(null)
  const [enviando, setEnviando] = useState(false)

  const actualizar = (campo: keyof LoginValues) => (evento: ChangeEvent<HTMLInputElement>) => {
    setValores((actuales) => ({ ...actuales, [campo]: evento.target.value }))
    setErrores((actuales) => ({ ...actuales, [campo]: undefined }))
    setErrorServidor(null)
  }

  const enviar = async (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault()
    if (enviando) return

    const validacion = loginSchema.safeParse(valores)
    if (!validacion.success) {
      const campos = validacion.error.flatten().fieldErrors
      setErrores({ usuario: campos.usuario?.[0], password: campos.password?.[0] })
      return
    }

    setEnviando(true)
    setErrorServidor(null)
    try {
      await iniciarSesion(validacion.data)
    } catch (error) {
      setErrorServidor(error instanceof ApiError ? error.message : 'Ocurrió un error inesperado. Inténtalo de nuevo.')
      setEnviando(false)
    }
  }

  return { valores, errores, errorServidor, enviando, actualizar, enviar }
}
