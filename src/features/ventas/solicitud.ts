import type { Catalogos } from '@/features/catalogos/types'
import type { Paciente } from '@/features/pacientes/types'
import type { ContextoVenta } from './contexto'
import type { VentaFormValues } from './schemas/venta.schema'
import type { PagoPendiente, PagoRegistrado, SolicitudVenta } from './types'

/** Lo que se envía al servidor: una venta nueva (con su primera cita) o un abono de una venta anterior. */
export function aSolicitud(
  valores: VentaFormValues,
  contexto: ContextoVenta,
  paciente: Paciente,
  abono: PagoPendiente | null,
): SolicitudVenta {
  const comun = {
    idPaciente: paciente.idPaciente,
    idPaquete: Number(valores.idPaquete),
    idOrigenPrecio: Number(valores.idOrigenPrecio),
    idConvenio: contexto.requiereConvenio ? Number(valores.idConvenio) : undefined,
    // Un canje no se cobra ni lleva medio de pago.
    montoPagado: contexto.esCanje ? 0 : Number(valores.montoPagado),
    idMedioPago: contexto.esCanje ? undefined : Number(valores.idMedioPago),
  }
  if (abono) return { ...comun, idVentaOrigen: abono.idVenta }

  return {
    ...comun,
    idPatologias: valores.idPatologias.map(Number),
    motivoOtros: contexto.requiereDetalle ? valores.motivoOtros : undefined,
    primeraCita: {
      idFisioterapeuta: Number(valores.idFisioterapeuta),
      fecha: valores.fecha,
      hora: valores.hora,
    },
  }
}

/** La primera cita agendada junto con el pago, con el nombre del fisioterapeuta para mostrarlo; null en un abono. */
export function citaAgendada(valores: VentaFormValues, catalogos: Catalogos, abono: PagoPendiente | null): PagoRegistrado['cita'] {
  if (abono) return null
  const fisioterapeuta = catalogos.fisioterapeutas.find((f) => String(f.idFisioterapeuta) === valores.idFisioterapeuta)
  return {
    fecha: valores.fecha,
    hora: valores.hora,
    fisioterapeuta: [fisioterapeuta?.nombres, fisioterapeuta?.apellidos].filter(Boolean).join(' '),
  }
}
