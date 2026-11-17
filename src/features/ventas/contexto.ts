import type { Catalogos, OrigenPrecio, Paquete } from '@/features/catalogos/types'
import type { PagoPendiente } from './types'
import type { VentaFormValues } from './schemas/venta.schema'

/** Lo que se deduce de las opciones elegidas y decide qué campos se piden y cuánto se puede cobrar. */
export interface ContextoVenta {
  /** Es un abono (2.º o 3.º): paquete, origen del precio y convenio ya vienen de la primera venta. */
  esAbono: boolean
  /** El paquete elegido se paga en abonos y este es el primero: se cobra una parte, no el total. */
  esPrimerAbono: boolean
  /** Es un abono tras el cual no puede haber otro: debe cubrir todo el saldo. */
  debeCompletarSaldo: boolean
  /** El origen del precio elegido es un canje: se cobra S/ 0 y no hay medio de pago ni comprobante. */
  esCanje: boolean
  /** Orígenes de precio que admite el paquete elegido (con uno solo, el campo queda bloqueado). */
  origenesPermitidos: OrigenPrecio[]
  /** Precio del paquete elegido para el origen de precio elegido (null si no tiene tarifa fija). */
  tarifa: number | null
  /** Lo máximo que se puede cobrar ahora: el saldo (si es un abono) o la tarifa. */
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
    esPrimerAbono: abono === null && Boolean(paquete?.idPaqueteSiguiente),
    debeCompletarSaldo: abono !== null && !paquete?.idPaqueteSiguiente,
    esCanje: abono === null && Boolean(origen?.esCanje),
    origenesPermitidos: origenesDelPaquete(catalogos, paquete),
    tarifa,
    limite: abono ? abono.saldo : tarifa,
    requiereConvenio: Boolean(origen?.requiereConvenio),
    requiereComprobante: !(abono === null && origen?.esCanje) && Boolean(medio?.requiereComprobante),
    requiereDetalle: catalogos.patologias.some(
      (patologia) => patologia.requiereDetalle && valores.idPatologias.includes(String(patologia.idPatologia)),
    ),
  }
}

/**
 * Orígenes de precio que admite un paquete: los que se pagan en partes, solo precio regular; la primera terapia y la
 * sola evaluación, precio regular o canje; el resto, todos.
 */
export function origenesDelPaquete(catalogos: Catalogos, paquete: Paquete | undefined): OrigenPrecio[] {
  const todos = catalogos.origenesPrecio
  if (!paquete) return todos
  if (paquete.idPaqueteSiguiente) return todos.filter((origen) => origen.esPrecioLista)
  if (paquete.soloPrecioLista) return todos.filter((origen) => origen.esPrecioLista || origen.esCanje)
  return todos
}

/** Paquetes que se pueden vender como venta nueva: los abonos siguientes solo se registran desde el primer abono. */
export const paquetesDeVentaNueva = (catalogos: Catalogos): Paquete[] =>
  catalogos.paquetes.filter((paquete) => !catalogos.paquetes.some((otro) => otro.idPaqueteSiguiente === paquete.idPaquete))

/**
 * Si el origen del precio elegido no lo admite el paquete, vuelve a "precio regular" (y quita el convenio, que
 * ya no aplica). El formulario además solo ofrece los orígenes que el paquete admite.
 */
export function conOrigenPermitido(catalogos: Catalogos, valores: VentaFormValues): VentaFormValues {
  const paquete = catalogos.paquetes.find((p) => String(p.idPaquete) === valores.idPaquete)
  const regular = catalogos.origenesPrecio.find((origen) => origen.esPrecioLista)
  const permitidos = origenesDelPaquete(catalogos, paquete)
  if (!regular || permitidos.some((origen) => String(origen.idOrigenPrecio) === valores.idOrigenPrecio)) return valores
  return { ...valores, idOrigenPrecio: String(regular.idOrigenPrecio), idConvenio: '' }
}

/** Pasa el formulario al modo "abono": paquete, origen del precio y convenio quedan como en el primero. */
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
