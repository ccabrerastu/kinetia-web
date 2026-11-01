import type { HTMLAttributes } from 'react'
import { cn } from '@/lib/utils'

/** Tarjeta blanca con sombra suave: el contenedor de formularios y paneles. */
export function Tarjeta({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn('rounded-3xl bg-background shadow-xl shadow-brand-900/5 ring-1 ring-brand-900/5', className)}
      {...props}
    />
  )
}
