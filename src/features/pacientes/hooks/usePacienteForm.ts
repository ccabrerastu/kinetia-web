import { useState, type FormEvent } from 'react'
import { ApiError } from '@/lib/api'
import { soloDigitos } from '@/lib/texto'
import { registrarPaciente } from '../pacientes.api'
import { pacienteSchema, type PacienteFormValues } from '../schemas/paciente.schema'
import type { Paciente } from '../types'

type Campo = keyof PacienteFormValues
type Errores = Partial<Record<Campo, string>>

const VALORES_INICIALES: PacienteFormValues = {
  nombres: '',
  apellidos: '',
  dni: '',
  fechaNacimiento: '',
  telefono: '',
  genero: '',
  idCanalCaptacion: '',
}

const CAMPOS = Object.keys(VALORES_INICIALES) as Campo[]

/** Lo que se acepta al escribir en cada campo (el DNI y el teléfono solo admiten dígitos). */
const LIMPIAR: Partial<Record<Campo, (valor: string) => string>> = {
  dni: (valor) => soloDigitos(valor, 15),
  telefono: (valor) => soloDigitos(valor, 15),
}

/** Lógica del formulario de registro de paciente: valores, validación, envío y resultado. */
export function usePacienteForm() {
  const [valores, setValores] = useState<PacienteFormValues>(VALORES_INICIALES)
  const [errores, setErrores] = useState<Errores>({})
  const [errorServidor, setErrorServidor] = useState<string | null>(null)
  const [enviando, setEnviando] = useState(false)
  const [registrado, setRegistrado] = useState<Paciente | null>(null)

  const cambiar = (campo: Campo, valor: string) => {
    setValores((actuales) => ({ ...actuales, [campo]: LIMPIAR[campo]?.(valor) ?? valor }))
    setErrores((actuales) => ({ ...actuales, [campo]: undefined }))
    setErrorServidor(null)
  }

  const enviar = async (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault()
    if (enviando) return

    const validacion = pacienteSchema.safeParse(valores)
    if (!validacion.success) {
      const campos = validacion.error.flatten().fieldErrors
      setErrores(Object.fromEntries(CAMPOS.map((campo) => [campo, campos[campo]?.[0]])))
      return
    }

    setEnviando(true)
    setErrorServidor(null)
    try {
      const paciente = await registrarPaciente(validacion.data)
      setRegistrado(paciente)
    } catch (error) {
      manejarError(error)
    } finally {
      setEnviando(false)
    }
  }

  /** Los errores que el servidor asocia a un campo se muestran bajo ese campo; el resto, en una alerta. */
  const manejarError = (error: unknown) => {
    if (!(error instanceof ApiError)) {
      setErrorServidor('Ocurrió un error inesperado. Inténtalo de nuevo.')
      return
    }
    const porCampo: Errores = {}
    for (const { campo, mensaje } of error.detalles) {
      if (CAMPOS.includes(campo as Campo)) porCampo[campo as Campo] ??= mensaje
    }
    if (error.status === 409) porCampo.dni = error.message

    if (Object.keys(porCampo).length > 0) setErrores(porCampo)
    else setErrorServidor(error.message)
  }

  const reiniciar = () => {
    setValores(VALORES_INICIALES)
    setErrores({})
    setErrorServidor(null)
    setRegistrado(null)
  }

  return { valores, errores, errorServidor, enviando, registrado, cambiar, enviar, reiniciar }
}
