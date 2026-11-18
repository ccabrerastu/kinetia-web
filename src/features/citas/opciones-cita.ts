import { formatearFecha, formatearHora } from '@/lib/texto'
import type { SesionGratis, SesionPaquete, SolicitudCita } from './types'

/** Una de las "sesiones" que el paciente puede agendar: un paquete con sesiones, o una sesión gratis. */
export interface OpcionCita {
  /** Identifica la opción en el formulario ("paquete-3" / "gratis-1"). */
  clave: string
  titulo: string
  detalle: string
  /** No se puede agendar ahora; `motivoBloqueo` explica por qué. */
  bloqueada: boolean
  motivoBloqueo: string | null
  /** Aviso de que la cita debe ir después de otra ya agendada; null si no hay restricción. */
  restriccion: string | null
  /** Primer día que se puede elegir (AAAA-MM-DD): el de su última cita; null si no hay restricción. */
  fechaMinima: string | null
  /** Si se puede agendar con horario fijo (todas las semanas); null en la sesión gratis. */
  horarioFijo: HorarioFijoOpcion | null
  /** Qué enviar al servidor para agendar con esta opción. */
  origen: Pick<SolicitudCita, 'idVenta' | 'idSesionGratis'>
}

export interface HorarioFijoOpcion {
  disponible: boolean
  /** Sesiones que le quedan por agendar (el máximo de un horario fijo). */
  restantes: number
  /** Por qué no está disponible; null si lo está. */
  motivo: string | null
}

/** El horario fijo pide el paquete pagado por completo, sin otro horario fijo y con al menos 2 sesiones por agendar. */
function horarioFijoDe(sesion: SesionPaquete): HorarioFijoOpcion {
  const motivo =
    sesion.saldoPendiente > 0
      ? 'Para un horario fijo el paquete debe estar pagado por completo.'
      : sesion.tieneHorarioFijo
        ? 'Este paquete ya tiene un horario fijo.'
        : sesion.sesionesRestantes < 2
          ? 'Para un horario fijo deben quedar al menos 2 sesiones por agendar.'
          : null
  return { disponible: motivo === null, restantes: sesion.sesionesRestantes, motivo }
}

function deSesionGratis({ idSesionGratis, venceEn }: SesionGratis): OpcionCita {
  return {
    clave: `gratis-${idSesionGratis}`,
    titulo: 'Sesión gratis',
    detalle: `Premio por sus 10 sesiones · canjéala hasta el ${formatearFecha(venceEn)}`,
    bloqueada: false,
    motivoBloqueo: null,
    restriccion: null,
    fechaMinima: null,
    horarioFijo: null,
    origen: { idSesionGratis },
  }
}

function dePaquete(sesion: SesionPaquete): OpcionCita {
  const usadas = sesion.sesionesTotal - sesion.sesionesRestantes
  const sinSaldo = usadas >= sesion.sesionesPermitidas // tope por segundo abono pendiente
  const ultima = sesion.ultimaCita // "AAAA-MM-DD HH:MM:SS"

  return {
    clave: `paquete-${sesion.idVenta}`,
    titulo: sesion.paquete,
    detalle: sinSaldo
      ? `Ya usó ${usadas} de ${sesion.sesionesTotal} sesiones`
      : `Será la sesión ${usadas + 1} de ${sesion.sesionesTotal} · quedan ${sesion.sesionesRestantes}`,
    bloqueada: sinSaldo,
    motivoBloqueo: sinSaldo && sesion.pagoPendiente ? 'Debe registrar el segundo abono para agendar más sesiones.' : null,
    restriccion:
      ultima && !sinSaldo
        ? `Debe ser después de su sesión del ${formatearFecha(ultima.slice(0, 10))} a las ${formatearHora(ultima.slice(11))}`
        : null,
    fechaMinima: ultima && !sinSaldo ? ultima.slice(0, 10) : null,
    horarioFijo: horarioFijoDe(sesion),
    origen: { idVenta: sesion.idVenta },
  }
}

/** Junta los paquetes y las sesiones gratis del paciente; la sesión gratis va primero porque vence. */
export const construirOpciones = (paquetes: SesionPaquete[], gratis: SesionGratis[]): OpcionCita[] => [
  ...gratis.map(deSesionGratis),
  ...paquetes.map(dePaquete),
]
