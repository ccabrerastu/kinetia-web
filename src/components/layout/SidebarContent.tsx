import { LogOut } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { ELEMENTOS_MENU } from '@/app/navegacion'
import { useAuth } from '@/features/auth/context/auth-context'
import { ANILLO_FOCO_OSCURO } from '@/lib/estilos'
import { iniciales } from '@/lib/texto'
import { cn } from '@/lib/utils'
import { CabeceraMenu } from './CabeceraMenu'

interface SidebarContentProps {
  /** Lo que hace el botón hamburguesa de arriba: cerrar el cajón (celular) u ocultar el menú (escritorio). */
  alAlternarMenu: () => void
  /** Se llama al elegir una opción (en el celular sirve para cerrar el cajón). */
  alNavegar?: () => void
}

/** Contenido del menú: botón hamburguesa y logo, opciones y datos del usuario. Lo usan la barra fija y el cajón. */
export function SidebarContent({ alAlternarMenu, alNavegar }: SidebarContentProps) {
  const { sesion, cerrarSesion } = useAuth()
  if (sesion.estado !== 'autenticado') return null
  const { usuario } = sesion

  return (
    <div className="flex h-full flex-col bg-primary text-primary-foreground">
      <CabeceraMenu abierto alAlternar={alAlternarMenu} alNavegar={alNavegar} />

      <nav aria-label="Principal" className="mt-6 flex-1 overflow-y-auto px-3">
        <ul className="space-y-1">
          {ELEMENTOS_MENU.map(({ ruta, etiqueta, icono: Icono }) => (
            <li key={ruta}>
              <NavLink
                to={ruta}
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

      <div className="border-t border-white/10 p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <div className="flex items-center gap-3">
          <span
            className="grid size-10 shrink-0 place-items-center rounded-full bg-white/15 text-sm font-bold"
            aria-hidden
          >
            {iniciales(usuario.nombres, usuario.apellidos)}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">
              {usuario.nombres} {usuario.apellidos}
            </p>
            <p className="text-xs text-brand-300 capitalize">{usuario.rol}</p>
          </div>
          <button
            type="button"
            onClick={cerrarSesion}
            className={cn(
              'grid size-10 shrink-0 place-items-center rounded-xl text-brand-200 transition-colors hover:bg-white/10 hover:text-white',
              ANILLO_FOCO_OSCURO,
            )}
            aria-label="Cerrar sesión"
            title="Cerrar sesión"
          >
            <LogOut className="size-5" aria-hidden />
          </button>
        </div>
      </div>
    </div>
  )
}
