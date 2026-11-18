import { CalendarSync } from 'lucide-react'
import { Alerta } from '@/components/ui/alert'
import { FormField } from '@/components/ui/form-field'
import { SegmentedField } from '@/components/ui/segmented-field'
import { nombreLargoDia } from '@/lib/fechas'
import { formatearHora } from '@/lib/texto'
import type { HorarioFijoElegido } from '../hooks/useCitaForm'
import type { HorarioFijoOpcion as Opcion } from '../opciones-cita'

interface HorarioFijoOpcionProps {
  opcion: Opcion
  valor: HorarioFijoElegido
  onCambiar: (cambios: Partial<HorarioFijoElegido>) => void
  /** Fecha y hora ya elegidas arriba: de ellas sale "todos los martes a las 19:00". */
  fecha: string
  hora: string
  errorCantidad?: string
  disabled?: boolean
}

/** "Repetir cada semana": agenda de una vez las sesiones del paquete el mismo día y a la misma hora. */
export function HorarioFijoOpcion({ opcion, valor, onCambiar, fecha, hora, errorCantidad, disabled }: HorarioFijoOpcionProps) {
  if (!opcion.disponible) return <Alerta tono="info">{opcion.motivo}</Alerta>

  const resumen =
    fecha && hora ? `Todos los ${nombreLargoDia(fecha)} a las ${formatearHora(hora)}` : 'Elige arriba el día y la hora que se repetirán.'

  return (
    <div className="space-y-4 rounded-xl border border-border p-4">
      <label className="flex cursor-pointer items-start gap-3">
        <input
          type="checkbox"
          checked={valor.activo}
          onChange={(e) => onCambiar({ activo: e.target.checked })}
          disabled={disabled}
          className="mt-1 size-5 shrink-0 accent-primary"
        />
        <span>
          <span className="flex items-center gap-2 font-bold">
            <CalendarSync className="size-4 text-brand-600" aria-hidden />
            Horario fijo (repetir cada semana)
          </span>
          <span className="block text-sm text-muted-foreground">{resumen}</span>
        </span>
      </label>

      {valor.activo && (
        <div className="space-y-4">
          <SegmentedField
            legend="¿Cuántas sesiones agendar?"
            name="modoCantidad"
            opciones={[
              { value: 'todas', label: `Todas las restantes (${opcion.restantes})` },
              { value: 'elegir', label: 'Elegir cantidad' },
            ]}
            value={valor.modo}
            onChange={(modo) => onCambiar({ modo: modo as HorarioFijoElegido['modo'] })}
            disabled={disabled}
          />
          {valor.modo === 'elegir' && (
            <FormField
              label={`Cantidad de sesiones (de 2 a ${opcion.restantes})`}
              name="cantidad"
              type="number"
              inputMode="numeric"
              min={2}
              max={opcion.restantes}
              value={valor.cantidad}
              onChange={(e) => onCambiar({ cantidad: e.target.value })}
              error={errorCantidad}
              disabled={disabled}
            />
          )}
        </div>
      )}
    </div>
  )
}
