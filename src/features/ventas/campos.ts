import { AL_CAMBIAR_HORARIO } from '@/features/citas/horario'
import { soloMonto } from '@/lib/texto'
import type { CampoVenta, VentaFormValues } from './schemas/venta.schema'

/** Cómo se llaman en el servidor los campos que pueden venir con error. */
export const CAMPOS_SERVIDOR: Record<string, CampoVenta> = {
  idPaciente: 'idPaciente',
  idVentaOrigen: 'idPaciente',
  idPaquete: 'idPaquete',
  idOrigenPrecio: 'idOrigenPrecio',
  idConvenio: 'idConvenio',
  montoPagado: 'montoPagado',
  idMedioPago: 'idMedioPago',
  idPatologias: 'idPatologias',
  motivoOtros: 'motivoOtros',
  'primeraCita.idFisioterapeuta': 'idFisioterapeuta',
  'primeraCita.fecha': 'fecha',
  'primeraCita.hora': 'hora',
}

/** Lo que se acepta al escribir en cada campo. */
export const LIMPIAR: Partial<Record<keyof VentaFormValues, (valor: string) => string>> = {
  montoPagado: soloMonto,
}

/** Cambiar un campo obliga a rehacer otro (por ahora, solo en el horario de la primera cita). */
export const AL_CAMBIAR: Partial<Record<keyof VentaFormValues, Partial<VentaFormValues>>> = AL_CAMBIAR_HORARIO
