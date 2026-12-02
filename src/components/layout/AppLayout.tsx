import { useCallback, useState } from 'react'
import { Outlet } from 'react-router-dom'
import { Sheet } from '@/components/ui/sheet'
import { useEsEscritorio } from '@/lib/useEsEscritorio'
import { cn } from '@/lib/utils'
import { CabeceraMenu } from './CabeceraMenu'
import { MenuUsuario } from './MenuUsuario'
import { PanelMenu } from './PanelMenu'

const CLAVE_MENU_ESCRITORIO = 'kinetia.menu-escritorio'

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
  }
}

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
