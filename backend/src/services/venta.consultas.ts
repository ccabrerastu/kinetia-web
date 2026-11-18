import path from 'node:path'
import { db } from '../config/db'
import { COMPROBANTES_DIR } from '../config/upload'
import { AppError } from '../errors/AppError'
import type { BusquedaDto, BusquedaPaginadaDto } from '../schemas/comunes.schema'
import { filtroBusqueda } from '../utils/busqueda'
import { paginar } from '../utils/paginacion'

export function obtenerPorId(idVenta: number) {
  return db.exigir(
    `SELECT v.idVenta, v.codigo, v.idVentaOrigen,
            pa.idPaciente, pa.codigo AS codigo_paciente, CONCAT(pa.nombres, ' ', pa.apellidos) AS paciente,
            pq.nombre AS paquete, o.nombre AS origen_precio, v.precio_lista, v.precio_aplicado,
            v.monto_pagado, m.nombre AS medio_pago,
            CASE WHEN v.idVentaOrigen IS NULL THEN NULL
                 ELSE 1 + (SELECT COUNT(*) FROM tbVenta x WHERE x.idVentaOrigen = v.idVentaOrigen AND x.idVenta <= v.idVenta)
            END AS numero_abono,
            v.comprobante_nombre_original IS NOT NULL AS tiene_comprobante, v.creado_en
     FROM tbVenta v
     JOIN tbPaciente pa ON pa.idPaciente = v.idPaciente
     JOIN tbPaquete pq ON pq.idPaquete = v.idPaquete
     JOIN tbOrigenPrecio o ON o.idOrigenPrecio = v.idOrigenPrecio
     LEFT JOIN tbMedioPago m ON m.idMedioPago = v.idMedioPago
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
 * Pacientes que deben un abono (opcionalmente, solo uno). Incluye el número de abono que toca, el origen del
 * precio, el convenio y el saldo (null si la venta no tiene tarifa fija) para registrarlo sin más datos.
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

/** Todos los pagos (cada venta y cada abono), los más recientes primero, de a 12; se busca por paciente o DNI. */
export async function listarResumen({ buscar, pagina }: BusquedaPaginadaDto) {
  const filtro = filtroBusqueda(buscar, ['paciente', 'dni'])
  const [{ total }] = await db.select<{ total: number }>(`SELECT COUNT(*) AS total FROM vwVentaResumen WHERE ${filtro.sql}`, filtro.params)
  const { offset, resumen } = paginar(total, pagina)
  const ventas = await db.select(
    `SELECT * FROM vwVentaResumen WHERE ${filtro.sql} ORDER BY fecha_venta DESC, idVenta DESC LIMIT ? OFFSET ?`,
    [...filtro.params, resumen.porPagina, offset],
  )
  return { ventas, ...resumen }
}

/** Los pagos de un paquete (la venta y sus abonos), en orden. Sirve cualquiera de sus pagos como punto de partida. */
export async function pagosDelPaquete(idVenta: number) {
  const raiz = await db.exigir<{ idRaiz: number }>(
    'SELECT COALESCE(idVentaOrigen, idVenta) AS id_raiz FROM tbVenta WHERE idVenta = ?',
    [idVenta],
    'Venta no encontrada',
  )
  const { idRaiz } = raiz
  return db.select('SELECT * FROM vwVentaResumen WHERE idVenta = ? OR idVentaOrigen = ? ORDER BY idVenta', [idRaiz, idRaiz])
}

/** Todos los pagos que coinciden con la búsqueda, sin paginar, los más recientes primero (para exportarlos a Excel). */
export async function listarTodos({ buscar }: BusquedaDto) {
  const filtro = filtroBusqueda(buscar, ['paciente', 'dni'])
  const ventas = await db.select(`SELECT * FROM vwVentaResumen WHERE ${filtro.sql} ORDER BY fecha_venta DESC, idVenta DESC`, filtro.params)
  return { ventas }
}
