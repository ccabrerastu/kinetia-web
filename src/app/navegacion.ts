import { ROL_ADMIN } from '@/features/auth/roles'
import { CalendarDays, CalendarPlus, ClipboardList, Receipt, UserCog, UserPlus, Users, Wallet, WalletCards, type LucideIcon } from 'lucide-react'

export interface ElementoMenu {
  ruta: string
  etiqueta: string
  /** Frase corta que acompaña a la opción en la pantalla de inicio. */
  descripcion: string
  icono: LucideIcon
  /** Solo la ven (y pueden entrar) los administradores. */
  soloAdmin?: boolean
}

const REGISTRAR_PACIENTE: ElementoMenu = {
  ruta: '/paciente/nuevo',
  etiqueta: 'Registrar paciente',
  descripcion: 'Datos personales y canal de captación',
  icono: UserPlus,
}

const PACIENTES: ElementoMenu = {
  ruta: '/paciente',
  etiqueta: 'Pacientes',
  descripcion: 'Lista con cómo llegaron, sus pagos y su estado',
  icono: Users,
}

const PAGOS: ElementoMenu = {
  ruta: '/pago',
  etiqueta: 'Pagos',
  descripcion: 'Abonos pendientes y nuevos pagos',
  icono: WalletCards,
}

const VENTAS: ElementoMenu = {
  ruta: '/venta',
  etiqueta: 'Ventas',
  descripcion: 'Cada venta y abono, con lo cobrado y el saldo',
  icono: Receipt,
}

const REGISTRAR_PAGO: ElementoMenu = {
  ruta: '/pago/nuevo',
  etiqueta: 'Registrar pago',
  descripcion: 'Cobro de un paquete o sesión, con su primera cita',
  icono: Wallet,
}

const AGENDAR_CITA: ElementoMenu = {
  ruta: '/cita/nueva',
  etiqueta: 'Agendar cita',
  descripcion: 'Sesiones de un paquete o sesión gratis',
  icono: CalendarPlus,
}

const AGENDA: ElementoMenu = {
  ruta: '/agenda',
  etiqueta: 'Agenda',
  descripcion: 'Calendario de la semana con las citas',
  icono: CalendarDays,
}

const HISTORIA_CLINICA: ElementoMenu = {
  ruta: '/historia-clinica',
  etiqueta: 'Historia clínica',
  descripcion: 'Historial de cada paciente y exportación a PDF',
  icono: ClipboardList,
}

const REGISTRAR_USUARIO: ElementoMenu = {
  ruta: '/usuario/nuevo',
  etiqueta: 'Registrar usuario',
  descripcion: 'Dar acceso al sistema a una persona',
  icono: UserCog,
  soloAdmin: true,
}

/** Opciones del menú lateral, en orden. Para agregar una pantalla, súmala aquí y en App.tsx. */
export const ELEMENTOS_MENU: ElementoMenu[] = [REGISTRAR_PACIENTE, PACIENTES, PAGOS, VENTAS, AGENDAR_CITA, AGENDA, HISTORIA_CLINICA, REGISTRAR_USUARIO]

/** Accesos de la pantalla de inicio: el menú más atajos a las acciones más frecuentes. */
export const ACCESOS_INICIO: ElementoMenu[] = [REGISTRAR_PACIENTE, PACIENTES, REGISTRAR_PAGO, PAGOS, VENTAS, AGENDAR_CITA, AGENDA, HISTORIA_CLINICA, REGISTRAR_USUARIO]

/** Deja solo las opciones que el rol puede usar. */
export const visiblesPara = (elementos: ElementoMenu[], rol: string | null) =>
  elementos.filter((elemento) => !elemento.soloAdmin || rol === ROL_ADMIN)
