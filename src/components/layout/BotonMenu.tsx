import { Menu } from 'lucide-react'
import { ANILLO_FOCO_OSCURO } from '@/lib/estilos'
import { cn } from '@/lib/utils'

interface BotonMenuProps {
  abierto: boolean
  onClick: () => void
}

export function BotonMenu({ abierto, onClick }: BotonMenuProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={abierto ? 'Cerrar menú' : 'Abrir menú'}
      aria-expanded={abierto}
      className={cn(
        'grid size-11 shrink-0 place-items-center rounded-xl text-primary-foreground transition-colors hover:bg-white/10',
        ANILLO_FOCO_OSCURO,
      )}
    >
      <Menu className="size-6" aria-hidden />
    </button>
  )
}
