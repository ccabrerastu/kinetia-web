import { useState, type FormEvent } from 'react'
import type { Paciente } from '@/features/pacientes/types'
import { erroresDeZod, erroresDelServidor, mostrarErrores, volverAlInicio } from '@/lib/formularios'
import { agendarCita } from '../citas.api'
import { AL_CAMBIAR_HORARIO } from '../horario'
import { citaSchema, FALTA_FUENTE, type CitaEntrada } from '../schemas/cita.schema'
import type { CitaAgendada, ValoresHorario } from '../types'
import { useOpcionesCita } from './useOpcionesCita'

type Campo = keyof CitaEntrada
type Errores = Partial<Record<Campo, string>>

const SIN_PAGO = 'Registra su pago para poder agendar la cita.'

const HORARIO_INICIAL: ValoresHorario = { idFisioterapeuta: '', fecha: '', hora: '' }

/** Cómo se llaman en el servidor los campos que pueden venir con error. */
const CAMPOS_SERVIDOR: Record<string, Campo> = {
  idVenta: 'fuente',
  idSesionGratis: 'fuente',
  idFisioterapeuta: 'idFisioterapeuta',
  fecha: 'fecha',
  hora: 'hora',
}

/** Lógica del formulario de citas: paciente, qué sesión usa, horario, validación, envío y resultado. */
export function useCitaForm() {
  const [valores, setValores] = useState<ValoresHorario>(HORARIO_INICIAL)
  const [errores, setErrores] = useState<Errores>({})
  const [paciente, setPaciente] = useState<Paciente | null>(null)
  const [fuenteElegida, setFuenteElegida] = useState<string | null>(null)
  const [errorServidor, setErrorServidor] = useState<string | null>(null)
  const [enviando, setEnviando] = useState(false)
  const [agendada, setAgendada] = useState<CitaAgendada | null>(null)

  const opciones = useOpcionesCita(paciente?.idPaciente ?? null)
  const disponibles = opciones.estado === 'listo' ? opciones.datos.filter((opcion) => !opcion.bloqueada) : []
  // Si el paciente solo puede usar una opción, ya queda elegida: un toque menos.
  const fuente = fuenteElegida ?? (disponibles.length === 1 ? disponibles[0].clave : null)
  const opcionElegida = opciones.estado === 'listo' ? opciones.datos.find((opcion) => opcion.clave === fuente) : undefined

  const limpiarError = (campo: Campo) => {
    setErrores((actuales) => ({ ...actuales, [campo]: undefined }))
    setErrorServidor(null)
  }

  const cambiar = (campo: keyof ValoresHorario, valor: string) => {
    setValores((actuales) => ({ ...actuales, [campo]: valor, ...AL_CAMBIAR_HORARIO[campo] }))
    limpiarError(campo)
  }

  const elegirFuente = (clave: string) => {
    setFuenteElegida(clave)
    limpiarError('fuente')
  }

  /** Cambiar de paciente deja sin efecto la sesión elegida (y su aviso de error), que era de otra persona. */
  const elegirPaciente = (elegido: Paciente) => {
    setPaciente(elegido)
    setFuenteElegida(null)
    limpiarError('idPaciente')
    limpiarError('fuente')
  }

  const quitarPaciente = () => {
    setPaciente(null)
    setFuenteElegida(null)
    limpiarError('fuente')
  }

  const enviar = async (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault()
    if (enviando) return

    const entrada: CitaEntrada = { idPaciente: paciente ? String(paciente.idPaciente) : '', fuente: fuente ?? '', ...valores }
    const validacion = citaSchema.safeParse(entrada)
    if (!validacion.success || !opcionElegida) {
      // Sin ninguna sesión que usar, lo que falta no es elegir sino pagar.
      const sinPago = opciones.estado === 'listo' && opciones.datos.length === 0
      const faltaFuente = { fuente: sinPago ? SIN_PAGO : FALTA_FUENTE }
      mostrarErrores(() =>
        setErrores(validacion.success ? faltaFuente : { ...erroresDeZod(validacion.error), ...(!fuente && paciente ? faltaFuente : {}) }),
      )
      return
    }

    setEnviando(true)
    setErrorServidor(null)
    try {
      setAgendada(
        await agendarCita({
          ...opcionElegida.origen,
          idFisioterapeuta: Number(valores.idFisioterapeuta),
          fecha: valores.fecha,
          hora: valores.hora,
        }),
      )
      volverAlInicio()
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

  const reiniciar = () => {
    setValores(HORARIO_INICIAL)
    setErrores({})
    setPaciente(null)
    setFuenteElegida(null)
    setErrorServidor(null)
    setAgendada(null)
  }

  return {
    valores,
    errores,
    paciente,
    opciones,
    fuente,
    opcionElegida,
    errorServidor,
    enviando,
    agendada,
    cambiar,
    elegirFuente,
    elegirPaciente,
    quitarPaciente,
    enviar,
    reiniciar,
  }
}
