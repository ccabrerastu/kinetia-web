import { useState } from 'react'
import { useConsulta } from './useConsulta'

/** Espera tras la última tecla antes de buscar. */
const ESPERA_BUSQUEDA_MS = 300

/** Qué se busca, en qué página está, y la página de resultados que corresponde (la pide `pedir`). */
export function useListaPaginada<T>(pedir: (buscar: string, pagina: number) => Promise<T>) {
  const [buscar, setBuscar] = useState('')
  const [pagina, setPagina] = useState(1)
  const lista = useConsulta({ buscar: buscar.trim(), pagina }, ({ buscar: texto, pagina: numero }) => pedir(texto, numero), ESPERA_BUSQUEDA_MS)

  return {
    buscar,
    lista,
    /** Buscar de nuevo siempre empieza en la primera página. */
    cambiarBusqueda: (texto: string) => {
      setBuscar(texto)
      setPagina(1)
    },
    irAPagina: setPagina,
  }
}
