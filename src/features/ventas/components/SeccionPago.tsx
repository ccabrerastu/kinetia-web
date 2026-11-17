import { Banknote } from 'lucide-react'
import { FileField } from '@/components/ui/file-field'
import { FormField } from '@/components/ui/form-field'
import { SelectField } from '@/components/ui/select-field'
import type { Catalogos } from '@/features/catalogos/types'
import { CUADRICULA_FORMULARIO } from '@/lib/estilos'
import { opcionesDe } from '@/lib/opciones'
import { formatearSoles } from '@/lib/texto'
import { paquetesDeVentaNueva } from '../contexto'
import type { useVentaForm } from '../hooks/useVentaForm'

interface SeccionPagoProps {
  form: ReturnType<typeof useVentaForm>
  catalogos: Catalogos
}

/** Paquete, origen del precio, monto, medio de pago y comprobante. */
export function SeccionPago({ form, catalogos }: SeccionPagoProps) {
  const { valores, errores, abono, comprobante, contexto, enviando, cambiar } = form
  const bloqueado = enviando || abono !== null // en un abono estos datos ya vienen de la primera venta

  return (
    <div className="space-y-5">
      <div className={CUADRICULA_FORMULARIO}>
        <SelectField
          label="Paquete"
          name="idPaquete"
          opciones={opcionesDe(abono ? catalogos.paquetes : paquetesDeVentaNueva(catalogos), (p) => p.idPaquete, (p) => p.nombre)}
          value={valores.idPaquete}
          onChange={(valor) => cambiar('idPaquete', valor)}
          error={errores.idPaquete}
          disabled={bloqueado}
        />
        <SelectField
          label="¿Cómo se obtuvo el precio?"
          name="idOrigenPrecio"
          opciones={opcionesDe(contexto.origenesPermitidos, (o) => o.idOrigenPrecio, (o) => o.nombre)}
          value={valores.idOrigenPrecio}
          onChange={(valor) => cambiar('idOrigenPrecio', valor)}
          error={errores.idOrigenPrecio}
          disabled={bloqueado || contexto.origenesPermitidos.length === 1}
        />
      </div>

      {!abono && contexto.origenesPermitidos.length < catalogos.origenesPrecio.length && (
        <p className="text-sm text-muted-foreground">
          {contexto.origenesPermitidos.length === 1
            ? 'Este paquete solo se vende a precio regular. Para un canje u otro precio, elige un paquete de pago completo.'
            : 'Este paquete solo se vende a precio regular o en canje.'}
        </p>
      )}

      {contexto.requiereConvenio && (
        <SelectField
          label="Empresa o institución del convenio"
          name="idConvenio"
          opciones={opcionesDe(catalogos.convenios, (c) => c.idConvenio, (c) => c.nombre)}
          value={valores.idConvenio}
          onChange={(valor) => cambiar('idConvenio', valor)}
          error={errores.idConvenio}
          disabled={bloqueado}
        />
      )}

      <div className={CUADRICULA_FORMULARIO}>
        <div className="space-y-2">
          <FormField
            label="Monto pagado (S/)"
            name="montoPagado"
            icon={Banknote}
            inputMode="decimal"
            autoComplete="off"
            placeholder="Ej. 225"
            value={contexto.esCanje ? '0' : valores.montoPagado}
            onChange={(e) => cambiar('montoPagado', e.target.value)}
            error={errores.montoPagado}
            disabled={enviando || contexto.esCanje}
          />
          {contexto.esCanje ? (
            <p className="text-sm text-muted-foreground">Canje: la sesión no se cobra (S/ 0) y no lleva medio de pago.</p>
          ) : (
            <PrecioReferencia form={form} />
          )}
        </div>

        {!contexto.esCanje && (
          <SelectField
            label="Medio de pago"
            name="idMedioPago"
            opciones={opcionesDe(catalogos.mediosPago, (m) => m.idMedioPago, (m) => m.nombre)}
            value={valores.idMedioPago}
            onChange={(valor) => cambiar('idMedioPago', valor)}
            error={errores.idMedioPago}
            disabled={enviando}
          />
        )}
      </div>

      {contexto.requiereComprobante && (
        <FileField
          label="Comprobante de pago"
          accept="image/*,application/pdf"
          archivo={comprobante}
          onChange={form.cambiarComprobante}
          error={errores.tieneComprobante}
          ayuda="Captura o foto del Yape, Plin o transferencia (imagen o PDF, hasta 5 MB)."
          disabled={enviando}
        />
      )}
    </div>
  )
}

/** Muestra cuánto cuesta (o cuánto falta) y permite llenar el monto con un toque. */
function PrecioReferencia({ form }: { form: ReturnType<typeof useVentaForm> }) {
  const { abono, contexto, enviando, usarMontoCompleto } = form

  if (contexto.limite === null) {
    return <p className="text-sm text-muted-foreground">Sin precio fijo: ingresa el monto acordado.</p>
  }
  if (contexto.esPrimerAbono) {
    return (
      <p className="text-sm text-muted-foreground">
        Precio total: <strong className="text-foreground">{formatearSoles(contexto.limite)}</strong>. Se paga en abonos: ingresa el primero.
      </p>
    )
  }
  return (
    <p className="text-sm text-muted-foreground">
      {abono ? 'Saldo pendiente' : 'Precio'}: <strong className="text-foreground">{formatearSoles(contexto.limite)}</strong>{' '}
      <button
        type="button"
        onClick={usarMontoCompleto}
        disabled={enviando}
        className="font-semibold text-brand-600 underline underline-offset-2 hover:text-brand-800 focus-visible:ring-4 focus-visible:ring-ring/30 focus-visible:outline-none"
      >
        Cobrar todo
      </button>
      {abono && !contexto.debeCompletarSaldo && (
        <span className="mt-1 block">Si abona menos, el resto quedará como tercer abono pendiente.</span>
      )}
    </p>
  )
}
