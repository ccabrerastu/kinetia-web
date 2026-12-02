import { ArrowLeft } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { cn } from '@/lib/utils'
import { EncabezadoPagina } from './EncabezadoPagina'

interface PaginaProps {
  titulo: string
  descripcion?: string
  acciones?: ReactNode
  volverA?: { ruta: string; etiqueta: string }
  ancho?: 'normal' | 'amplio'
  children: ReactNode
}

const ANCHO_MAXIMO = { normal: 'max-w-3xl', amplio: 'max-w-6xl' } as const

export function Pagina({ titulo, descripcion, acciones, volverA, ancho = 'normal', children }: PaginaProps) {
  return (
    <div className={cn('mx-auto w-full px-4 py-6 sm:px-6 lg:py-10', ANCHO_MAXIMO[ancho])}>
      {volverA && (
        <Link
          to={volverA.ruta}
          className="mb-3 inline-flex min-h-9 items-center gap-1.5 rounded-md text-sm font-semibold text-brand-600 hover:text-brand-800 focus-visible:ring-4 focus-visible:ring-ring/30 focus-visible:outline-none"
        >
          <ArrowLeft className="size-4" aria-hidden />
          {volverA.etiqueta}
        </Link>
      )}
      <EncabezadoPagina titulo={titulo} descripcion={descripcion} acciones={acciones} className="mb-6" />
      {children}
    </div>
  )
}
