import type { ReactNode } from 'react'
import { Navegacion } from './Navegacion'

interface PanelMenuProps {
  /** Fila superior propia del panel (el cajón del celular lleva su botón hamburguesa y el logo). */
  cabecera?: ReactNode
  alNavegar?: () => void
}

/** Panel azul con las opciones del menú. Lo usan la barra lateral (laptop) y el cajón (celular). */
export function PanelMenu({ cabecera, alNavegar }: PanelMenuProps) {
  return (
    <div className="flex h-full w-full flex-col bg-primary text-primary-foreground">
      {cabecera}
      <Navegacion alNavegar={alNavegar} />
    </div>
  )
}
