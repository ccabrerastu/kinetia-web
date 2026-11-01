import { UserPlus, type LucideIcon } from 'lucide-react'

export interface ElementoMenu {
  ruta: string
  etiqueta: string
  icono: LucideIcon
}

/** Opciones del menú lateral, en orden. Para agregar una pantalla, súmala aquí y en App.tsx. */
export const ELEMENTOS_MENU: ElementoMenu[] = [{ ruta: '/paciente/nuevo', etiqueta: 'Registrar paciente', icono: UserPlus }]
