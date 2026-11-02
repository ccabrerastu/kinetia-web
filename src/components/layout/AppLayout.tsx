import { useCallback, useState } from 'react'
import { Outlet } from 'react-router-dom'
import { Sheet } from '@/components/ui/sheet'
import { useEsEscritorio } from '@/lib/useEsEscritorio'
import { cn } from '@/lib/utils'
import { CabeceraMenu } from './CabeceraMenu'
import { MenuUsuario } from './MenuUsuario'
import { PanelMenu } from './PanelMenu'

const CLAVE_MENU_ESCRITORIO = 'kinetia.menu-escritorio'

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
 * Estructura de las pantallas con sesión iniciada. Arriba, una barra que nunca desaparece con el botón
 * hamburguesa y el usuario. Debajo:
 * - Laptop (lg): menú a la izquierda que se oculta y se muestra deslizándose.
 * - Celular y tableta: el menú se abre como cajón.
 */
export function AppLayout() {
  const esEscritorio = useEsEscritorio()
  const [cajonAbierto, setCajonAbierto] = useState(false)
  const [menuEscritorio, setMenuEscritorio] = useState(leerMenuEscritorio)
  const cerrarCajon = useCallback(() => setCajonAbierto(false), [])

  const alternarMenu = () => {
    if (!esEscritorio) return setCajonAbierto(true)
    setMenuEscritorio(!menuEscritorio)
    guardarMenuEscritorio(!menuEscritorio)
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <CabeceraMenu
        abierto={esEscritorio ? menuEscritorio : cajonAbierto}
        alAlternar={alternarMenu}
        className="sticky top-0 z-30 bg-primary text-primary-foreground shadow-md shadow-brand-950/10"
      >
        <MenuUsuario />
      </CabeceraMenu>

      <div
        className={cn(
          'flex-1 lg:grid lg:transition-[grid-template-columns] lg:duration-300 lg:ease-out',
          menuEscritorio ? 'lg:grid-cols-[17.5rem_1fr]' : 'lg:grid-cols-[0rem_1fr]',
        )}
      >
        {/* Al ocultarse queda en 0 de ancho (se desliza) y `inert` evita que se pueda llegar a él con el teclado */}
        <aside inert={!menuEscritorio} className="sticky top-14 hidden h-[calc(100dvh-3.5rem)] overflow-hidden lg:block">
          <div className="h-full w-[17.5rem]">
            <PanelMenu />
          </div>
        </aside>

        <main className="min-w-0">
          <Outlet />
        </main>
      </div>

      <Sheet open={cajonAbierto} onOpenChange={setCajonAbierto} titulo="Menú principal">
        <PanelMenu
          cabecera={<CabeceraMenu abierto alAlternar={cerrarCajon} alNavegar={cerrarCajon} />}
          alNavegar={cerrarCajon}
        />
      </Sheet>
    </div>
  )
}
