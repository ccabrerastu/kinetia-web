import { CheckboxGroupField } from '@/components/ui/checkbox-group-field'
import { FormField } from '@/components/ui/form-field'
import type { Catalogos } from '@/features/catalogos/types'
import { opcionesDe } from '@/lib/opciones'
import type { useVentaForm } from '../hooks/useVentaForm'

interface SeccionMotivoProps {
  form: ReturnType<typeof useVentaForm>
  catalogos: Catalogos
}

/** Motivo de consulta del paciente (una o varias patologías). */
export function SeccionMotivo({ form, catalogos }: SeccionMotivoProps) {
  const { valores, errores, contexto, enviando, alternarPatologia, cambiar } = form

  return (
    <div className="space-y-5">
      <CheckboxGroupField
        legend="¿Por qué viene?"
        name="idPatologias"
        opciones={opcionesDe(catalogos.patologias, (p) => p.idPatologia, (p) => p.nombre)}
        valores={valores.idPatologias}
        onAlternar={alternarPatologia}
        error={errores.idPatologias}
        disabled={enviando}
      />

      {contexto.requiereDetalle && (
        <FormField
          label="Detalle del motivo"
          name="motivoOtros"
          autoComplete="off"
          placeholder="Cuéntanos más sobre el motivo"
          value={valores.motivoOtros}
          onChange={(e) => cambiar('motivoOtros', e.target.value)}
          error={errores.motivoOtros}
          disabled={enviando}
        />
      )}
    </div>
  )
}
