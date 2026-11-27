
import type { jsPDF } from 'jspdf'
import type { CellDef, UserOptions } from 'jspdf-autotable'

import { cargarLogo, type LogoImagen } from '@/lib/cargarLogo'
import {
  formatearFecha,
  formatearSoles,
  horaActual,
  hoyISO,
} from '@/lib/texto'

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

import { GRUPOS_EVALUACION, type ClaveEvaluacion } from '../evaluacion'
import type { HistoriaClinica } from '../types'

type Documento = jsPDF & {
  lastAutoTable?: {
    finalY: number
  }
}

type Color = [number, number, number]

const AZUL: Color = [0, 18, 66]
const GRIS: Color = [100, 108, 130]
const AZUL_CLARO: Color = [239, 243, 250]
const BLANCO: Color = [255, 255, 255]
// Cabeceras de las tablas de pagos y sesiones: ese azul (el de la librería de tablas) con la letra oscura del texto de las tablas
const AZUL_CABECERA: Color = [41, 128, 185]
const TEXTO_CABECERA: Color = [30, 30, 45]

const MARGEN = 14
const ALTO_ENCABEZADO = 34
const INICIO_CONTENIDO = ALTO_ENCABEZADO + 10
const ESPACIO_PIE = 20

const ESTILO_TABLA: Partial<UserOptions> = {
  margin: {
    top: INICIO_CONTENIDO,
    bottom: ESPACIO_PIE,
    left: MARGEN,
    right: MARGEN,
  },

  styles: {
    font: 'helvetica',
    fontSize: 8,
    cellPadding: 2.5,
    textColor: [30, 30, 45],
    lineColor: [220, 224, 235],
    lineWidth: 0.15,
    valign: 'middle',
    overflow: 'linebreak',
  },

  headStyles: {
    fillColor: AZUL,
    textColor: BLANCO,
    fontStyle: 'bold',
    cellPadding: 3,
  },

  footStyles: {
    fillColor: AZUL_CLARO,
    textColor: AZUL,
    fontStyle: 'bold',
    cellPadding: 3,
  },

  alternateRowStyles: {
    fillColor: [247, 248, 252],
  },

  showHead: 'everyPage',
}

const paraNombreDeArchivo = (texto: string) =>
  texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .toLowerCase()

function anchoContenido(doc: Documento): number {
  return doc.internal.pageSize.getWidth() - MARGEN * 2
}

function dibujarEncabezados(
  doc: Documento,
  logo: LogoImagen,
  exportadoEl: string
) {
  const ancho = doc.internal.pageSize.getWidth()
  const total = doc.getNumberOfPages()

  const altoLogo = 8
  const anchoLogo = (altoLogo * logo.ancho) / logo.alto

  for (let pagina = 1; pagina <= total; pagina++) {
    doc.setPage(pagina)

    // Fondo azul institucional
    doc.setFillColor(...AZUL)
    doc.rect(
      0,
      0,
      ancho,
      ALTO_ENCABEZADO,
      'F'
    )

    // Logo centrado
    doc.addImage(
      logo.dataUrl,
      'PNG',
      (ancho - anchoLogo) / 2,
      5,
      anchoLogo,
      altoLogo
    )

    // Título principal
    doc.setTextColor(...BLANCO)
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(12)

    doc.text(
      'HISTORIA CLÍNICA',
      ancho / 2,
      19,
      { align: 'center' }
    )

    // Nombre del centro
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(7)

    doc.text(
      'CENTRO DE TERAPIA FÍSICA Y REHABILITACIÓN',
      ancho / 2,
      23,
      { align: 'center' }
    )

    // Fecha de exportación
    doc.setFontSize(7)
    doc.setTextColor(215, 223, 239)

    doc.text(
      `Exportado el ${exportadoEl}`,
      ancho / 2,
      29,
      { align: 'center' }
    )
  }
}

function dibujarPies(doc: Documento) {
  const { width: ancho, height: alto } =
    doc.internal.pageSize

  const total = doc.getNumberOfPages()

  for (let pagina = 1; pagina <= total; pagina++) {
    doc.setPage(pagina)

    doc.setDrawColor(220, 224, 235)
    doc.setLineWidth(0.3)

    doc.line(
      MARGEN,
      alto - 14,
      ancho - MARGEN,
      alto - 14
    )

    doc.setTextColor(...GRIS)
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(7.5)

    doc.text(
      'KINETIA | Centro de terapia física y rehabilitación',
      MARGEN,
      alto - 8
    )

    doc.setTextColor(...AZUL)
    doc.setFont('helvetica', 'bold')

    doc.text(
      `Página ${pagina} de ${total}`,
      ancho - MARGEN,
      alto - 8,
      { align: 'right' }
    )
  }
}

function tituloDeSeccion(
  doc: Documento,
  texto: string,
  y: number
): number {
  const ancho = doc.internal.pageSize.getWidth()
  const alto = doc.internal.pageSize.getHeight()

  let arriba = y

  if (arriba > alto - ESPACIO_PIE - 20) {
    doc.addPage()
    arriba = INICIO_CONTENIDO
  }

  doc.setFillColor(...AZUL_CLARO)

  doc.roundedRect(
    MARGEN,
    arriba - 5,
    ancho - MARGEN * 2,
    9,
    1.5,
    1.5,
    'F'
  )

  doc.setFillColor(...AZUL)

  doc.roundedRect(
    MARGEN,
    arriba - 5,
    1.5,
    9,
    0.5,
    0.5,
    'F'
  )

  doc.setTextColor(...AZUL)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(9)

  doc.text(
    texto.toUpperCase(),
    MARGEN + 5,
    arriba + 1
  )

  return arriba + 9
}

function textoSuave(
  doc: Documento,
  texto: string,
  y: number
): number {
  const alto = doc.internal.pageSize.getHeight()
  const lineas = doc.splitTextToSize(
    texto,
    anchoContenido(doc)
  )

  const altoLinea = 4.2

  let posicion = y + 4

  doc.setTextColor(...GRIS)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9)

  for (const linea of lineas) {
    if (posicion > alto - ESPACIO_PIE - 8) {
      doc.addPage()
      posicion = INICIO_CONTENIDO
    }

    doc.text(linea, MARGEN, posicion)
    posicion += altoLinea
  }

  return posicion
}

export async function exportarHistoriaPdf({
  paciente,
  evaluacion,
  pagos,
  sesiones,
  sesionGratis,
}: HistoriaClinica) {

  const [
    { jsPDF: JsPdf },
    { default: autoTable },
    logo,
  ] = await Promise.all([
    import('jspdf'),
    import('jspdf-autotable'),
    cargarLogo(),
  ])

  const doc = new JsPdf({
    unit: 'mm',
    format: 'a4',
  }) as Documento
  const dibujarTabla = (
    opciones: UserOptions
  ): number => {
    autoTable(doc, {
      ...ESTILO_TABLA,
      ...opciones,
    })

    return (
      doc.lastAutoTable?.finalY ??
      (opciones.startY || INICIO_CONTENIDO)
    )
  }

  doc.setTextColor(...AZUL)
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(16)

  doc.text(
    nombreCompleto(paciente).toUpperCase(),
    MARGEN,
    INICIO_CONTENIDO
  )

  doc.setTextColor(...GRIS)
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9)

  doc.text(
    `Código: ${paciente.codigo}  |  DNI: ${paciente.dni}`,
    MARGEN,
    INICIO_CONTENIDO + 6
  )

  doc.setDrawColor(220, 224, 235)

  doc.line(
    MARGEN,
    INICIO_CONTENIDO + 10,
    doc.internal.pageSize.getWidth() - MARGEN,
    INICIO_CONTENIDO + 10
  )

  let y = tituloDeSeccion(
    doc,
    '01 · Datos personales',
    INICIO_CONTENIDO + 17
  )

  const datos: [string, string][] = [
    ['Nombres', paciente.nombres],
    ['Apellidos', paciente.apellidos],
    ['DNI', paciente.dni],
    [
      'Fecha de nacimiento',
      fechaNacimientoConEdad(paciente.fechaNacimiento),
    ],
    ['Género', ETIQUETA_GENERO[paciente.genero]],
    ['Teléfono', paciente.telefono],
    ['¿Cómo se enteró?', paciente.canalCaptacion],
    ['Registrado por', paciente.registradoPor],
  ]

  const filasDatos = Array.from(
    { length: Math.ceil(datos.length / 2) },
    (_, i) => {
      const primera = datos[i * 2]
      const segunda = datos[i * 2 + 1]

      return [
        primera[0],
        primera[1],
        segunda?.[0] ?? '',
        segunda?.[1] ?? '',
      ]
    }
  )

  y = dibujarTabla({
    startY: y,
    theme: 'plain',
    body: filasDatos,

    styles: {
      fontSize: 8.5,
      cellPadding: 3,
      minCellHeight: 8,
    },

    columnStyles: {
      0: {
        fontStyle: 'bold',
        textColor: GRIS,
        cellWidth: 34,
      },
      1: {
        cellWidth: 57,
      },
      2: {
        fontStyle: 'bold',
        textColor: GRIS,
        cellWidth: 34,
      },
      3: {
        cellWidth: 57,
      },
    },
  })

  y = tituloDeSeccion(
    doc,
    '02 · Evaluación',
    y + 9
  )

  if (!evaluacion) {
    y = textoSuave(
      doc,
      'Todavía no se ha completado la evaluación.',
      y
    )
  } else {
    const ancho = anchoContenido(doc)
    const texto = (clave: ClaveEvaluacion) => evaluacion[clave] || '-'

    // Toda la hoja es UNA tabla pegada, como el formato original. Se arma sobre una cuadrícula de 12 columnas
    // (así caben bloques de 1, 2, 3 y 4 celdas) más una columna fija casi invisible al inicio (ver `unir`).
    const COLUMNAS = 12
    const ANCHO_UNION = 0.1
    const celdaCabecera = (contenido: string, columnas: number): CellDef => ({
      content: contenido,
      colSpan: columnas,
      styles: { fillColor: AZUL_CABECERA, textColor: TEXTO_CABECERA, fontStyle: 'bold', fontSize: 7.5, halign: 'center', valign: 'middle' },
    })
    const celdaTexto = (contenido: string, columnas: number): CellDef => ({
      content: contenido,
      colSpan: columnas,
      styles: { minCellHeight: 14, valign: 'top' },
    })
    const celdaEtiqueta = (contenido: string, columnas: number): CellDef => ({
      content: contenido,
      colSpan: columnas,
      styles: { minCellHeight: 14, valign: 'top', fontStyle: 'bold', textColor: GRIS },
    })
    // Esa celda invisible abarca todas las filas de un bloque: así su encabezado y su contenido no se separan al cortar de página
    const unir = (filas: number): CellDef => ({
      content: '',
      rowSpan: filas,
      styles: { cellPadding: 0, lineWidth: 0, fillColor: false, minCellHeight: 0 },
    })

    const filas: CellDef[][] = []
    for (const grupo of GRUPOS_EVALUACION) {
      if (grupo.tipo === 'columnas') {
        const columnasPorCampo = COLUMNAS / grupo.campos.length
        filas.push([unir(2), ...grupo.campos.map((campo) => celdaCabecera(campo.etiqueta, columnasPorCampo))])
        filas.push(grupo.campos.map((campo) => celdaTexto(texto(campo.clave), columnasPorCampo)))
      } else {
        filas.push([
          unir(grupo.filas.length + 1),
          celdaCabecera('Puntos críticos', 6),
          celdaCabecera('Puntos críticos', 6),
        ])
        for (const [izquierda, derecha] of grupo.filas) {
          filas.push([
            celdaEtiqueta(izquierda.etiqueta, 2),
            celdaTexto(texto(izquierda.clave), 4),
            celdaEtiqueta(derecha.etiqueta, 2),
            celdaTexto(texto(derecha.clave), 4),
          ])
        }
      }
    }

    const anchoColumna = (ancho - ANCHO_UNION) / COLUMNAS
    y = dibujarTabla({
      startY: y + 3,
      theme: 'grid',
      body: filas,
      rowPageBreak: 'avoid',
      alternateRowStyles: {},
      columnStyles: {
        0: { cellWidth: ANCHO_UNION },
        ...Object.fromEntries(Array.from({ length: COLUMNAS }, (_, i) => [i + 1, { cellWidth: anchoColumna }])),
      },
    })

    if (!evaluacion.completa) {
      y = textoSuave(
        doc,
        'La evaluación todavía no está completa.',
        y + 1
      )
    }
  }

  y = tituloDeSeccion(
    doc,
    '03 · Registro de sesiones',
    y + 9
  )

  if (sesiones.length === 0) {
    y = textoSuave(
      doc,
      'Todavía no tiene sesiones registradas.',
      y
    )
  } else {

    y = dibujarTabla({
      startY: y,

      head: [[
        'Fecha',
        'Hora',
        'Sesión',
        'Atendió',
        'Estado',
        'Observaciones',
      ]],

      body: sesiones.map((sesion) => [
        fechaDeLaSesion(sesion),

        horaDeLaSesion(sesion),

        sesion.codigoVenta
          ? `${etiquetaNumeroSesion(sesion)}\n${sesion.codigoVenta}`
          : etiquetaNumeroSesion(sesion),

        sesion.fisioterapeuta,

        etiquetaEstado(sesion),

        notasDeLaSesion(sesion).join('\n') || '-',
      ]),

      columnStyles: {
        0: {
          cellWidth: 20,
        },
        1: {
          cellWidth: 15,
        },
        2: {
          cellWidth: 23,
        },
        3: {
          cellWidth: 30,
        },
        4: {
          cellWidth: 23,
        },
      },

      headStyles: {
        fontSize: 7.5,
      },

      bodyStyles: {
        minCellHeight: 9,
        valign: 'middle',
      },
    })
  }

  y = tituloDeSeccion(
    doc,
    '04 · Historial de pagos',
    y + 9
  )

  if (pagos.length === 0) {
    y = textoSuave(
      doc,
      'Todavía no tiene pagos registrados.',
      y
    )
  } else {

    // Suma de pagos
    const total = pagos.reduce(
      (suma, pago) => suma + pago.montoPagado,
      0
    )

    y = dibujarTabla({
      startY: y,

      head: [[
        'Fecha de pago',
        'Venta',
        'Paquete',
        'Precio',
        'Monto pagado',
        'Medio de pago',
        'Registró',
      ]],

      body: pagos.map((pago) => [
        fechaDelPago(pago),

        pago.codigoVenta,

        motivoDeConsulta(pago)
          ? `${pago.paquete}\nMotivo: ${motivoDeConsulta(pago)}`
          : pago.paquete,

        origenDelPrecio(pago),

        formatearSoles(pago.montoPagado),

        pago.medioPago,

        pago.registradoPor,
      ]),

      foot: [[
        '',
        '',
        '',
        'TOTAL PAGADO',
        formatearSoles(total),
        '',
        '',
      ]],

      showFoot: 'lastPage',

      columnStyles: {
        0: {
          cellWidth: 26,
        },
        1: {
          cellWidth: 15,
        },
        4: {
          cellWidth: 22,
          halign: 'right',
          fontStyle: 'bold',
        },
        5: {
          cellWidth: 24,
        },
        6: {
          cellWidth: 20,
        },
      },

      headStyles: {
        fontSize: 7,
      },

      bodyStyles: {
        minCellHeight: 8,
      },
    })
  }

  if (sesionGratis) {

    const detalle = sesionGratis.canjeadaEl
      ? `la canjeó el ${formatearFecha(sesionGratis.canjeadaEl)}`
      : `puede canjearla hasta el ${formatearFecha(sesionGratis.venceEn)}`

    y = tituloDeSeccion(
      doc,
      '05 · Beneficios',
      y + 9
    )

    // Caja informativa
    const ancho = anchoContenido(doc)

    const texto = `Ganó una sesión gratis: ${detalle}.`

    const lineas = doc.splitTextToSize(
      texto,
      ancho - 12
    )

    const altoCaja = Math.max(
      14,
      lineas.length * 4.5 + 8
    )

    const altoPagina = doc.internal.pageSize.getHeight()

    if (y + altoCaja > altoPagina - ESPACIO_PIE - 5) {
      doc.addPage()
      y = INICIO_CONTENIDO
    }

    doc.setFillColor(...AZUL_CLARO)

    doc.roundedRect(
      MARGEN,
      y,
      ancho,
      altoCaja,
      2,
      2,
      'F'
    )

    doc.setFillColor(...AZUL)

    doc.roundedRect(
      MARGEN,
      y,
      1.5,
      altoCaja,
      0.5,
      0.5,
      'F'
    )

    doc.setFont('helvetica', 'normal')
    doc.setFontSize(9)
    doc.setTextColor(...AZUL)

    doc.text(
      lineas,
      MARGEN + 6,
      y + 8
    )
  }

  const exportadoEl = `${formatearFecha(hoyISO())} ${horaActual()}`

  dibujarEncabezados(
    doc,
    logo,
    exportadoEl
  )

  dibujarPies(doc)

  doc.save(
    `historia-clinica-${paciente.codigo}-${paraNombreDeArchivo(paciente.apellidos)}.pdf`
  )
}
