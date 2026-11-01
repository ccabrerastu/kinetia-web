import { AlertCircle } from 'lucide-react'
import type { ReactNode } from 'react'

/** Aviso de error en rojo, anunciado por los lectores de pantalla. */
export function Alerta({ children }: { children: ReactNode }) {
  return (
    <div
      role="alert"
      className="flex items-start gap-3 rounded-xl border border-destructive/20 bg-destructive-soft p-3.5 text-sm font-medium text-destructive"
    >
      <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
      <div>{children}</div>
    </div>
  )
}
