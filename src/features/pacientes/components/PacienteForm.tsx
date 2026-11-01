import { CalendarDays, IdCard, Phone, User, UserRound } from 'lucide-react'
import { useState } from 'react'
import { Alerta } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { FormField } from '@/components/ui/form-field'
import { SegmentedField } from '@/components/ui/segmented-field'
import { SelectField } from '@/components/ui/select-field'
import type { Catalogos } from '@/features/catalogos/types'
import { CUADRICULA_FORMULARIO } from '@/lib/estilos'
import { opcionesDe } from '@/lib/opciones'
import { hoyISO } from '@/lib/texto'
import type { usePacienteForm } from '../hooks/usePacienteForm'

const GENEROS = [
  { value: 'femenino', label: 'Femenino' },
  { value: 'masculino', label: 'Masculino' },
  { value: 'otro', label: 'Otro' },
]

type FormularioPaciente = ReturnType<typeof usePacienteForm>

interface PacienteFormProps extends FormularioPaciente {
  catalogos: Catalogos
}

export function PacienteForm({ catalogos, valores, errores, errorServidor, enviando, cambiar, enviar }: PacienteFormProps) {
  const [hoy] = useState(hoyISO)
  const canales = opcionesDe(catalogos.canalesCaptacion, (canal) => canal.idCanalCaptacion, (canal) => canal.nombre)

  return (
    <form onSubmit={enviar} noValidate className="space-y-6">
      <div className={CUADRICULA_FORMULARIO}>
        <FormField
          label="Nombres"
          name="nombres"
          icon={User}
          autoComplete="off"
          placeholder="Ej. María Fernanda"
          value={valores.nombres}
          onChange={(e) => cambiar('nombres', e.target.value)}
          error={errores.nombres}
          disabled={enviando}
        />
        <FormField
          label="Apellidos"
          name="apellidos"
          icon={UserRound}
          autoComplete="off"
          placeholder="Ej. Pérez Ruiz"
          value={valores.apellidos}
          onChange={(e) => cambiar('apellidos', e.target.value)}
          error={errores.apellidos}
          disabled={enviando}
        />
        <FormField
          label="DNI"
          name="dni"
          icon={IdCard}
          inputMode="numeric"
          autoComplete="off"
          placeholder="Ej. 45612378"
          value={valores.dni}
          onChange={(e) => cambiar('dni', e.target.value)}
          error={errores.dni}
          disabled={enviando}
        />
        <FormField
          label="Teléfono"
          name="telefono"
          type="tel"
          icon={Phone}
          inputMode="numeric"
          autoComplete="off"
          placeholder="Ej. 987654321"
          value={valores.telefono}
          onChange={(e) => cambiar('telefono', e.target.value)}
          error={errores.telefono}
          disabled={enviando}
        />
        <FormField
          label="Fecha de nacimiento"
          name="fechaNacimiento"
          type="date"
          icon={CalendarDays}
          min="1900-01-01"
          max={hoy}
          value={valores.fechaNacimiento}
          onChange={(e) => cambiar('fechaNacimiento', e.target.value)}
          error={errores.fechaNacimiento}
          disabled={enviando}
        />
        <SegmentedField
          legend="Género"
          name="genero"
          opciones={GENEROS}
          value={valores.genero}
          onChange={(valor) => cambiar('genero', valor)}
          error={errores.genero}
          disabled={enviando}
        />
      </div>

      <SelectField
        label="¿Cómo se enteró del servicio?"
        name="idCanalCaptacion"
        opciones={canales}
        value={valores.idCanalCaptacion}
        onChange={(valor) => cambiar('idCanalCaptacion', valor)}
        error={errores.idCanalCaptacion}
        disabled={enviando}
      />

      {errorServidor && <Alerta>{errorServidor}</Alerta>}

      <Button type="submit" size="lg" className="w-full sm:w-auto sm:min-w-56" loading={enviando}>
        {enviando ? 'Registrando…' : 'Registrar paciente'}
      </Button>
    </form>
  )
}
