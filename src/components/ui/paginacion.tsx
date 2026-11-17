import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from './button'

interface PaginacionProps {
  pagina: number
  totalPaginas: number
  total: number
  porPagina: number
  onCambiar: (pagina: number) => void
}

/** Las páginas que se muestran: la primera, la última y las vecinas de la actual (con "…" entre medio). */
function paginasVisibles(pagina: number, totalPaginas: number): (number | 'puntos-antes' | 'puntos-despues')[] {
  if (totalPaginas <= 7) return Array.from({ length: totalPaginas }, (_, indice) => indice + 1)
  const cercanas = [pagina - 1, pagina, pagina + 1].filter((n) => n > 1 && n < totalPaginas)
  return [1, ...(cercanas[0] > 2 ? ['puntos-antes' as const] : []), ...cercanas, ...(cercanas[cercanas.length - 1] < totalPaginas - 1 ? ['puntos-despues' as const] : []), totalPaginas]
}

/** "Mostrando 13–24 de 30" con los botones para cambiar de página. En el celular solo Anterior / Siguiente. */
export function Paginacion({ pagina, totalPaginas, total, porPagina, onCambiar }: PaginacionProps) {
  if (total === 0) return null
  const desde = (pagina - 1) * porPagina + 1
  const hasta = Math.min(pagina * porPagina, total)

  return (
    <nav aria-label="Paginación" className="mt-4 flex flex-col items-center gap-3 sm:flex-row sm:justify-between">
      <p className="text-sm text-muted-foreground">
        Mostrando <strong className="text-foreground">{desde}–{hasta}</strong> de <strong className="text-foreground">{total}</strong>
      </p>

      <div className="flex items-center gap-1.5">
        <Button variant="outline" size="sm" onClick={() => onCambiar(pagina - 1)} disabled={pagina <= 1}>
          <ChevronLeft className="size-4" aria-hidden />
          Anterior
        </Button>

        <span className="px-2 text-sm font-semibold sm:hidden">
          {pagina} / {totalPaginas}
        </span>
        <ul className="hidden items-center gap-1.5 sm:flex">
          {paginasVisibles(pagina, totalPaginas).map((elemento) =>
            typeof elemento === 'number' ? (
              <li key={elemento}>
                <Button
                  variant={elemento === pagina ? 'default' : 'outline'}
                  size="sm"
                  className="min-w-9 px-2"
                  aria-label={`Página ${elemento}`}
                  aria-current={elemento === pagina ? 'page' : undefined}
                  onClick={() => onCambiar(elemento)}
                >
                  {elemento}
                </Button>
              </li>
            ) : (
              <li key={elemento} aria-hidden className="px-1 text-muted-foreground">
                …
              </li>
            ),
          )}
        </ul>

        <Button variant="outline" size="sm" onClick={() => onCambiar(pagina + 1)} disabled={pagina >= totalPaginas}>
          Siguiente
          <ChevronRight className="size-4" aria-hidden />
        </Button>
      </div>
    </nav>
  )
}
