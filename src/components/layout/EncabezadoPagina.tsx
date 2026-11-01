interface EncabezadoPaginaProps {
  titulo: string
  descripcion?: string
  className?: string
}

/** Título de pantalla con su descripción; el mismo estilo en el login y en las pantallas internas. */
export function EncabezadoPagina({ titulo, descripcion, className }: EncabezadoPaginaProps) {
  return (
    <header className={className}>
      <h1 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">{titulo}</h1>
      {descripcion && <p className="mt-1.5 text-sm text-muted-foreground sm:text-base">{descripcion}</p>}
    </header>
  )
}
