import { FILAS_POR_PAGINA } from '../config/negocio'

/** Lo que hace falta para pedir una página (`offset`) y lo que se le devuelve al cliente para armar la paginación. */
export function paginar(total: number, pagina: number) {
  return {
    offset: (pagina - 1) * FILAS_POR_PAGINA,
    resumen: { total, pagina, porPagina: FILAS_POR_PAGINA, totalPaginas: Math.max(1, Math.ceil(total / FILAS_POR_PAGINA)) },
  }
}
