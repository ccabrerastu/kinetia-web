import type { ReactNode } from 'react'
import { EncabezadoPagina } from './EncabezadoPagina'

interface PaginaProps {
  titulo: string
  descripcion?: string
  children: ReactNode
}

/** Cuerpo estándar de las pantallas internas: ancho máximo, márgenes y encabezado. */
export function Pagina({ titulo, descripcion, children }: PaginaProps) {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6 lg:py-10">
      <EncabezadoPagina titulo={titulo} descripcion={descripcion} className="mb-6" />
      {children}
    </div>
  )
}
