/** Reglas que debe cumplir un pago antes de registrarse (precio, convenio, comprobante, abonos, monto, primera cita). */
import type { Db } from '../config/db'
import { AppError } from '../errors/AppError'
import type { CrearVentaDto } from '../schemas/venta.schema'
import { eliminarArchivo } from '../utils/archivos'
import { validarHorarioDisponible } from './cita.service'

/**
 * Tipos de venta:
 *  - nueva: paquete o sesión nueva (pide patologías y la primera cita).
 *  - abono: 2.º o 3.er pago de un paquete en abonos (no pide patologías ni cita).
 */
export type TipoVenta = 'nueva' | 'abono'

export interface Paquete {
  idPaquete: number
  /** Abono que debe seguir a este (los abonos que no son el último lo tienen). */
  idPaqueteSiguiente: number | null
  /** Solo se vende a precio regular (la primera terapia). */
  soloPrecioLista: number
}

export interface OrigenPrecio {
  idOrigenPrecio: number
  requiereConvenio: number
  esPrecioLista: number
  /** La sesión no se cobra (S/ 0) y no lleva medio de pago. */
  esCanje: number
}

export interface MedioPago {
  requiereComprobante: number
}

export interface VentaOrigen {
  idVenta: number
  idPaciente: number
  idOrigenPrecio: number
  idConvenio: number | null
  precioAplicado: number | null
  /** Abono que sigue al último pago registrado de la cadena; null si ya no falta ninguno. */
  idPaqueteSiguiente: number | null
  totalPagado: number
  hijos: number
}

export interface Precios {
  precioLista: number | null
  precioAplicado: number | null
}

const redondear = (monto: number) => Math.round(monto * 100) / 100

/**
 * Pagar en partes (los paquetes con abono siguiente) solo existe a precio regular, y la primera terapia y la sola
 * evaluación, a precio regular o en canje. Con convenio, socio u otro precio, el paquete se paga completo.
 * El canje vale para cualquier paquete que se venda directo (los de pago en partes tienen su variante completa).
 */
export function validarOrigenDelPaquete(paquete: Paquete, origenPrecio: OrigenPrecio) {
  if (origenPrecio.esPrecioLista) return
  if (origenPrecio.esCanje) {
    if (paquete.idPaqueteSiguiente !== null) throw AppError.badRequest('El canje se registra con el paquete de pago completo')
    return
  }
  if (paquete.soloPrecioLista) throw AppError.badRequest('Este paquete solo se vende a precio regular o en canje')
  if (paquete.idPaqueteSiguiente !== null) {
    throw AppError.badRequest('Solo el precio regular se puede pagar en partes. Con otro precio, elige el paquete de pago completo.')
  }
}

/** El medio de pago es obligatorio, salvo en un canje, donde no hay pago (devuelve null). */
export async function obtenerMedioPago(tx: Db, origenPrecio: OrigenPrecio, idMedioPago: number | undefined): Promise<MedioPago | null> {
  if (origenPrecio.esCanje) {
    if (idMedioPago !== undefined) throw AppError.badRequest('Un canje no se paga: no indiques medio de pago')
    return null
  }
  if (idMedioPago === undefined) throw AppError.badRequest('Selecciona el medio de pago')
  return tx.exigir<MedioPago>(
    'SELECT requiere_comprobante FROM tbMedioPago WHERE idMedioPago = ? AND activo = 1',
    [idMedioPago],
    'El medio de pago no existe',
  )
}

/** Decide si la venta es nueva o un abono de una venta anterior, y valida que esa relación sea posible. */
export async function clasificar(
  tx: Db,
  datos: CrearVentaDto,
  paquete: Paquete,
): Promise<{ tipo: TipoVenta; origen: VentaOrigen | null }> {
  if (!datos.idVentaOrigen) {
    const [esAbono] = await tx.select('SELECT 1 FROM tbPaquete WHERE idPaqueteSiguiente = ?', [paquete.idPaquete])
    if (esAbono) throw AppError.badRequest('Es un abono: indica la venta original del paciente')
    return { tipo: 'nueva', origen: null }
  }

  // Todos los abonos cuelgan de la venta raíz; el que toca lo marca el último pago de la cadena.
  const origen = await tx.exigir<VentaOrigen>(
    `SELECT v.idVenta, v.idPaciente, v.idOrigenPrecio, v.idConvenio, v.precio_aplicado,
            (SELECT up.idPaqueteSiguiente FROM tbVenta u
               JOIN tbPaquete up ON up.idPaquete = u.idPaquete
              WHERE u.idVenta = v.idVenta OR u.idVentaOrigen = v.idVenta
              ORDER BY u.idVenta DESC LIMIT 1) AS idPaqueteSiguiente,
            (SELECT COALESCE(SUM(x.monto_pagado), 0) FROM tbVenta x
              WHERE x.idVenta = v.idVenta OR x.idVentaOrigen = v.idVenta) AS total_pagado,
            (SELECT COUNT(*) FROM tbVenta h WHERE h.idVentaOrigen = v.idVenta) AS hijos
     FROM tbVenta v
     WHERE v.idVenta = ? AND v.idVentaOrigen IS NULL
     FOR UPDATE`,
    [datos.idVentaOrigen],
    'La venta original no existe',
  )

  if (origen.idPaciente !== datos.idPaciente) throw AppError.badRequest('La venta original es de otro paciente')
  if (origen.idPaqueteSiguiente === null) throw AppError.conflict('Esa venta ya no tiene abonos pendientes')
  if (origen.idPaqueteSiguiente !== paquete.idPaquete) {
    throw AppError.badRequest('La venta original no admite este paquete como siguiente pago')
  }
  if (datos.idOrigenPrecio !== origen.idOrigenPrecio || (datos.idConvenio ?? null) !== origen.idConvenio) {
    throw AppError.badRequest('El abono debe tener el mismo origen de precio y convenio que el primero')
  }
  // Un abono más solo tiene sentido mientras quede saldo.
  if (origen.hijos > 0 && origen.precioAplicado !== null && origen.totalPagado >= origen.precioAplicado) {
    throw AppError.conflict('Esa venta ya está pagada completa')
  }
  return { tipo: 'abono', origen }
}

export async function validarConvenio(tx: Db, origenPrecio: OrigenPrecio, idConvenio: number | undefined) {
  if (!origenPrecio.requiereConvenio) {
    if (idConvenio) throw AppError.badRequest('Este origen de precio no usa convenio')
    return
  }
  if (!idConvenio) throw AppError.badRequest('Selecciona la empresa o institución del convenio')
  await tx.exigir('SELECT 1 FROM tbConvenio WHERE idConvenio = ? AND activo = 1', [idConvenio], 'El convenio no existe')
}

/** Exige el comprobante cuando el medio de pago lo pide; si no lo pide (o es un canje), descarta el archivo enviado. */
export async function validarComprobante(medioPago: MedioPago | null, comprobante: Express.Multer.File | undefined) {
  if (medioPago?.requiereComprobante) {
    if (!comprobante) throw AppError.badRequest('Sube el comprobante del pago (billetera digital o transferencia)')
    return comprobante
  }
  await eliminarArchivo(comprobante?.path)
  return undefined
}

export async function obtenerPrecios(tx: Db, idPaquete: number, idOrigenPrecio: number): Promise<Precios> {
  const [aplicado] = await tx.select<{ precio: number }>(
    'SELECT precio FROM tbPaquetePrecio WHERE idPaquete = ? AND idOrigenPrecio = ?',
    [idPaquete, idOrigenPrecio],
  )
  const [lista] = await tx.select<{ precio: number }>(
    `SELECT pp.precio FROM tbPaquetePrecio pp
     JOIN tbOrigenPrecio o ON o.idOrigenPrecio = pp.idOrigenPrecio
     WHERE pp.idPaquete = ? AND o.es_precio_lista = 1`,
    [idPaquete],
  )
  return { precioLista: lista?.precio ?? null, precioAplicado: aplicado?.precio ?? null }
}

/**
 * El monto no puede superar el precio del paquete (o el saldo, si es un abono).
 * Un primer abono tampoco puede ser el precio completo: para pagar todo existe el paquete de pago completo,
 * y si no, quedaría un abono pendiente de S/ 0.
 * Un abono que no admite otro después (el último de la cadena) debe cubrir todo el saldo,
 * para que no quede deuda sin registrar.
 */
export function validarMonto(
  tipo: TipoVenta,
  paquete: Paquete,
  origen: VentaOrigen | null,
  origenPrecio: OrigenPrecio,
  precioAplicado: number | null,
  monto: number,
) {
  if (origenPrecio.esCanje) {
    if (monto !== 0) throw AppError.badRequest('En un canje el monto es S/ 0')
    return
  }
  if (monto <= 0) throw AppError.badRequest('El monto debe ser mayor a 0')

  const esAbono = tipo === 'abono' && origen
  const saldo = esAbono && esAbono.precioAplicado !== null ? redondear(esAbono.precioAplicado - esAbono.totalPagado) : null
  const limite = esAbono ? saldo : precioAplicado

  if (limite !== null && monto > limite) {
    throw AppError.badRequest(`El monto excede ${esAbono ? 'el saldo pendiente' : 'el precio del paquete'} (S/ ${limite})`)
  }
  if (tipo === 'nueva' && paquete.idPaqueteSiguiente !== null && limite !== null && monto === limite) {
    throw AppError.badRequest(
      `El primer abono debe ser menor al precio total (S/ ${limite}). Para pagar todo, elige el paquete de pago completo.`,
    )
  }
  if (esAbono && saldo !== null && paquete.idPaqueteSiguiente === null && monto < saldo) {
    throw AppError.badRequest(`Este abono debe completar el saldo pendiente (S/ ${saldo})`)
  }
}

/** La primera cita se valida antes de insertar la venta: si falla, no se consume ningún código. */
export async function validarPrimeraCita(tx: Db, tipo: TipoVenta, datos: CrearVentaDto) {
  if (tipo === 'abono') {
    if (datos.primeraCita) throw AppError.badRequest('Un abono no agenda citas')
    return
  }
  if (!datos.primeraCita) throw AppError.badRequest('Indica la primera cita del paquete')
  await validarHorarioDisponible(tx, datos.idPaciente, datos.primeraCita)
}

/** Valida las patologías según el tipo de venta. Devuelve los ids únicos y el detalle de "Otros". */
export async function validarPatologias(tx: Db, tipo: TipoVenta, datos: CrearVentaDto) {
  const ids = [...new Set(datos.idPatologias)]

  if (tipo === 'abono') {
    if (ids.length > 0) throw AppError.badRequest('Un abono no registra patologías')
    return { ids, detalle: null }
  }
  if (ids.length === 0) throw AppError.badRequest('Selecciona al menos una patología')

  const encontradas = await tx.select<{ requiereDetalle: number }>(
    'SELECT requiere_detalle FROM tbPatologia WHERE idPatologia IN (?) AND activo = 1',
    [ids],
  )
  if (encontradas.length !== ids.length) throw AppError.badRequest('Alguna patología seleccionada no existe')

  const pideDetalle = encontradas.some((patologia) => patologia.requiereDetalle)
  if (pideDetalle && !datos.motivoOtros) throw AppError.badRequest('Escribe el detalle del motivo "Otros"')
  return { ids, detalle: pideDetalle ? (datos.motivoOtros ?? null) : null }
}
