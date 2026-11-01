import { UserPlus, Wallet, type LucideIcon } from 'lucide-react'

export interface ElementoMenu {
  ruta: string
  etiqueta: string
  /** Frase corta que acompaña a la opción en la pantalla de inicio. */
  descripcion: string
  icono: LucideIcon
}

/** Opciones del menú lateral y accesos del inicio, en orden. Para agregar una pantalla, súmala aquí y en App.tsx. */
export const ELEMENTOS_MENU: ElementoMenu[] = [
  {
    ruta: '/paciente/nuevo',
    etiqueta: 'Registrar paciente',
    descripcion: 'Datos personales y canal de captación',
    icono: UserPlus,
  },
  {
    ruta: '/pago/nuevo',
    etiqueta: 'Registrar pago',
    descripcion: 'Cobro de paquetes, abonos y primera cita',
    icono: Wallet,
  },
]
