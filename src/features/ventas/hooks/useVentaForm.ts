import { useMemo, useState, type FormEvent } from 'react'
import { AL_CAMBIAR_HORARIO } from '@/features/citas/horario'
import type { Catalogos } from '@/features/catalogos/types'
import type { Paciente } from '@/features/pacientes/types'
import { erroresDeZod, erroresDelServidor, mostrarErrores, volverAlInicio } from '@/lib/formularios'
import { soloMonto } from '@/lib/texto'
import { derivarContexto, valoresDeAbono, valoresInicialesVenta, type ContextoVenta } from '../contexto'
import { crearVentaSchema, type VentaEntrada, type VentaFormValues } from '../schemas/venta.schema'
import type { InicioVenta, PagoPendiente, SolicitudVenta, Venta } from '../types'
import { registrarVenta } from '../ventas.api'

type Campo = keyof VentaEntrada
type Errores = Partial<Record<Campo, string>>

/** Pago ya registrado, con lo necesario para mostrar la confirmación. */
export interface PagoRegistrado {
  venta: Venta
  /** Primera cita agendada junto con el pago (no existe en un segundo abono). */
  cita: { fecha: string; hora: string; fisioterapeuta: string } | null
}

/** Cómo se llaman en el servidor los campos que pueden venir con error. */
const CAMPOS_SERVIDOR: Record<string, Campo> = {
  idPaciente: 'idPaciente',
  idVentaOrigen: 'idPaciente',
  idPaquete: 'idPaquete',
  idOrigenPrecio: 'idOrigenPrecio',
  idConvenio: 'idConvenio',
  montoPagado: 'montoPagado',
  idMedioPago: 'idMedioPago',
  idPatologias: 'idPatologias',
  motivoOtros: 'motivoOtros',
  'primeraCita.idFisioterapeuta': 'idFisioterapeuta',
  'primeraCita.fecha': 'fecha',
  'primeraCita.hora': 'hora',
}

/** Lo que se acepta al escribir en cada campo. */
const LIMPIAR: Partial<Record<keyof VentaFormValues, (valor: string) => string>> = {
  montoPagado: soloMonto,
}

/** Cambiar un campo obliga a rehacer otro (por ahora, solo en el horario de la primera cita). */
const AL_CAMBIAR: Partial<Record<keyof VentaFormValues, Partial<VentaFormValues>>> = AL_CAMBIAR_HORARIO

function aSolicitud(
  valores: VentaFormValues,
  contexto: ContextoVenta,
  paciente: Paciente,
  abono: PagoPendiente | null,
): SolicitudVenta {
  const comun = {
    idPaciente: paciente.idPaciente,
    idPaquete: Number(valores.idPaquete),
    idOrigenPrecio: Number(valores.idOrigenPrecio),
    idConvenio: contexto.requiereConvenio ? Number(valores.idConvenio) : undefined,
    montoPagado: Number(valores.montoPagado),
    idMedioPago: Number(valores.idMedioPago),
  }
  if (abono) return { ...comun, idVentaOrigen: abono.idVenta }

  return {
    ...comun,
    idPatologias: valores.idPatologias.map(Number),
    motivoOtros: contexto.requiereDetalle ? valores.motivoOtros : undefined,
    primeraCita: {
      idFisioterapeuta: Number(valores.idFisioterapeuta),
      fecha: valores.fecha,
      hora: valores.hora,
    },
  }
}

/**
 * Lógica del formulario de pago: valores, paciente, segundo abono, validación, envío y resultado.
 * Con `inicio` arranca ya con el paciente y el segundo abono elegidos (viene de la lista de pagos pendientes).
 */
export function useVentaForm(catalogos: Catalogos, inicio: InicioVenta | null = null) {
  const [valores, setValores] = useState<VentaFormValues>(() => {
    const iniciales = valoresInicialesVenta(catalogos)
    return inicio ? valoresDeAbono(iniciales, inicio.abono) : iniciales
  })
  const [errores, setErrores] = useState<Errores>({})
  const [paciente, setPaciente] = useState<Paciente | null>(inicio?.paciente ?? null)
  const [abono, setAbono] = useState<PagoPendiente | null>(inicio?.abono ?? null)
  const [comprobante, setComprobante] = useState<File | null>(null)
  const [errorServidor, setErrorServidor] = useState<string | null>(null)
  const [enviando, setEnviando] = useState(false)
  const [registrado, setRegistrado] = useState<PagoRegistrado | null>(null)

  const contexto = useMemo(() => derivarContexto(catalogos, valores, abono), [catalogos, valores, abono])

  const limpiarError = (campo: Campo) => {
    setErrores((actuales) => ({ ...actuales, [campo]: undefined }))
    setErrorServidor(null)
  }

  const cambiar = (campo: keyof VentaFormValues, valor: string) => {
    setValores((actuales) => ({ ...actuales, [campo]: LIMPIAR[campo]?.(valor) ?? valor, ...AL_CAMBIAR[campo] }))
    limpiarError(campo)
  }

  const alternarPatologia = (idPatologia: string) => {
    setValores((actuales) => ({
      ...actuales,
      idPatologias: actuales.idPatologias.includes(idPatologia)
        ? actuales.idPatologias.filter((id) => id !== idPatologia)
        : [...actuales.idPatologias, idPatologia],
    }))
    limpiarError('idPatologias')
  }

  const cambiarComprobante = (archivo: File | null) => {
    setComprobante(archivo)
    limpiarError('tieneComprobante')
  }

  const usarMontoCompleto = () => {
    if (contexto.limite !== null) cambiar('montoPagado', String(contexto.limite))
  }

  const elegirPaciente = (elegido: Paciente) => {
    setPaciente(elegido)
    limpiarError('idPaciente')
  }

  /** Pasa a registrar el segundo abono de un paciente que ya estaba elegido. */
  const activarAbono = (pendiente: PagoPendiente) => {
    setAbono(pendiente)
    setValores((actuales) => valoresDeAbono(actuales, pendiente))
  }

  /** Vuelve a registrar una venta nueva. */
  const cancelarAbono = () => {
    if (!abono) return
    setAbono(null)
    setValores((actuales) => ({ ...actuales, ...valoresInicialesVenta(catalogos), idMedioPago: actuales.idMedioPago }))
  }

  const quitarPaciente = () => {
    setPaciente(null)
    cancelarAbono()
  }

  const enviar = async (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault()
    if (enviando) return

    const entrada: VentaEntrada = {
      ...valores,
      idPaciente: paciente ? String(paciente.idPaciente) : '',
      tieneComprobante: comprobante !== null,
    }
    const validacion = crearVentaSchema(contexto).safeParse(entrada)
    if (!validacion.success || !paciente) {
      mostrarErrores(() => setErrores(validacion.success ? { idPaciente: 'Selecciona al paciente' } : erroresDeZod(validacion.error)))
      return
    }

    setEnviando(true)
    setErrorServidor(null)
    try {
      const venta = await registrarVenta(aSolicitud(valores, contexto, paciente, abono), contexto.requiereComprobante ? comprobante : null)
      const fisioterapeuta = catalogos.fisioterapeutas.find((f) => String(f.idFisioterapeuta) === valores.idFisioterapeuta)
      setRegistrado({
        venta,
        cita: abono
          ? null
          : { fecha: valores.fecha, hora: valores.hora, fisioterapeuta: [fisioterapeuta?.nombres, fisioterapeuta?.apellidos].filter(Boolean).join(' ') },
      })
      volverAlInicio()
    } catch (error) {
      const { porCampo, general } = erroresDelServidor(error, CAMPOS_SERVIDOR)
      mostrarErrores(() => {
        setErrores(porCampo)
        setErrorServidor(general)
      })
    } finally {
      setEnviando(false)
    }
  }

  const reiniciar = () => {
    setValores(valoresInicialesVenta(catalogos))
    setErrores({})
    setPaciente(null)
    setAbono(null)
    setComprobante(null)
    setErrorServidor(null)
    setRegistrado(null)
  }

  return {
    valores,
    errores,
    paciente,
    abono,
    comprobante,
    contexto,
    errorServidor,
    enviando,
    registrado,
    cambiar,
    alternarPatologia,
    cambiarComprobante,
    usarMontoCompleto,
    elegirPaciente,
    quitarPaciente,
    activarAbono,
    cancelarAbono,
    enviar,
    reiniciar,
  }
}
