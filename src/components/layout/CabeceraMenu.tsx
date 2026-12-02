import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Logo } from '@/components/brand/Logo'
import { ANILLO_FOCO_OSCURO } from '@/lib/estilos'
import { cn } from '@/lib/utils'
import { BotonMenu } from './BotonMenu'

interface CabeceraMenuProps {
  abierto: boolean
  alAlternar: () => void
  alNavegar?: () => void
  children?: ReactNode
  className?: string
}

export function CabeceraMenu({ abierto, alAlternar, alNavegar, children, className }: CabeceraMenuProps) {
  return (
    <header className={cn('flex min-h-14 items-center gap-2 px-2 pt-[env(safe-area-inset-top)]', className)}>
      <BotonMenu abierto={abierto} onClick={alAlternar} />
      <Link to="/" onClick={alNavegar} aria-label="Ir al inicio" className={cn('rounded-md', ANILLO_FOCO_OSCURO)}>
        <Logo className="w-28" />
      </Link>
      {children && <div className="ml-auto">{children}</div>}
    </header>
  )
}
