import { formatearFecha, formatearHora } from '@/lib/texto'
import type { SesionGratis, SesionPaquete, SolicitudCita } from './types'

export interface OpcionCita {
  clave: string
  titulo: string
  detalle: string
  bloqueada: boolean
  motivoBloqueo: string | null
  restriccion: string | null
  fechaMinima: string | null
  horarioFijo: HorarioFijoOpcion | null
  origen: Pick<SolicitudCita, 'idVenta' | 'idSesionGratis'>
}

export interface HorarioFijoOpcion {
  disponible: boolean
  restantes: number
  motivo: string | null
}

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
  const sinSaldo = usadas >= sesion.sesionesPermitidas
  const ultima = sesion.ultimaCita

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

export const construirOpciones = (paquetes: SesionPaquete[], gratis: SesionGratis[]): OpcionCita[] => [
  ...gratis.map(deSesionGratis),
  ...paquetes.map(dePaquete),
]
