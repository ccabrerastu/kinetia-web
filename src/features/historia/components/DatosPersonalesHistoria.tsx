import { formatearFechaHora } from '@/lib/texto'
import { ETIQUETA_GENERO, fechaNacimientoConEdad } from '../formato'
import type { DatosPersonales } from '../types'

/** Los datos personales tal como se ingresaron al registrar al paciente. */
export function DatosPersonalesHistoria({ paciente }: { paciente: DatosPersonales }) {
  const datos: [string, string][] = [
    ['Código', paciente.codigo],
    ['DNI', paciente.dni],
    ['Nombres', paciente.nombres],
    ['Apellidos', paciente.apellidos],
    ['Fecha de nacimiento', fechaNacimientoConEdad(paciente.fechaNacimiento)],
    ['Género', ETIQUETA_GENERO[paciente.genero]],
    ['Teléfono', paciente.telefono],
    ['¿Cómo se enteró?', paciente.canalCaptacion],
    ['Registrado el', formatearFechaHora(paciente.creadoEn)],
    ['Registrado por', paciente.registradoPor],
  ]

  return (
    <dl className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
      {datos.map(([etiqueta, valor]) => (
        <div key={etiqueta}>
          <dt className="text-sm text-muted-foreground">{etiqueta}</dt>
          <dd className="font-semibold break-words">{valor}</dd>
        </div>
      ))}
    </dl>
  )
}
