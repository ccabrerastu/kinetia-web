import type { ReactNode } from 'react'

interface SeccionProps {
  titulo: string
  descripcion?: string
  children: ReactNode
}

/** Bloque de un formulario largo, con su título. Las secciones se separan con una línea fina. */
export function Seccion({ titulo, descripcion, children }: SeccionProps) {
  return (
    <section className="space-y-5 border-t border-border pt-6 first:border-t-0 first:pt-0">
      <div>
        <h2 className="text-base font-bold sm:text-lg">{titulo}</h2>
        {descripcion && <p className="mt-0.5 text-sm text-muted-foreground">{descripcion}</p>}
      </div>
      {children}
    </section>
  )
}
