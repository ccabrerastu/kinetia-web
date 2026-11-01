import type { LucideIcon } from 'lucide-react'

interface EstadoVacioProps {
  icono: LucideIcon
  titulo: string
  texto?: string
}

/** Mensaje para cuando una lista no tiene nada que mostrar. */
export function EstadoVacio({ icono: Icono, titulo, texto }: EstadoVacioProps) {
  return (
    <div className="grid justify-items-center gap-1 py-10 text-center">
      <span className="mb-3 grid size-14 place-items-center rounded-full bg-emerald-50 text-emerald-600 ring-8 ring-emerald-50/60">
        <Icono className="size-7" aria-hidden />
      </span>
      <p className="text-lg font-bold">{titulo}</p>
      {texto && <p className="max-w-sm text-sm text-muted-foreground">{texto}</p>}
    </div>
  )
}
