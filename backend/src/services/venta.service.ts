import path from 'node:path'
import { db, withTransaction, type Db, type ResultadoEscritura } from '../config/db'
import { COMPROBANTES_DIR } from '../config/upload'
import { AppError } from '../errors/AppError'
import type { CrearVentaDto } from '../schemas/venta.schema'
import { eliminarArchivo, nombreOriginal } from '../utils/archivos'
import { asignarCodigo, codigoTemporal } from '../utils/codigos'
import { agendarEnTransaccion, validarHorarioDisponible } from './cita.service'

/**
 * Tipos de venta:
 *  - nueva: paquete o sesión nueva (pide patologías y la primera cita).
 *  - segundoAbono: 2.º pago de un paquete de 10 (no pide patologías ni cita).
 */
type TipoVenta = 'nueva' | 'segundoAbono'

interface Paquete {
  idPaquete: number
  /** Abono que debe seguir a este (solo el "primer abono" lo tiene). */
  idPaqueteSiguiente: number | null
}

interface OrigenPrecio {
  idOrigenPrecio: number
  requiereConvenio: number
}

interface MedioPago {
  requiereComprobante: number
}

interface VentaOrigen {
  idVenta: number
  idPaciente: number
  idOrigenPrecio: number
  idConvenio: number | null
  precioAplicado: number | null
  idPaqueteSiguiente: number | null
  totalPagado: number
  hijos: number
}

interface Precios {
  precioLista: number | null
  precioAplicado: number | null
}

const redondear = (monto: number) => Math.round(monto * 100) / 100

// ---------------------------------------------------------------- registrar

export async function registrar(datos: CrearVentaDto, comprobante: Express.Multer.File | undefined, idUsuario: number) {
  const idVenta = await withTransaction(async (tx) => {
    await tx.exigir('SELECT 1 FROM tbPaciente WHERE idPaciente = ?', [datos.idPaciente], 'El paciente no existe')
    const paquete = await tx.exigir<Paquete>(
      'SELECT idPaquete, idPaqueteSiguiente FROM tbPaquete WHERE idPaquete = ? AND activo = 1',
      [datos.idPaquete],
      'El paquete no existe o está inactivo',
    )
    const origenPrecio = await tx.exigir<OrigenPrecio>(
      'SELECT idOrigenPrecio, requiere_convenio FROM tbOrigenPrecio WHERE idOrigenPrecio = ? AND activo = 1',
      [datos.idOrigenPrecio],
      'El origen del precio no existe',
    )
    const medioPago = await tx.exigir<MedioPago>(
      'SELECT requiere_comprobante FROM tbMedioPago WHERE idMedioPago = ? AND activo = 1',
      [datos.idMedioPago],
      'El medio de pago no existe',
    )

    const { tipo, origen } = await clasificar(tx, datos, paquete)
    await validarConvenio(tx, origenPrecio, datos.idConvenio)
    const archivo = await validarComprobante(medioPago, comprobante)
    const precios = await obtenerPrecios(tx, paquete.idPaquete, origenPrecio.idOrigenPrecio)
    validarMonto(tipo, paquete, origen, precios.precioAplicado, datos.montoPagado)
    await validarPrimeraCita(tx, tipo, datos)
    const patologias = await validarPatologias(tx, tipo, datos)

    const { insertId } = await tx.query<ResultadoEscritura>('INSERT INTO tbVenta SET ?', [
      {
        codigo: codigoTemporal(),
        idPaciente: datos.idPaciente,
        idPaquete: datos.idPaquete,
        idVentaOrigen: origen?.idVenta ?? null,
        precio_lista: precios.precioLista,
        precio_aplicado: precios.precioAplicado,
        motivo_otros: patologias.detalle,
        idOrigenPrecio: datos.idOrigenPrecio,
        idConvenio: datos.idConvenio ?? null,
        monto_pagado: datos.montoPagado,
        idMedioPago: datos.idMedioPago,
        comprobante_nombre_original: archivo ? nombreOriginal(archivo) : null,
        comprobante_nombre_alojamiento: archivo?.filename ?? null,
        idUsuarioRegistro: idUsuario,
      },
    ])
    await asignarCodigo(tx, { tabla: 'tbVenta', columnaId: 'idVenta', prefijo: 'V', id: insertId })

    if (patologias.ids.length > 0) {
      await tx.query('INSERT INTO tbVentaPatologia (idVenta, idPatologia) VALUES ?', [
        patologias.ids.map((idPatologia) => [insertId, idPatologia]),
      ])
    }
    if (datos.primeraCita) {
      await agendarEnTransaccion(tx, { idVenta: insertId, ...datos.primeraCita }, idUsuario)
    }
    return insertId
  })

  return obtenerPorId(idVenta)
}

/** Decide si la venta es nueva o es un segundo abono, y valida que esa relación sea posible. */
async function clasificar(tx: Db, datos: CrearVentaDto, paquete: Paquete): Promise<{ tipo: TipoVenta; origen: VentaOrigen | null }> {
  if (!datos.idVentaOrigen) {
    const [esAbono] = await tx.select('SELECT 1 FROM tbPaquete WHERE idPaqueteSiguiente = ?', [paquete.idPaquete])
    if (esAbono) throw AppError.badRequest('Es un segundo abono: indica la venta original del paciente')
    return { tipo: 'nueva', origen: null }
  }

  const origen = await tx.exigir<VentaOrigen>(
    `SELECT v.idVenta, v.idPaciente, v.idOrigenPrecio, v.idConvenio, v.precio_aplicado,
            pq.idPaqueteSiguiente,
            (SELECT COALESCE(SUM(x.monto_pagado), 0) FROM tbVenta x
              WHERE x.idVenta = v.idVenta OR x.idVentaOrigen = v.idVenta) AS total_pagado,
            (SELECT COUNT(*) FROM tbVenta h WHERE h.idVentaOrigen = v.idVenta) AS hijos
     FROM tbVenta v
     JOIN tbPaquete pq ON pq.idPaquete = v.idPaquete
     WHERE v.idVenta = ? AND v.idVentaOrigen IS NULL
     FOR UPDATE`,
    [datos.idVentaOrigen],
    'La venta original no existe',
  )

  if (origen.idPaciente !== datos.idPaciente) throw AppError.badRequest('La venta original es de otro paciente')
  if (origen.idPaqueteSiguiente !== paquete.idPaquete) {
    throw AppError.badRequest('La venta original no admite este paquete como segundo pago')
  }
  if (origen.hijos > 0) throw AppError.conflict('Esa venta ya tiene registrado su segundo abono')
  if (datos.idOrigenPrecio !== origen.idOrigenPrecio || (datos.idConvenio ?? null) !== origen.idConvenio) {
    throw AppError.badRequest('El segundo abono debe tener el mismo origen de precio y convenio que el primero')
  }
  return { tipo: 'segundoAbono', origen }
}

async function validarConvenio(tx: Db, origenPrecio: OrigenPrecio, idConvenio: number | undefined) {
  if (!origenPrecio.requiereConvenio) {
    if (idConvenio) throw AppError.badRequest('Este origen de precio no usa convenio')
    return
  }
  if (!idConvenio) throw AppError.badRequest('Selecciona la empresa o institución del convenio')
  await tx.exigir('SELECT 1 FROM tbConvenio WHERE idConvenio = ? AND activo = 1', [idConvenio], 'El convenio no existe')
}

/** Exige el comprobante cuando el medio de pago lo pide; si no lo pide, descarta el archivo enviado. */
async function validarComprobante(medioPago: MedioPago, comprobante: Express.Multer.File | undefined) {
  if (medioPago.requiereComprobante) {
    if (!comprobante) throw AppError.badRequest('Sube el comprobante del pago (billetera digital o transferencia)')
    return comprobante
  }
  await eliminarArchivo(comprobante?.path)
  return undefined
}

async function obtenerPrecios(tx: Db, idPaquete: number, idOrigenPrecio: number): Promise<Precios> {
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
 * El monto no puede superar el precio del paquete (o el saldo, si es un segundo abono).
 * Un primer abono tampoco puede ser el precio completo: para pagar todo existe el paquete de pago completo,
 * y si no, quedaría un segundo abono pendiente de S/ 0.
 */
function validarMonto(tipo: TipoVenta, paquete: Paquete, origen: VentaOrigen | null, precioAplicado: number | null, monto: number) {
  const esAbono = tipo === 'segundoAbono' && origen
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
}

/** La primera cita se valida antes de insertar la venta: si falla, no se consume ningún código. */
async function validarPrimeraCita(tx: Db, tipo: TipoVenta, datos: CrearVentaDto) {
  if (tipo === 'segundoAbono') {
    if (datos.primeraCita) throw AppError.badRequest('El segundo abono no agenda citas')
    return
  }
  if (!datos.primeraCita) throw AppError.badRequest('Indica la primera cita del paquete')
  await validarHorarioDisponible(tx, datos.idPaciente, datos.primeraCita)
}

/** Valida las patologías según el tipo de venta. Devuelve los ids únicos y el detalle de "Otros". */
async function validarPatologias(tx: Db, tipo: TipoVenta, datos: CrearVentaDto) {
  const ids = [...new Set(datos.idPatologias)]

  if (tipo === 'segundoAbono') {
    if (ids.length > 0) throw AppError.badRequest('El segundo abono no registra patologías')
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

// ---------------------------------------------------------------- consultas

export function obtenerPorId(idVenta: number) {
  return db.exigir(
    `SELECT v.idVenta, v.codigo, v.idVentaOrigen,
            pa.idPaciente, pa.codigo AS codigo_paciente, CONCAT(pa.nombres, ' ', pa.apellidos) AS paciente,
            pq.nombre AS paquete, o.nombre AS origen_precio, v.precio_lista, v.precio_aplicado,
            v.monto_pagado, m.nombre AS medio_pago,
            v.comprobante_nombre_original IS NOT NULL AS tiene_comprobante, v.creado_en
     FROM tbVenta v
     JOIN tbPaciente pa ON pa.idPaciente = v.idPaciente
     JOIN tbPaquete pq ON pq.idPaquete = v.idPaquete
     JOIN tbOrigenPrecio o ON o.idOrigenPrecio = v.idOrigenPrecio
     JOIN tbMedioPago m ON m.idMedioPago = v.idMedioPago
     WHERE v.idVenta = ?`,
    [idVenta],
    'Venta no encontrada',
  )
}

/** Archivo del comprobante en disco y el nombre con el que se muestra al usuario. */
export async function obtenerComprobante(idVenta: number) {
  const venta = await db.exigir<{ nombreOriginal: string | null; nombreAlojamiento: string | null }>(
    `SELECT comprobante_nombre_original AS nombre_original, comprobante_nombre_alojamiento AS nombre_alojamiento
     FROM tbVenta WHERE idVenta = ?`,
    [idVenta],
    'Venta no encontrada',
  )
  if (!venta.nombreOriginal || !venta.nombreAlojamiento) throw AppError.notFound('Esta venta no tiene comprobante')
  return { ruta: path.join(COMPROBANTES_DIR, venta.nombreAlojamiento), nombreOriginal: venta.nombreOriginal }
}

/**
 * Pacientes que deben su segundo abono (opcionalmente, solo uno). Incluye el origen del precio, el convenio
 * y el saldo (null si la venta no tiene tarifa fija) para poder registrar el segundo abono sin más datos.
 */
export function pagosPendientes(idPaciente?: number) {
  const filtro = idPaciente === undefined ? '' : 'WHERE p.idPaciente = ?'
  return db.select(
    `SELECT p.*, v.idOrigenPrecio, v.idConvenio, v.precio_aplicado,
            v.precio_aplicado - (SELECT COALESCE(SUM(x.monto_pagado), 0) FROM tbVenta x
                                 WHERE x.idVenta = v.idVenta OR x.idVentaOrigen = v.idVenta) AS saldo
     FROM vwPagoPendiente p
     JOIN tbVenta v ON v.idVenta = p.idVenta
     ${filtro}
     ORDER BY p.fecha_venta`,
    idPaciente === undefined ? [] : [idPaciente],
  )
}
