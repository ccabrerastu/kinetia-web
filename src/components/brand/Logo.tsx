import logoBlanco from '@logo/Kinetia - Texto PNG.png'
import { cn } from '@/lib/utils'

interface LogoProps {
  /** `claro` para fondos oscuros (blanco); `marino` para fondos claros (azul del logo). */
  tono?: 'claro' | 'marino'
  className?: string
}

const PROPORCION = 1833 / 244

/**
 * Logo de Kinetia. El archivo original es blanco sobre transparente; para fondos claros
 * se usa como máscara y se pinta con el azul marino de la marca.
 */
export function Logo({ tono = 'claro', className }: LogoProps) {
  if (tono === 'claro') {
    return <img src={logoBlanco} alt="Kinetia" className={cn('h-auto w-40', className)} draggable={false} />
  }

  return (
    <span
      role="img"
      aria-label="Kinetia"
      className={cn('block w-40 bg-primary', className)}
      style={{
        aspectRatio: PROPORCION,
        maskImage: `url("${logoBlanco}")`,
        WebkitMaskImage: `url("${logoBlanco}")`,
        maskSize: 'contain',
        WebkitMaskSize: 'contain',
        maskRepeat: 'no-repeat',
        WebkitMaskRepeat: 'no-repeat',
      }}
    />
  )
}
