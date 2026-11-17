import { z } from 'zod'
import { formatearSoles, hoyISO } from '@/lib/texto'
import type { ContextoVenta } from '../contexto'

/** Lo que se escribe o elige en el formulario: todo como texto. */
export interface VentaFormValues {
  idPaquete: string
  idOrigenPrecio: string
  idConvenio: string
  montoPagado: string
  idMedioPago: string
  idPatologias: string[]
  motivoOtros: string
  idFisioterapeuta: string
  fecha: string
  hora: string
}

/** Lo que se valida: los valores del formulario más el paciente elegido y si ya hay comprobante. */
export interface VentaEntrada extends VentaFormValues {
  idPaciente: string
  tieneComprobante: boolean
}

/** Cualquier campo del formulario de pago, para guardar su error. */
export type CampoVenta = keyof VentaEntrada

const obligatorio = (mensaje: string) => z.string().min(1, mensaje)

/**
 * Reglas del formulario de pago. Varias dependen de lo elegido (convenio, comprobante, si es un
 * abono...), por eso el esquema se arma con el contexto. Las del servidor son las mismas.
 */
export const crearVentaSchema = (contexto: ContextoVenta) =>
  z
    .object({
      idPaciente: obligatorio('Selecciona al paciente'),
      idPaquete: obligatorio('Selecciona el paquete'),
      idOrigenPrecio: obligatorio('Indica cómo se obtuvo el precio'),
      idConvenio: z.string(),
      montoPagado: z.string(),
      idMedioPago: z.string(),
      tieneComprobante: z.boolean(),
      idPatologias: z.array(z.string()),
      motivoOtros: z.string().trim(),
      idFisioterapeuta: z.string(),
      fecha: z.string(),
      hora: z.string(),
    })
    .superRefine((venta, ctx) => {
      const faltante = (campo: keyof VentaEntrada, message: string) => ctx.addIssue({ code: 'custom', path: [campo], message })

      // Un canje no se cobra: sin monto ni medio de pago.
      if (!contexto.esCanje && !venta.montoPagado) faltante('montoPagado', 'Ingresa el monto pagado')
      else if (!contexto.esCanje && Number(venta.montoPagado) <= 0) faltante('montoPagado', 'El monto debe ser mayor a 0')
      if (!contexto.esCanje && !venta.idMedioPago) faltante('idMedioPago', 'Selecciona el medio de pago')

      if (contexto.limite !== null && !contexto.esCanje && venta.montoPagado) {
        const monto = Number(venta.montoPagado)
        if (monto > contexto.limite) faltante('montoPagado', `No puede superar ${formatearSoles(contexto.limite)}`)
        else if (contexto.esPrimerAbono && monto === contexto.limite) {
          faltante('montoPagado', 'El primer abono debe ser menor al precio total. Para pagar todo, elige el paquete de pago completo.')
        } else if (contexto.debeCompletarSaldo && monto < contexto.limite) {
          faltante('montoPagado', `Este abono debe completar el saldo pendiente: ${formatearSoles(contexto.limite)}`)
        }
      }
      if (contexto.requiereConvenio && !venta.idConvenio) faltante('idConvenio', 'Selecciona la empresa del convenio')
      if (contexto.requiereComprobante && !venta.tieneComprobante) faltante('tieneComprobante', 'Adjunta el comprobante del pago')

      if (contexto.esAbono) return // un abono no pide motivo ni cita

      if (venta.idPatologias.length === 0) faltante('idPatologias', 'Selecciona al menos un motivo de consulta')
      if (contexto.requiereDetalle && !venta.motivoOtros) faltante('motivoOtros', 'Escribe el detalle del motivo')
      if (!venta.idFisioterapeuta) faltante('idFisioterapeuta', 'Selecciona quién atenderá')
      if (!venta.fecha) faltante('fecha', 'Elige la fecha de la primera cita')
      else if (venta.fecha < hoyISO()) faltante('fecha', 'La fecha no puede ser anterior a hoy')
      if (!venta.hora) faltante('hora', 'Elige la hora de la cita')
    })
