import { NavLink } from 'react-router-dom'
import { ELEMENTOS_MENU, visiblesPara } from '@/app/navegacion'
import { useAuth } from '@/features/auth/context/auth-context'
import { ANILLO_FOCO_OSCURO } from '@/lib/estilos'
import { cn } from '@/lib/utils'

interface NavegacionProps {
  /** Se llama al elegir una opción (en el celular sirve para cerrar el cajón). */
  alNavegar?: () => void
}

/** Las opciones del menú, una debajo de otra. */
export function Navegacion({ alNavegar }: NavegacionProps) {
  const { sesion } = useAuth()
  const opciones = visiblesPara(ELEMENTOS_MENU, sesion.usuario?.rol ?? null)

  return (
    <nav aria-label="Principal" className="flex-1 overflow-y-auto px-3 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
      <ul className="space-y-1">
        {opciones.map(({ ruta, etiqueta, icono: Icono }) => (
          <li key={ruta}>
            <NavLink
              to={ruta}
              // Si otra opción cuelga de esta (/paciente y /paciente/nuevo), solo se marca con la ruta exacta
              end={opciones.some((otra) => otra.ruta.startsWith(`${ruta}/`))}
              onClick={alNavegar}
              className={({ isActive }) =>
                cn(
                  'flex min-h-12 items-center gap-3 rounded-xl px-4 text-[0.95rem] font-semibold transition-colors',
                  ANILLO_FOCO_OSCURO,
                  isActive ? 'bg-white/15 text-white' : 'text-brand-200 hover:bg-white/10 hover:text-white',
                )
              }
            >
              <Icono className="size-5 shrink-0" aria-hidden />
              {etiqueta}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}
