import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import { Sheet } from '@/components/ui/sheet'
import { cn } from '@/lib/utils'
import { CabeceraMenu } from './CabeceraMenu'
import { SidebarContent } from './SidebarContent'

const CLAVE_MENU_ESCRITORIO = 'kinetia.menu-escritorio'
const PANTALLA_ESCRITORIO = '(min-width: 1024px)'

/** Recuerda si dejaste el menú de escritorio oculto. Sin almacenamiento disponible, arranca abierto. */
const leerMenuEscritorio = () => {
  try {
    return localStorage.getItem(CLAVE_MENU_ESCRITORIO) !== 'oculto'
  } catch {
    return true
  }
}

const guardarMenuEscritorio = (abierto: boolean) => {
  try {
    localStorage.setItem(CLAVE_MENU_ESCRITORIO, abierto ? 'abierto' : 'oculto')
  } catch {
    /* solo es una comodidad: no pasa nada si no se guarda */
  }
}

/**
 * Estructura de las pantallas con sesión iniciada. El botón hamburguesa siempre está a mano:
 * - Celular y tableta: barra superior fija; el menú se abre como cajón.
 * - Escritorio (lg): menú fijo a la izquierda que se puede ocultar y volver a mostrar.
 */
export function AppLayout() {
  const [cajonAbierto, setCajonAbierto] = useState(false)
  const [menuEscritorio, setMenuEscritorio] = useState(leerMenuEscritorio)

  const cambiarMenuEscritorio = (abierto: boolean) => {
    setMenuEscritorio(abierto)
    guardarMenuEscritorio(abierto)
  }

  /** El botón de la barra superior abre el menú que corresponda al tamaño de pantalla. */
  const abrirMenu = () => {
    if (window.matchMedia(PANTALLA_ESCRITORIO).matches) cambiarMenuEscritorio(true)
    else setCajonAbierto(true)
  }

  return (
    <div className={cn('min-h-dvh', menuEscritorio && 'lg:grid lg:grid-cols-[17.5rem_1fr]')}>
      {menuEscritorio && (
        <aside className="sticky top-0 hidden h-dvh lg:block">
          <SidebarContent alAlternarMenu={() => cambiarMenuEscritorio(false)} />
        </aside>
      )}

      <div className="flex min-w-0 flex-col">
        {/* En escritorio solo aparece cuando el menú está oculto, para poder volver a abrirlo */}
        <CabeceraMenu
          abierto={false}
          alAlternar={abrirMenu}
          className={cn(
            'sticky top-0 z-30 bg-primary text-primary-foreground shadow-md shadow-brand-950/10',
            menuEscritorio && 'lg:hidden',
          )}
        />

        <main className="flex-1">
          <Outlet />
        </main>
      </div>

      <Sheet open={cajonAbierto} onOpenChange={setCajonAbierto} titulo="Menú principal">
        <SidebarContent alAlternarMenu={() => setCajonAbierto(false)} alNavegar={() => setCajonAbierto(false)} />
      </Sheet>
    </div>
  )
}
