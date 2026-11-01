import { Activity, CalendarCheck, Users } from 'lucide-react'
import { Logo } from '@/components/brand/Logo'
import { ANIO_ACTUAL } from '@/lib/constantes'

const BENEFICIOS = [
  { icono: Users, texto: 'Registro de pacientes y paquetes' },
  { icono: CalendarCheck, texto: 'Agenda de sesiones por hora' },
  { icono: Activity, texto: 'Seguimiento de cada tratamiento' },
] as const

/**
 * Panel de marca. En celular es una cabecera compacta; en pantallas grandes ocupa
 * la mitad izquierda con las formas angulares que recuerdan al logo.
 */
export function BrandPanel() {
  return (
    <aside className="relative isolate flex flex-col justify-between overflow-hidden bg-primary px-6 pt-[max(2.5rem,env(safe-area-inset-top))] pb-24 text-primary-foreground rounded-b-[2rem] lg:rounded-none lg:px-14 lg:py-14">
      <Decoracion />

      <div className="flex flex-col items-center gap-4 text-center lg:items-start lg:text-left">
        <Logo className="w-44 sm:w-52 lg:w-60" />
        <p className="max-w-xs text-sm text-brand-200 text-balance sm:text-base lg:max-w-md lg:text-lg">
          Centro de terapia física y rehabilitación
        </p>
      </div>

      <div className="hidden lg:block">
        <h2 className="max-w-md text-3xl font-extrabold leading-tight text-balance">
          Todo tu centro en un solo lugar.
        </h2>
        <ul className="mt-8 space-y-4">
          {BENEFICIOS.map(({ icono: Icono, texto }) => (
            <li key={texto} className="flex items-center gap-3 text-brand-100">
              <span className="grid size-10 place-items-center rounded-xl bg-white/10 ring-1 ring-white/15">
                <Icono className="size-5" aria-hidden />
              </span>
              {texto}
            </li>
          ))}
        </ul>
      </div>

      <p className="hidden text-sm text-brand-300 lg:block">© {ANIO_ACTUAL} Kinetia</p>
    </aside>
  )
}

/** Formas inclinadas y brillo de fondo, solo decorativos. */
function Decoracion() {
  return (
    <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden>
      <div className="absolute -top-24 -right-16 size-80 rounded-full bg-brand-600/40 blur-3xl" />
      <div className="absolute -bottom-32 -left-20 size-96 rounded-full bg-brand-500/20 blur-3xl" />
      <div className="absolute -right-10 bottom-10 h-64 w-24 -skew-x-[18deg] bg-white/[0.04]" />
      <div className="absolute right-24 bottom-0 h-40 w-10 -skew-x-[18deg] bg-white/[0.06]" />
      <div className="absolute top-1/3 -left-10 hidden h-72 w-16 -skew-x-[18deg] bg-white/[0.04] lg:block" />
    </div>
  )
}
