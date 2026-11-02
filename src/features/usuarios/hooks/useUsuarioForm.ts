import { useState, type FormEvent } from 'react'
import { erroresDeZod, erroresDelServidor, mostrarErrores, volverAlInicio } from '@/lib/formularios'
import { crearUsuario } from '../usuarios.api'
import { usuarioSchema, type UsuarioFormValues } from '../schemas/usuario.schema'
import type { UsuarioCreado } from '../types'

type Campo = keyof UsuarioFormValues
type Errores = Partial<Record<Campo, string>>

const VALORES_INICIALES: UsuarioFormValues = {
  nombres: '',
  apellidos: '',
  usuario: '',
  idRol: '',
  password: '',
  confirmacion: '',
}

/** Los campos del servidor se llaman igual que los del formulario. */
const CAMPOS_SERVIDOR = Object.fromEntries(Object.keys(VALORES_INICIALES).map((campo) => [campo, campo])) as Record<string, Campo>

/** El nombre de usuario siempre va en minúsculas y sin espacios, como lo exige el servidor. */
const LIMPIAR: Partial<Record<Campo, (valor: string) => string>> = {
  usuario: (valor) => valor.toLowerCase().replace(/\s/g, ''),
}

/** Lógica del formulario de registro de usuario: valores, validación, envío y resultado. */
export function useUsuarioForm() {
  const [valores, setValores] = useState<UsuarioFormValues>(VALORES_INICIALES)
  const [errores, setErrores] = useState<Errores>({})
  const [errorServidor, setErrorServidor] = useState<string | null>(null)
  const [enviando, setEnviando] = useState(false)
  const [registrado, setRegistrado] = useState<UsuarioCreado | null>(null)

  const cambiar = (campo: Campo, valor: string) => {
    setValores((actuales) => ({ ...actuales, [campo]: LIMPIAR[campo]?.(valor) ?? valor }))
    setErrores((actuales) => ({ ...actuales, [campo]: undefined }))
    setErrorServidor(null)
  }

  const enviar = async (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault()
    if (enviando) return

    const validacion = usuarioSchema.safeParse(valores)
    if (!validacion.success) {
      mostrarErrores(() => setErrores(erroresDeZod(validacion.error)))
      return
    }

    setEnviando(true)
    setErrorServidor(null)
    try {
      const { confirmacion: _repetida, ...solicitud } = validacion.data
      setRegistrado(await crearUsuario(solicitud))
      volverAlInicio()
    } catch (error) {
      const { porCampo, general } = erroresDelServidor(error, CAMPOS_SERVIDOR, 'usuario')
      mostrarErrores(() => {
        setErrores(porCampo)
        setErrorServidor(general)
      })
    } finally {
      setEnviando(false)
    }
  }

  const reiniciar = () => {
    setValores(VALORES_INICIALES)
    setErrores({})
    setErrorServidor(null)
    setRegistrado(null)
  }

  return { valores, errores, errorServidor, enviando, registrado, cambiar, enviar, reiniciar }
}
