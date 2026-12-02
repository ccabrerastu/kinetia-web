import type { Catalogos, OrigenPrecio, Paquete } from '@/features/catalogos/types'
import type { PagoPendiente } from './types'
import type { VentaFormValues } from './schemas/venta.schema'

export interface ContextoVenta {
  esAbono: boolean
  esPrimerAbono: boolean
  debeCompletarSaldo: boolean
  esCanje: boolean
  origenesPermitidos: OrigenPrecio[]
  tarifa: number | null
  limite: number | null
  requiereConvenio: boolean
  requiereComprobante: boolean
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

export function origenesDelPaquete(catalogos: Catalogos, paquete: Paquete | undefined): OrigenPrecio[] {
  const todos = catalogos.origenesPrecio
  if (!paquete) return todos
  if (paquete.idPaqueteSiguiente) return todos.filter((origen) => origen.esPrecioLista)
  if (paquete.soloPrecioLista) return todos.filter((origen) => origen.esPrecioLista || origen.esCanje)
  return todos
}

export const paquetesDeVentaNueva = (catalogos: Catalogos): Paquete[] =>
  catalogos.paquetes.filter((paquete) => !catalogos.paquetes.some((otro) => otro.idPaqueteSiguiente === paquete.idPaquete))

export function conOrigenPermitido(catalogos: Catalogos, valores: VentaFormValues): VentaFormValues {
  const paquete = catalogos.paquetes.find((p) => String(p.idPaquete) === valores.idPaquete)
  const regular = catalogos.origenesPrecio.find((origen) => origen.esPrecioLista)
  const permitidos = origenesDelPaquete(catalogos, paquete)
  if (!regular || permitidos.some((origen) => String(origen.idOrigenPrecio) === valores.idOrigenPrecio)) return valores
  return { ...valores, idOrigenPrecio: String(regular.idOrigenPrecio), idConvenio: '' }
}

export const valoresDeAbono = (valores: VentaFormValues, abono: PagoPendiente): VentaFormValues => ({
  ...valores,
  idPaquete: String(abono.idPaquetePendiente),
  idOrigenPrecio: String(abono.idOrigenPrecio),
  idConvenio: abono.idConvenio ? String(abono.idConvenio) : '',
  montoPagado: '',
})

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
