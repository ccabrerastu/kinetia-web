import { AlertCircle, CircleCheck, Info } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface AlertaProps {
  children: ReactNode
  /** `error` (rojo, se anuncia al instante), `info` (azul, informativo) o `exito` (verde, algo salió bien). */
  tono?: 'error' | 'info' | 'exito'
}

const TONOS = {
  error: {
    clases: 'border-destructive/20 bg-destructive-soft text-destructive',
    icono: AlertCircle,
    role: 'alert',
  },
  info: { clases: 'border-brand-200 bg-brand-50 text-brand-800', icono: Info, role: 'status' },
  exito: { clases: 'border-emerald-200 bg-emerald-50 text-emerald-800', icono: CircleCheck, role: 'status' },
} as const

/** Aviso destacado: de error o informativo. Se puede enfocar para llevar la vista hasta él. */
export function Alerta({ children, tono = 'error' }: AlertaProps) {
  const { clases, icono: Icono, role } = TONOS[tono]

  return (
    <div
      role={role}
      tabIndex={-1}
      className={cn('flex items-start gap-3 rounded-xl border p-3.5 text-sm font-medium outline-none', clases)}
    >
      <Icono className="mt-0.5 size-4 shrink-0" aria-hidden />
      <div>{children}</div>
    </div>
  )
}
