import type { Catalogos, Paquete } from '@/features/catalogos/types'
import type { PagoPendiente } from './types'
import type { VentaFormValues } from './schemas/venta.schema'

/** Lo que se deduce de las opciones elegidas y decide qué campos se piden y cuánto se puede cobrar. */
export interface ContextoVenta {
  /** Es un segundo abono: paquete, origen del precio y convenio ya vienen de la primera venta. */
  esAbono: boolean
  /** El paquete elegido se paga en dos abonos y este es el primero: se cobra una parte, no el total. */
  enDosAbonos: boolean
  /** Precio del paquete elegido para el origen de precio elegido (null si no tiene tarifa fija). */
  tarifa: number | null
  /** Lo máximo que se puede cobrar ahora: el saldo (segundo abono) o la tarifa. */
  limite: number | null
  requiereConvenio: boolean
  requiereComprobante: boolean
  /** Alguna patología marcada pide detalle ("Otros"). */
  requiereDetalle: boolean
}

export function derivarContexto(catalogos: Catalogos, valores: VentaFormValues, abono: PagoPendiente | null): ContextoVenta {
  const paquete = catalogos.paquetes.find((p) => String(p.idPaquete) === valores.idPaquete)
  const origen = catalogos.origenesPrecio.find((o) => String(o.idOrigenPrecio) === valores.idOrigenPrecio)
  const medio = catalogos.mediosPago.find((m) => String(m.idMedioPago) === valores.idMedioPago)
  const tarifa = paquete?.precios.find((p) => String(p.idOrigenPrecio) === valores.idOrigenPrecio)?.precio ?? null

  return {
    esAbono: abono !== null,
    enDosAbonos: abono === null && Boolean(paquete?.idPaqueteSiguiente),
    tarifa,
    limite: abono ? abono.saldo : tarifa,
    requiereConvenio: Boolean(origen?.requiereConvenio),
    requiereComprobante: Boolean(medio?.requiereComprobante),
    requiereDetalle: catalogos.patologias.some(
      (patologia) => patologia.requiereDetalle && valores.idPatologias.includes(String(patologia.idPatologia)),
    ),
  }
}

/** Paquetes que se pueden vender como venta nueva: los "segundos abonos" solo se registran desde un primer abono. */
export const paquetesDeVentaNueva = (catalogos: Catalogos): Paquete[] =>
  catalogos.paquetes.filter((paquete) => !catalogos.paquetes.some((otro) => otro.idPaqueteSiguiente === paquete.idPaquete))

/** Pasa el formulario al modo "segundo abono": paquete, origen del precio y convenio quedan como en el primero. */
export const valoresDeAbono = (valores: VentaFormValues, abono: PagoPendiente): VentaFormValues => ({
  ...valores,
  idPaquete: String(abono.idPaquetePendiente),
  idOrigenPrecio: String(abono.idOrigenPrecio),
  idConvenio: abono.idConvenio ? String(abono.idConvenio) : '',
  montoPagado: '',
})

/** Valores con los que arranca el formulario: el origen de precio más común (precio de lista) ya viene elegido. */
export const valoresInicialesVenta = (catalogos: Catalogos): VentaFormValues => ({
  idPaquete: '',
  idOrigenPrecio: String(catalogos.origenesPrecio.find((origen) => origen.esPrecioLista)?.idOrigenPrecio ?? ''),
  idConvenio: '',
  montoPagado: '',
  idMedioPago: '',
  idPatologias: [],
  motivoOtros: '',
  idFisioterapeuta: '',
  fecha: '',
  hora: '',
})
