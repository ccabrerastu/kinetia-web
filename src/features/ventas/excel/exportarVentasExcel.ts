import type { Borders, Cell, Worksheet } from 'exceljs'
import { cargarLogo, type LogoImagen } from '@/lib/cargarLogo'
import { descargarArchivo } from '@/lib/descargar'
import { mesCorto } from '@/lib/fechas'
import { formatearFecha, horaActual, hoyISO } from '@/lib/texto'
import { alertaDeLaVenta, estadoDeLaVenta, tipoDePrecio, type EstadoVenta } from '../resumen'
import type { ResumenVenta } from '../types'

// Colores en ARGB (el formato de Excel). El azul es el de la marca.
const AZUL = 'FF001242'
const AZUL_SUAVE = 'FFEEF1FB'
const FILA_ALTERNA = 'FFF6F8FD'
const COLOR_BORDE = 'FFD9DDED'
const TEXTO = 'FF1E1E2D'
const GRIS = 'FF646C82'
const ROJO = 'FFD92D20'
const BLANCO = 'FFFFFFFF'

const MONEDA = '"S/" #,##0.00'
const FILA_BANDA = 1
const FILA_INFO = 2
const FILA_ENCABEZADO = 4

const COLOR_ESTADO: Record<EstadoVenta, { fondo: string; texto: string }> = {
  'Con saldo': { fondo: 'FFFEF3C7', texto: 'FF92400E' },
  Pagada: { fondo: 'FFD1FAE5', texto: 'FF065F46' },
  Completada: { fondo: 'FFE5E7EB', texto: 'FF4B5563' },
  Canje: { fondo: 'FFDBEAFE', texto: 'FF1E3A8A' },
}

type Valor = string | number | Date | null
type Alineacion = 'left' | 'center' | 'right'

interface ColumnaExcel {
  titulo: string
  ancho: number
  valor: (venta: ResumenVenta) => Valor
  formato?: string
  alinear?: Alineacion
}

/** "AAAA-MM-DD" como fecha de Excel, a medianoche UTC para que ninguna zona horaria la corra de día. */
const comoFecha = (iso: string) => {
  const [anio, mes, dia] = iso.split('-').map(Number)
  return new Date(Date.UTC(anio, mes - 1, dia))
}

const fechaDeVenta = (venta: ResumenVenta) => venta.fechaVenta.slice(0, 10)

// Todas las columnas de la hoja (en pantalla se juntan para que quepan; en Excel no hace falta).
const COLUMNAS: ColumnaExcel[] = [
  { titulo: 'ID venta', ancho: 11, valor: (v) => v.codigoVenta, alinear: 'center' },
  { titulo: 'Fecha de venta', ancho: 13, valor: (v) => comoFecha(fechaDeVenta(v)), formato: 'dd/mm/yyyy', alinear: 'center' },
  { titulo: 'Mes', ancho: 9, valor: (v) => mesCorto(fechaDeVenta(v)), alinear: 'center' },
  { titulo: 'ID paciente', ancho: 11, valor: (v) => v.codigoPaciente, alinear: 'center' },
  { titulo: 'Paciente', ancho: 26, valor: (v) => v.paciente },
  { titulo: 'DNI', ancho: 12, valor: (v) => v.dni, alinear: 'center' },
  { titulo: 'Producto', ancho: 36, valor: (v) => v.paquete },
  { titulo: 'Tipo de precio', ancho: 38, valor: tipoDePrecio },
  { titulo: 'Precio acordado', ancho: 13, valor: (v) => v.precioAplicado, formato: MONEDA, alinear: 'right' },
  { titulo: 'Precio de lista', ancho: 13, valor: (v) => v.precioLista, formato: MONEDA, alinear: 'right' },
  { titulo: 'Descuento', ancho: 12, valor: (v) => v.descuento, formato: MONEDA, alinear: 'right' },
  { titulo: 'Sesiones incluidas', ancho: 11, valor: (v) => v.sesionesIncluidas, formato: '0', alinear: 'center' },
  { titulo: 'Monto pagado', ancho: 13, valor: (v) => v.montoPagado, formato: MONEDA, alinear: 'right' },
  { titulo: 'Cobrado a la fecha', ancho: 13, valor: (v) => v.cobrado, formato: MONEDA, alinear: 'right' },
  { titulo: 'Saldo pendiente', ancho: 13, valor: (v) => v.saldoPendiente, formato: MONEDA, alinear: 'right' },
  { titulo: 'Sesiones usadas', ancho: 10, valor: (v) => v.sesionesUsadas, formato: '0', alinear: 'center' },
  { titulo: 'Sesiones por usar', ancho: 10, valor: (v) => v.sesionesPorUsar, formato: '0', alinear: 'center' },
  { titulo: 'Estado', ancho: 13, valor: estadoDeLaVenta, alinear: 'center' },
  { titulo: 'Alerta', ancho: 26, valor: alertaDeLaVenta },
  { titulo: 'Motivo de consulta', ancho: 32, valor: (v) => v.motivosConsulta },
]

const indiceDe = (titulo: string) => COLUMNAS.findIndex((columna) => columna.titulo === titulo) + 1

const linea = { style: 'thin', color: { argb: COLOR_BORDE } } as const
const BORDES: Partial<Borders> = { top: linea, left: linea, bottom: linea, right: linea }

const relleno = (argb: string) => ({ type: 'pattern', pattern: 'solid', fgColor: { argb } }) as const

/** La franja azul de arriba: el logo a la izquierda y el título a la derecha. */
function dibujarBanda(hoja: Worksheet, logo: LogoImagen, idLogo: number) {
  hoja.mergeCells(FILA_BANDA, 1, FILA_BANDA, COLUMNAS.length)
  const banda = hoja.getCell(FILA_BANDA, 1)
  banda.value = 'Ventas'
  banda.fill = relleno(AZUL)
  banda.font = { name: 'Calibri', size: 20, bold: true, color: { argb: BLANCO } }
  banda.alignment = { horizontal: 'right', vertical: 'middle', indent: 1 }
  hoja.getRow(FILA_BANDA).height = 44

  // El logo se ancla con un desplazamiento exacto (en EMU, la unidad de Excel: 9525 por píxel) para dejarle margen
  // a la izquierda y centrarlo en la franja; el desplazamiento "fraccional" de ExcelJS depende del ancho de la columna.
  const anchoLogo = 196
  const altoLogo = Math.round((anchoLogo * logo.alto) / logo.ancho)
  const posicion = {
    tl: { nativeCol: 0, nativeColOff: 20 * 9525, nativeRow: 0, nativeRowOff: Math.round(((44 * 4) / 3 - altoLogo) / 2) * 9525 },
    ext: { width: anchoLogo, height: altoLogo },
  }
  hoja.addImage(idLogo, posicion as unknown as Parameters<Worksheet['addImage']>[1])
}

/** Debajo de la franja: cuándo se exportó, cuántos pagos hay y qué se buscó. */
function dibujarInformacion(hoja: Worksheet, total: number, buscar: string) {
  hoja.mergeCells(FILA_INFO, 1, FILA_INFO, COLUMNAS.length)
  const celda = hoja.getCell(FILA_INFO, 1)
  celda.value = `Exportado el ${formatearFecha(hoyISO())} a las ${horaActual()}  ·  ${total} ${total === 1 ? 'pago' : 'pagos'}${buscar ? `  ·  Búsqueda: "${buscar}"` : ''}`
  celda.fill = relleno(AZUL_SUAVE)
  celda.font = { name: 'Calibri', size: 10, color: { argb: AZUL } }
  celda.alignment = { horizontal: 'left', vertical: 'middle', indent: 1 }
  hoja.getRow(FILA_INFO).height = 22
  hoja.getRow(FILA_INFO + 1).height = 8
}

function dibujarEncabezado(hoja: Worksheet) {
  COLUMNAS.forEach((columna, indice) => {
    const celda = hoja.getCell(FILA_ENCABEZADO, indice + 1)
    celda.value = columna.titulo
    celda.fill = relleno(AZUL)
    celda.font = { name: 'Calibri', size: 10, bold: true, color: { argb: BLANCO } }
    celda.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true }
    celda.border = BORDES
  })
  hoja.getRow(FILA_ENCABEZADO).height = 34
}

/** El estado se pinta como una etiqueta de color y la alerta va en rojo, igual que en pantalla. */
function resaltar(celda: Cell, columna: ColumnaExcel, venta: ResumenVenta) {
  if (columna.titulo === 'Estado') {
    const color = COLOR_ESTADO[estadoDeLaVenta(venta)]
    celda.fill = relleno(color.fondo)
    celda.font = { name: 'Calibri', size: 10, bold: true, color: { argb: color.texto } }
  } else if (columna.titulo === 'Alerta' && alertaDeLaVenta(venta)) {
    celda.font = { name: 'Calibri', size: 10, bold: true, color: { argb: ROJO } }
  } else if (columna.titulo === 'Saldo pendiente' || columna.titulo === 'ID venta') {
    celda.font = { name: 'Calibri', size: 10, bold: true, color: { argb: TEXTO } }
  }
}

function dibujarFilas(hoja: Worksheet, ventas: ResumenVenta[]): number {
  ventas.forEach((venta, indice) => {
    const numeroFila = FILA_ENCABEZADO + 1 + indice
    COLUMNAS.forEach((columna, posicion) => {
      const celda = hoja.getCell(numeroFila, posicion + 1)
      celda.value = columna.valor(venta) ?? '-'
      if (columna.formato) celda.numFmt = columna.formato
      celda.font = { name: 'Calibri', size: 10, color: { argb: TEXTO } }
      celda.alignment = { horizontal: columna.alinear ?? 'left', vertical: 'middle', wrapText: true }
      celda.border = BORDES
      if (indice % 2 === 1) celda.fill = relleno(FILA_ALTERNA)
      resaltar(celda, columna, venta)
    })
    hoja.getRow(numeroFila).height = 22
  })
  return FILA_ENCABEZADO + ventas.length
}

/** Los totales: lo pagado (con fórmula, para que se recalcule al filtrar) y el saldo que sigue por cobrar. */
function dibujarTotales(hoja: Worksheet, ventas: ResumenVenta[], ultimaFila: number) {
  const fila = ultimaFila + 1
  const pagado = ventas.reduce((suma, venta) => suma + venta.montoPagado, 0)
  // El saldo vigente de cada venta está en su último pago: sumar todos los saldos contaría de más.
  const porCobrar = ventas.filter((venta) => venta.esUltimoPago).reduce((suma, venta) => suma + (venta.saldoPendiente ?? 0), 0)
  const columnaPagado = indiceDe('Monto pagado')
  const letraPagado = hoja.getColumn(columnaPagado).letter

  COLUMNAS.forEach((_, indice) => {
    const celda = hoja.getCell(fila, indice + 1)
    celda.fill = relleno(AZUL_SUAVE)
    celda.font = { name: 'Calibri', size: 11, bold: true, color: { argb: AZUL } }
    celda.border = { top: { style: 'medium', color: { argb: AZUL } }, bottom: linea }
    celda.alignment = { horizontal: 'right', vertical: 'middle' }
  })
  hoja.getCell(fila, 1).value = 'Totales'
  hoja.getCell(fila, 1).alignment = { horizontal: 'left', vertical: 'middle', indent: 1 }
  hoja.getCell(fila, columnaPagado).value = { formula: `SUBTOTAL(109,${letraPagado}${FILA_ENCABEZADO + 1}:${letraPagado}${ultimaFila})`, result: pagado }
  hoja.getCell(fila, columnaPagado).numFmt = MONEDA
  hoja.getCell(fila, indiceDe('Saldo pendiente')).value = porCobrar
  hoja.getCell(fila, indiceDe('Saldo pendiente')).numFmt = MONEDA
  hoja.getRow(fila).height = 26

  hoja.mergeCells(fila + 1, 1, fila + 1, COLUMNAS.length)
  const nota = hoja.getCell(fila + 1, 1)
  nota.value = 'El saldo pendiente total suma solo el último pago de cada venta, que es donde el saldo sigue vigente.'
  nota.font = { name: 'Calibri', size: 9, italic: true, color: { argb: GRIS } }
  nota.alignment = { horizontal: 'left', vertical: 'middle', indent: 1 }
}

/** Genera el Excel de ventas (con el diseño de la marca) y lo descarga. */
export async function exportarVentasExcel(ventas: ResumenVenta[], buscar: string) {
  const [{ default: ExcelJS }, logo] = await Promise.all([import('exceljs'), cargarLogo()])
  const libro = new ExcelJS.Workbook()
  libro.creator = 'Kinetia'
  libro.title = 'Ventas'
  libro.created = new Date()

  const hoja = libro.addWorksheet('Ventas', {
    properties: { tabColor: { argb: AZUL } },
    views: [{ showGridLines: false, state: 'frozen', ySplit: FILA_ENCABEZADO }],
    pageSetup: { orientation: 'landscape', paperSize: 9, fitToPage: true, fitToWidth: 1, fitToHeight: 0, margins: { left: 0.4, right: 0.4, top: 0.5, bottom: 0.6, header: 0.3, footer: 0.3 } },
  })
  COLUMNAS.forEach((columna, indice) => (hoja.getColumn(indice + 1).width = columna.ancho))

  dibujarBanda(hoja, logo, libro.addImage({ base64: logo.dataUrl, extension: 'png' }))
  dibujarInformacion(hoja, ventas.length, buscar)
  dibujarEncabezado(hoja)
  const ultimaFila = dibujarFilas(hoja, ventas)
  dibujarTotales(hoja, ventas, ultimaFila)

  hoja.autoFilter = { from: { row: FILA_ENCABEZADO, column: 1 }, to: { row: Math.max(ultimaFila, FILA_ENCABEZADO), column: COLUMNAS.length } }
  hoja.pageSetup.printTitlesRow = `${FILA_ENCABEZADO}:${FILA_ENCABEZADO}`
  hoja.headerFooter.oddFooter = '&L&8Kinetia · Centro de terapia física y rehabilitación&R&8Página &P de &N'

  const datos = await libro.xlsx.writeBuffer()
  descargarArchivo(new Blob([datos], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), `ventas-${hoyISO()}.xlsx`)
}
