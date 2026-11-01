import { CalendarDays } from 'lucide-react'
import { useState } from 'react'
import { FormField } from '@/components/ui/form-field'
import { SelectField } from '@/components/ui/select-field'
import { SelectorHora } from '@/features/citas/components/SelectorHora'
import type { Catalogos } from '@/features/catalogos/types'
import { CUADRICULA_FORMULARIO } from '@/lib/estilos'
import { opcionesDe } from '@/lib/opciones'
import { hoyISO } from '@/lib/texto'
import type { useVentaForm } from '../hooks/useVentaForm'

interface SeccionCitaProps {
  form: ReturnType<typeof useVentaForm>
  catalogos: Catalogos
}

/** Primera cita del paquete: quién atiende, qué día y a qué hora. */
export function SeccionCita({ form, catalogos }: SeccionCitaProps) {
  const { valores, errores, enviando, cambiar } = form
  const [hoy] = useState(hoyISO)

  return (
    <div className="space-y-5">
      <div className={CUADRICULA_FORMULARIO}>
        <SelectField
          label="Atiende"
          name="idFisioterapeuta"
          opciones={opcionesDe(
            catalogos.fisioterapeutas,
            (f) => f.idFisioterapeuta,
            (f) => [f.nombres, f.apellidos].filter(Boolean).join(' '),
          )}
          value={valores.idFisioterapeuta}
          onChange={(valor) => cambiar('idFisioterapeuta', valor)}
          error={errores.idFisioterapeuta}
          disabled={enviando}
        />
        <FormField
          label="Fecha"
          name="fecha"
          type="date"
          icon={CalendarDays}
          min={hoy}
          value={valores.fecha}
          onChange={(e) => cambiar('fecha', e.target.value)}
          error={errores.fecha}
          disabled={enviando}
        />
      </div>

      <SelectorHora
        fecha={valores.fecha}
        value={valores.hora}
        onChange={(hora) => cambiar('hora', hora)}
        error={errores.hora}
        disabled={enviando}
      />
    </div>
  )
}
