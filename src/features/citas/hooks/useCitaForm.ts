import { useState, type FormEvent } from 'react'
import type { Paciente } from '@/features/pacientes/types'
import { erroresDeZod, erroresDelServidor, mostrarErrores, volverAlInicio } from '@/lib/formularios'
import { agendarCita, agendarHorarioFijo } from '../citas.api'
import { AL_CAMBIAR_HORARIO } from '../horario'
import { citaSchema, FALTA_FUENTE, validarCantidadHorarioFijo, type CitaEntrada } from '../schemas/cita.schema'
import type { CitaAgendada, HorarioFijoCreado, ValoresHorario } from '../types'
import { useOpcionesCita } from './useOpcionesCita'

type Campo = keyof CitaEntrada | 'cantidad'
type Errores = Partial<Record<Campo, string>>

const SIN_PAGO = 'Registra su pago para poder agendar la cita.'

const HORARIO_INICIAL: ValoresHorario = { idFisioterapeuta: '', fecha: '', hora: '' }

/** Si se repite cada semana y cuántas sesiones: todas las que le quedan, o las que se elijan. */
export interface HorarioFijoElegido {
  activo: boolean
  modo: 'todas' | 'elegir'
  cantidad: string
}

const SIN_HORARIO_FIJO: HorarioFijoElegido = { activo: false, modo: 'todas', cantidad: '' }

/** Lo que se muestra al terminar: una cita suelta o un horario fijo. */
export type Resultado = { tipo: 'cita'; cita: CitaAgendada } | { tipo: 'horarioFijo'; paciente: string; hora: string; datos: HorarioFijoCreado }

/** Cómo se llaman en el servidor los campos que pueden venir con error. */
const CAMPOS_SERVIDOR: Record<string, Campo> = {
  idVenta: 'fuente',
  idSesionGratis: 'fuente',
  idFisioterapeuta: 'idFisioterapeuta',
  fecha: 'fecha',
  hora: 'hora',
  sesiones: 'cantidad',
}

/** Lógica del formulario de citas: paciente, qué sesión usa, horario, validación, envío y resultado. */
export function useCitaForm() {
  const [valores, setValores] = useState<ValoresHorario>(HORARIO_INICIAL)
  const [errores, setErrores] = useState<Errores>({})
  const [paciente, setPaciente] = useState<Paciente | null>(null)
  const [fuenteElegida, setFuenteElegida] = useState<string | null>(null)
  const [errorServidor, setErrorServidor] = useState<string | null>(null)
  const [enviando, setEnviando] = useState(false)
  const [horarioFijo, setHorarioFijo] = useState<HorarioFijoElegido>(SIN_HORARIO_FIJO)
  const [resultado, setResultado] = useState<Resultado | null>(null)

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

  const cambiarHorarioFijo = (cambios: Partial<HorarioFijoElegido>) => {
    setHorarioFijo((actual) => ({ ...actual, ...cambios }))
    limpiarError('cantidad')
  }

  const elegirFuente = (clave: string) => {
    setFuenteElegida(clave)
    setHorarioFijo(SIN_HORARIO_FIJO)
    limpiarError('fuente')
  }

  /** Cambiar de paciente deja sin efecto la sesión elegida (y su aviso de error), que era de otra persona. */
  const elegirPaciente = (elegido: Paciente) => {
    setPaciente(elegido)
    setFuenteElegida(null)
    setHorarioFijo(SIN_HORARIO_FIJO)
    limpiarError('idPaciente')
    limpiarError('fuente')
  }

  const quitarPaciente = () => {
    setPaciente(null)
    setFuenteElegida(null)
    setHorarioFijo(SIN_HORARIO_FIJO)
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

    const repetir = horarioFijo.activo && opcionElegida.horarioFijo?.disponible === true
    const errorCantidad = repetir && horarioFijo.modo === 'elegir' ? validarCantidadHorarioFijo(horarioFijo.cantidad, opcionElegida.horarioFijo?.restantes ?? 0) : undefined
    if (errorCantidad) {
      mostrarErrores(() => setErrores({ cantidad: errorCantidad }))
      return
    }

    setEnviando(true)
    setErrorServidor(null)
    try {
      const horario = { idFisioterapeuta: Number(valores.idFisioterapeuta), fecha: valores.fecha, hora: valores.hora }
      if (repetir && opcionElegida.origen.idVenta !== undefined) {
        const sesiones = horarioFijo.modo === 'elegir' ? Number(horarioFijo.cantidad) : undefined
        const datos = await agendarHorarioFijo({ ...horario, idVenta: opcionElegida.origen.idVenta, sesiones })
        setResultado({ tipo: 'horarioFijo', paciente: paciente ? `${paciente.nombres} ${paciente.apellidos}` : '', hora: valores.hora, datos })
      } else {
        setResultado({ tipo: 'cita', cita: await agendarCita({ ...opcionElegida.origen, ...horario }) })
      }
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
    setHorarioFijo(SIN_HORARIO_FIJO)
    setResultado(null)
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
    resultado,
    horarioFijo,
    cambiarHorarioFijo,
    cambiar,
    elegirFuente,
    elegirPaciente,
    quitarPaciente,
    enviar,
    reiniciar,
  }
}
