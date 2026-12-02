import { AL_CAMBIAR_HORARIO } from '@/features/citas/horario'
import { soloMonto } from '@/lib/texto'
import type { CampoVenta, VentaFormValues } from './schemas/venta.schema'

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

export const LIMPIAR: Partial<Record<keyof VentaFormValues, (valor: string) => string>> = {
  montoPagado: soloMonto,
}

export const AL_CAMBIAR: Partial<Record<keyof VentaFormValues, Partial<VentaFormValues>>> = AL_CAMBIAR_HORARIO
