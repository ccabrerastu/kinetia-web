import { withTransaction, type ResultadoEscritura } from '../config/db'
import type { CrearVentaDto } from '../schemas/venta.schema'
import { nombreOriginal } from '../utils/archivos'
import { asignarCodigo, codigoTemporal } from '../utils/codigos'
import { agendarEnTransaccion } from './cita.service'
import { obtenerPorId } from './venta.consultas'
import {
  clasificar,
  obtenerPrecios,
  validarComprobante,
  validarConvenio,
  validarMonto,
  validarOrigenDelPaquete,
  validarPatologias,
  validarPrimeraCita,
  type MedioPago,
  type OrigenPrecio,
  type Paquete,
} from './venta.validaciones'

/** Registra un pago: una venta nueva (con su primera cita) o un abono de una venta anterior. */
export async function registrar(datos: CrearVentaDto, comprobante: Express.Multer.File | undefined, idUsuario: number) {
  const idVenta = await withTransaction(async (tx) => {
    await tx.exigir('SELECT 1 FROM tbPaciente WHERE idPaciente = ?', [datos.idPaciente], 'El paciente no existe')
    const paquete = await tx.exigir<Paquete>(
      'SELECT idPaquete, idPaqueteSiguiente, solo_precio_lista FROM tbPaquete WHERE idPaquete = ? AND activo = 1',
      [datos.idPaquete],
      'El paquete no existe o está inactivo',
    )
    const origenPrecio = await tx.exigir<OrigenPrecio>(
      'SELECT idOrigenPrecio, requiere_convenio, es_precio_lista FROM tbOrigenPrecio WHERE idOrigenPrecio = ? AND activo = 1',
      [datos.idOrigenPrecio],
      'El origen del precio no existe',
    )
    const medioPago = await tx.exigir<MedioPago>(
      'SELECT requiere_comprobante FROM tbMedioPago WHERE idMedioPago = ? AND activo = 1',
      [datos.idMedioPago],
      'El medio de pago no existe',
    )

    validarOrigenDelPaquete(paquete, origenPrecio)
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
