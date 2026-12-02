import { Search } from 'lucide-react'
import { FormField } from './form-field'

interface CampoBusquedaProps {
  value: string
  onChange: (texto: string) => void
}

export function CampoBusqueda({ value, onChange }: CampoBusquedaProps) {
  return (
    <FormField
      label="Buscar paciente"
      name="buscar"
      type="search"
      icon={Search}
      autoComplete="off"
      placeholder="Nombre, apellido o DNI"
      value={value}
      onChange={(e) => onChange(e.target.value)}
    />
  )
}
