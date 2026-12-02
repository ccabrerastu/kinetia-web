import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface EncabezadoPaginaProps {
  titulo: string
  descripcion?: string
  acciones?: ReactNode
  className?: string
}

export function EncabezadoPagina({ titulo, descripcion, acciones, className }: EncabezadoPaginaProps) {
  return (
    <header className={cn('flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between', className)}>
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">{titulo}</h1>
        {descripcion && <p className="mt-1.5 text-sm text-muted-foreground sm:text-base">{descripcion}</p>}
      </div>
      {acciones && <div className="shrink-0">{acciones}</div>}
    </header>
  )
}
