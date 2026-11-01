import { CalendarDays } from 'lucide-react'
import { useState } from 'react'
import { FormField } from '@/components/ui/form-field'
import { SelectField } from '@/components/ui/select-field'
import type { Catalogos } from '@/features/catalogos/types'
import { CUADRICULA_FORMULARIO } from '@/lib/estilos'
import { opcionesDe } from '@/lib/opciones'
import { hoyISO } from '@/lib/texto'
import type { ValoresHorario } from '../types'
import { SelectorHora } from './SelectorHora'

interface SeleccionHorarioProps {
  catalogos: Catalogos
  valores: ValoresHorario
  errores: Partial<Record<keyof ValoresHorario, string>>
  onCambiar: (campo: keyof ValoresHorario, valor: string) => void
  /** Primer día elegible; por defecto, hoy. Sirve para que una sesión no quede antes que la anterior. */
  fechaMinima?: string
  disabled?: boolean
}

/** Quién atiende, qué día y a qué hora. Lo usan el formulario de pago (primera cita) y el de citas. */
export function SeleccionHorario({ catalogos, valores, errores, onCambiar, fechaMinima, disabled }: SeleccionHorarioProps) {
  const [hoy] = useState(hoyISO)
  const desde = fechaMinima && fechaMinima > hoy ? fechaMinima : hoy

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
          onChange={(valor) => onCambiar('idFisioterapeuta', valor)}
          error={errores.idFisioterapeuta}
          disabled={disabled}
        />
        <FormField
          label="Fecha"
          name="fecha"
          type="date"
          icon={CalendarDays}
          min={desde}
          value={valores.fecha}
          onChange={(e) => onCambiar('fecha', e.target.value)}
          error={errores.fecha}
          disabled={disabled}
        />
      </div>

      <SelectorHora
        fecha={valores.fecha}
        value={valores.hora}
        onChange={(hora) => onCambiar('hora', hora)}
        error={errores.hora}
        disabled={disabled}
      />
    </div>
  )
}
