import { useState, type FormEvent } from 'react'
import { erroresDeZod, erroresDelServidor, mostrarErrores } from '@/lib/formularios'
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

/** Los campos del servidor se llaman igual que los del formulario. */
const CAMPOS_SERVIDOR = Object.fromEntries(Object.keys(VALORES_INICIALES).map((campo) => [campo, campo])) as Record<
  string,
  Campo
>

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
      mostrarErrores(() => setErrores(erroresDeZod(validacion.error)))
      return
    }

    setEnviando(true)
    setErrorServidor(null)
    try {
      setRegistrado(await registrarPaciente(validacion.data))
    } catch (error) {
      const { porCampo, general } = erroresDelServidor(error, CAMPOS_SERVIDOR, 'dni')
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
