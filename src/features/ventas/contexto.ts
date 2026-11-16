import type { Catalogos, Paquete } from '@/features/catalogos/types'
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
  /** El paquete elegido solo se vende a precio regular: el origen del precio queda fijo y bloqueado. */
  precioRegularObligatorio: boolean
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
    precioRegularObligatorio: abono === null && Boolean(paquete && soloPrecioRegular(paquete)),
    tarifa,
    limite: abono ? abono.saldo : tarifa,
    requiereConvenio: Boolean(origen?.requiereConvenio),
    requiereComprobante: Boolean(medio?.requiereComprobante),
    requiereDetalle: catalogos.patologias.some(
      (patologia) => patologia.requiereDetalle && valores.idPatologias.includes(String(patologia.idPatologia)),
    ),
  }
}

/** Pagar en partes y la primera terapia solo existen a precio regular. */
const soloPrecioRegular = (paquete: Paquete) => Boolean(paquete.soloPrecioLista || paquete.idPaqueteSiguiente)

/** Paquetes que se pueden vender como venta nueva: los abonos siguientes solo se registran desde el primer abono. */
export const paquetesDeVentaNueva = (catalogos: Catalogos): Paquete[] =>
  catalogos.paquetes.filter((paquete) => !catalogos.paquetes.some((otro) => otro.idPaqueteSiguiente === paquete.idPaquete))

/**
 * Si el paquete elegido solo se vende a precio regular, deja el origen del precio en "regular"
 * (y quita el convenio, que ya no aplica). El formulario además lo muestra bloqueado.
 */
export function conPrecioRegularSiHaceFalta(catalogos: Catalogos, valores: VentaFormValues): VentaFormValues {
  const paquete = catalogos.paquetes.find((p) => String(p.idPaquete) === valores.idPaquete)
  const regular = catalogos.origenesPrecio.find((origen) => origen.esPrecioLista)
  if (!paquete || !regular || !soloPrecioRegular(paquete)) return valores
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
