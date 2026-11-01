import { Loader2 } from 'lucide-react'

export function PantallaCarga() {
  return (
    <div className="grid min-h-dvh place-items-center bg-primary text-primary-foreground" role="status">
      <Loader2 className="size-8 animate-spin text-brand-200" aria-hidden />
      <span className="sr-only">Cargando…</span>
    </div>
  )
}
