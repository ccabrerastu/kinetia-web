import type { jsPDF } from 'jspdf'
import type { UserOptions } from 'jspdf-autotable'
import { cargarLogo, type LogoImagen } from '@/lib/cargarLogo'
import { formatearFecha, formatearSoles, horaActual, hoyISO } from '@/lib/texto'
import {
  ETIQUETA_GENERO,
  etiquetaEstado,
  etiquetaNumeroSesion,
  fechaDeLaSesion,
  fechaDelPago,
  fechaNacimientoConEdad,
  horaDeLaSesion,
  motivoDeConsulta,
  nombreCompleto,
  notasDeLaSesion,
  origenDelPrecio,
} from '../formato'
import type { HistoriaClinica } from '../types'

type Documento = jsPDF & { lastAutoTable?: { finalY: number } }
type Color = [number, number, number]

const AZUL: Color = [0, 18, 66] // el azul de la marca
const GRIS: Color = [100, 108, 130]
const MARGEN = 14
const ALTO_ENCABEZADO = 20
const INICIO_CONTENIDO = ALTO_ENCABEZADO + 10
const ESPACIO_PIE = 20

const ESTILO_TABLA: Partial<UserOptions> = {
  margin: { top: INICIO_CONTENIDO, bottom: ESPACIO_PIE, left: MARGEN, right: MARGEN },
  styles: { font: 'helvetica', fontSize: 8, cellPadding: 1.8, textColor: [30, 30, 45], lineColor: [220, 224, 235], lineWidth: 0.1, valign: 'top' },
  headStyles: { fillColor: AZUL, textColor: 255, fontStyle: 'bold' },
  footStyles: { fillColor: [235, 238, 247], textColor: AZUL, fontStyle: 'bold' },
  alternateRowStyles: { fillColor: [247, 248, 252] },
}

/** Quita tildes y símbolos para armar el nombre del archivo. */
const paraNombreDeArchivo = (texto: string) =>
  texto
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .toLowerCase()

/** Franja azul con el logo, el título y la fecha de exportación, en todas las páginas. */
function dibujarEncabezados(doc: Documento, logo: LogoImagen, exportadoEl: string) {
  const ancho = doc.internal.pageSize.getWidth()
  const altoLogo = 7
  for (let pagina = 1; pagina <= doc.getNumberOfPages(); pagina++) {
    doc.setPage(pagina)
    doc.setFillColor(...AZUL)
    doc.rect(0, 0, ancho, ALTO_ENCABEZADO, 'F')
    doc.addImage(logo.dataUrl, 'PNG', MARGEN, (ALTO_ENCABEZADO - altoLogo) / 2, (altoLogo * logo.ancho) / logo.alto, altoLogo)
    doc.setTextColor(255, 255, 255)
    doc.setFont('helvetica', 'bold').setFontSize(12)
    doc.text('Historia clínica', ancho - MARGEN, 9, { align: 'right' })
    doc.setFont('helvetica', 'normal').setFontSize(8)
    doc.text(`Exportado el ${exportadoEl}`, ancho - MARGEN, 14.5, { align: 'right' })
  }
}

/** Pie con el nombre del centro y "Página X de Y", en todas las páginas. */
function dibujarPies(doc: Documento) {
  const { width: ancho, height: alto } = doc.internal.pageSize
  const total = doc.getNumberOfPages()
  for (let pagina = 1; pagina <= total; pagina++) {
    doc.setPage(pagina)
    doc.setDrawColor(220, 224, 235)
    doc.line(MARGEN, alto - 13, ancho - MARGEN, alto - 13)
    doc.setTextColor(...GRIS)
    doc.setFont('helvetica', 'normal').setFontSize(8)
    doc.text('Kinetia · Centro de terapia física y rehabilitación', MARGEN, alto - 8)
    doc.text(`Página ${pagina} de ${total}`, ancho - MARGEN, alto - 8, { align: 'right' })
  }
}

/** Título de una sección; si queda muy abajo en la página, pasa a la siguiente. Devuelve dónde empieza lo que sigue. */
function tituloDeSeccion(doc: Documento, texto: string, y: number): number {
  let arriba = y
  if (arriba > doc.internal.pageSize.getHeight() - 45) {
    doc.addPage()
    arriba = INICIO_CONTENIDO
  }
  doc.setTextColor(...AZUL)
  doc.setFont('helvetica', 'bold').setFontSize(11)
  doc.text(texto, MARGEN, arriba)
  return arriba + 3
}

function textoSuave(doc: Documento, texto: string, y: number): number {
  doc.setTextColor(...GRIS)
  doc.setFont('helvetica', 'normal').setFontSize(9)
  doc.text(texto, MARGEN, y + 4)
  return y + 8
}

/** Genera el PDF de la historia clínica y lo descarga. */
export async function exportarHistoriaPdf({ paciente, pagos, sesiones, sesionGratis }: HistoriaClinica) {
  const [{ jsPDF: JsPdf }, { default: autoTable }, logo] = await Promise.all([import('jspdf'), import('jspdf-autotable'), cargarLogo()])
  const doc = new JsPdf({ unit: 'mm', format: 'a4' }) as Documento
  const dibujarTabla = (opciones: UserOptions): number => {
    autoTable(doc, { ...ESTILO_TABLA, ...opciones })
    return (doc.lastAutoTable?.finalY ?? opciones.startY) as number
  }

  // ---- paciente
  doc.setTextColor(...AZUL)
  doc.setFont('helvetica', 'bold').setFontSize(16)
  doc.text(nombreCompleto(paciente), MARGEN, INICIO_CONTENIDO)
  doc.setTextColor(...GRIS)
  doc.setFont('helvetica', 'normal').setFontSize(9)
  doc.text(`Código ${paciente.codigo} · DNI ${paciente.dni}`, MARGEN, INICIO_CONTENIDO + 5.5)

  // ---- datos personales (cuatro columnas: etiqueta, dato, etiqueta, dato)
  let y = tituloDeSeccion(doc, 'Datos personales', INICIO_CONTENIDO + 15)
  const datos: [string, string][] = [
    ['Nombres', paciente.nombres],
    ['Apellidos', paciente.apellidos],
    ['DNI', paciente.dni],
    ['Fecha de nacimiento', fechaNacimientoConEdad(paciente.fechaNacimiento)],
    ['Género', ETIQUETA_GENERO[paciente.genero]],
    ['Teléfono', paciente.telefono],
    ['¿Cómo se enteró?', paciente.canalCaptacion],
    ['Registrado por', paciente.registradoPor],
  ]
  const filasDatos = Array.from({ length: datos.length / 2 }, (_, i) => [...datos[i * 2], ...datos[i * 2 + 1]])
  y = dibujarTabla({
    startY: y,
    theme: 'plain',
    body: filasDatos,
    columnStyles: { 0: { fontStyle: 'bold', textColor: GRIS, cellWidth: 34 }, 1: { cellWidth: 57 }, 2: { fontStyle: 'bold', textColor: GRIS, cellWidth: 34 }, 3: { cellWidth: 57 } },
  })

  // ---- pagos
  y = tituloDeSeccion(doc, 'Pagos', y + 9)
  if (pagos.length === 0) {
    y = textoSuave(doc, 'Todavía no tiene pagos.', y)
  } else {
    const total = pagos.reduce((suma, pago) => suma + pago.montoPagado, 0)
    y = dibujarTabla({
      startY: y,
      head: [['Fecha de pago', 'Venta', 'Paquete', 'Precio', 'Monto', 'Medio de pago', 'Registró']],
      body: pagos.map((pago) => [
        fechaDelPago(pago),
        pago.codigoVenta,
        motivoDeConsulta(pago) ? `${pago.paquete}\nMotivo: ${motivoDeConsulta(pago)}` : pago.paquete,
        origenDelPrecio(pago),
        formatearSoles(pago.montoPagado),
        pago.medioPago,
        pago.registradoPor,
      ]),
      foot: [['', '', '', 'Total pagado', formatearSoles(total), '', '']],
      showFoot: 'lastPage',
      columnStyles: { 0: { cellWidth: 26 }, 1: { cellWidth: 15 }, 4: { cellWidth: 19, halign: 'right' }, 5: { cellWidth: 24 }, 6: { cellWidth: 20 } },
    })
  }

  // ---- sesiones
  y = tituloDeSeccion(doc, 'Sesiones', y + 9)
  if (sesiones.length === 0) {
    y = textoSuave(doc, 'Todavía no tiene sesiones.', y)
  } else {
    y = dibujarTabla({
      startY: y,
      head: [['Fecha', 'Hora', 'Sesión', 'Atendió', 'Estado', 'Observaciones']],
      body: sesiones.map((sesion) => [
        fechaDeLaSesion(sesion),
        horaDeLaSesion(sesion),
        sesion.codigoVenta ? `${etiquetaNumeroSesion(sesion)}\n${sesion.codigoVenta}` : etiquetaNumeroSesion(sesion),
        sesion.fisioterapeuta,
        etiquetaEstado(sesion),
        notasDeLaSesion(sesion).join('\n') || '-',
      ]),
      columnStyles: { 0: { cellWidth: 20 }, 1: { cellWidth: 13 }, 2: { cellWidth: 21 }, 3: { cellWidth: 30 }, 4: { cellWidth: 23 } },
    })
  }

  if (sesionGratis) {
    const detalle = sesionGratis.canjeadaEl ? `la canjeó el ${formatearFecha(sesionGratis.canjeadaEl)}` : `puede canjearla hasta el ${formatearFecha(sesionGratis.venceEn)}`
    textoSuave(doc, `Ganó una sesión gratis: ${detalle}.`, y + 4)
  }

  dibujarEncabezados(doc, logo, `${formatearFecha(hoyISO())} ${horaActual()}`)
  dibujarPies(doc)
  doc.save(`historia-clinica-${paciente.codigo}-${paraNombreDeArchivo(paciente.apellidos)}.pdf`)
}
