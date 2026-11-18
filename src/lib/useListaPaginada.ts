import { useState } from 'react'
import { useConsulta } from './useConsulta'

/** Espera tras la última tecla antes de buscar. */
const ESPERA_BUSQUEDA_MS = 300

/**
 * Qué se busca, en qué página está, y la página de resultados que corresponde (la pide `pedir`).
 * Si la lista tiene un filtro aparte de la búsqueda (por ejemplo, el estado), se pasa su valor inicial
 * y `pedir` lo recibe como tercer dato; cambiarlo también vuelve a la primera página.
 */
export function useListaPaginada<T, F = undefined>(pedir: (buscar: string, pagina: number, filtro: F) => Promise<T>, filtroInicial?: F) {
  const [buscar, setBuscar] = useState('')
  const [pagina, setPagina] = useState(1)
  const [filtro, setFiltro] = useState(filtroInicial as F)
  const lista = useConsulta(
    { buscar: buscar.trim(), pagina, filtro },
    ({ buscar: texto, pagina: numero, filtro: actual }) => pedir(texto, numero, actual),
    ESPERA_BUSQUEDA_MS,
  )

  return {
    buscar,
    filtro,
    lista,
    /** Buscar de nuevo siempre empieza en la primera página. */
    cambiarBusqueda: (texto: string) => {
      setBuscar(texto)
      setPagina(1)
    },
    cambiarFiltro: (valor: F) => {
      setFiltro(valor)
      setPagina(1)
    },
    irAPagina: setPagina,
  }
}
