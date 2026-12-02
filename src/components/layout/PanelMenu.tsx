import type { ReactNode } from 'react'
import { Navegacion } from './Navegacion'

interface PanelMenuProps {
  cabecera?: ReactNode
  alNavegar?: () => void
}

export function PanelMenu({ cabecera, alNavegar }: PanelMenuProps) {
  return (
    <div className="flex h-full w-full flex-col bg-primary text-primary-foreground">
      {cabecera}
      <Navegacion alNavegar={alNavegar} />
    </div>
  )
}
