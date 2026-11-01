import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface EncabezadoPaginaProps {
  titulo: string
  descripcion?: string
  /** Botones de la pantalla (ej. "Nuevo pago"): a la derecha en pantallas grandes y debajo del título en celular. */
  acciones?: ReactNode
  className?: string
}

/** Título de pantalla con su descripción; el mismo estilo en el login y en las pantallas internas. */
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
