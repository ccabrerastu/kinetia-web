import { useMemo, useState, type FormEvent } from 'react'
import type { Catalogos } from '@/features/catalogos/types'
import type { Paciente } from '@/features/pacientes/types'
import { erroresDeZod, erroresDelServidor, mostrarErrores, volverAlInicio } from '@/lib/formularios'
import { AL_CAMBIAR, CAMPOS_SERVIDOR, LIMPIAR } from '../campos'
import { conPrecioRegularSiHaceFalta, derivarContexto, valoresDeAbono, valoresInicialesVenta } from '../contexto'
import { crearVentaSchema, type CampoVenta, type VentaEntrada, type VentaFormValues } from '../schemas/venta.schema'
import { aSolicitud, citaAgendada } from '../solicitud'
import type { InicioVenta, PagoPendiente, PagoRegistrado } from '../types'
import { registrarVenta } from '../ventas.api'

type Errores = Partial<Record<CampoVenta, string>>

/**
 * Lógica del formulario de pago: valores, paciente, abono, validación, envío y resultado.
 * Con `inicio` arranca ya con el paciente y el abono elegidos (viene de la lista de pagos pendientes).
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

  const limpiarError = (campo: CampoVenta) => {
    setErrores((actuales) => ({ ...actuales, [campo]: undefined }))
    setErrorServidor(null)
  }

  const cambiar = (campo: keyof VentaFormValues, valor: string) => {
    setValores((actuales) => {
      const nuevos = { ...actuales, [campo]: LIMPIAR[campo]?.(valor) ?? valor, ...AL_CAMBIAR[campo] }
      return campo === 'idPaquete' ? conPrecioRegularSiHaceFalta(catalogos, nuevos) : nuevos
    })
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

  /** Pasa a registrar un abono pendiente de un paciente que ya estaba elegido. */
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
      setRegistrado({ venta, cita: citaAgendada(valores, catalogos, abono) })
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
