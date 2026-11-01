import { Link } from 'react-router-dom'
import { Logo } from '@/components/brand/Logo'
import { ANILLO_FOCO_OSCURO } from '@/lib/estilos'
import { cn } from '@/lib/utils'
import { BotonMenu } from './BotonMenu'

interface CabeceraMenuProps {
  /** Si el menú está desplegado (define si el botón dice "abrir" o "cerrar"). */
  abierto: boolean
  alAlternar: () => void
  /** Se llama al tocar el logo (en el celular sirve para cerrar el cajón). */
  alNavegar?: () => void
  className?: string
}

/**
 * Fila superior con el botón hamburguesa y el logo. Es la misma en la barra superior y dentro del
 * menú, con idéntica altura y posición: así el botón no se mueve al abrir o cerrar el menú.
 */
export function CabeceraMenu({ abierto, alAlternar, alNavegar, className }: CabeceraMenuProps) {
  return (
    <header className={cn('flex min-h-14 items-center gap-2 px-2 pt-[env(safe-area-inset-top)]', className)}>
      <BotonMenu abierto={abierto} onClick={alAlternar} />
      <Link to="/" onClick={alNavegar} aria-label="Ir al inicio" className={cn('rounded-md', ANILLO_FOCO_OSCURO)}>
        <Logo className="w-28" />
      </Link>
    </header>
  )
}
