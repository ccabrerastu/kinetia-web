import { useState } from 'react'
import { useConsulta } from './useConsulta'

const ESPERA_BUSQUEDA_MS = 300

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
