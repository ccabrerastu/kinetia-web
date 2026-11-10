import { useState } from 'react'
import { obtenerAgenda } from '@/features/citas/citas.api'
import { semanaInicial, sumarDias } from '@/lib/fechas'
import { hoyISO } from '@/lib/texto'
import { useConsulta } from '@/lib/useConsulta'
import { diasDeLaSemana } from '../agrupar'

/** Posición (0 = lunes) de hoy dentro de la semana; si hoy no cae en ella, el primer día. */
const indiceDeHoy = (hoy: string, lunes: string) => Math.max(0, diasDeLaSemana(lunes).findIndex((dia) => dia.fecha === hoy))

/** Semana que se está viendo, el día elegido (en celular) y las citas de esa semana. */
export function useAgenda() {
  const [hoy] = useState(hoyISO)
  const semanaDeHoy = semanaInicial(hoy)
  const [lunes, setLunes] = useState(semanaDeHoy)
  const [version, setVersion] = useState(0)
  const [indiceDia, setIndiceDia] = useState(() => indiceDeHoy(hoy, semanaDeHoy))

  const dias = diasDeLaSemana(lunes)
  const citas = useConsulta({ desde: lunes, hasta: dias[dias.length - 1].fecha, version }, ({ desde, hasta }) =>
    obtenerAgenda(desde, hasta),
  )

  return {
    hoy,
    lunes,
    dias,
    indiceDia,
    citas,
    esSemanaDeHoy: lunes === semanaDeHoy,
    elegirDia: setIndiceDia,
    recargar: () => setVersion((actual) => actual + 1),
    semanaAnterior: () => setLunes((actual) => sumarDias(actual, -7)),
    semanaSiguiente: () => setLunes((actual) => sumarDias(actual, 7)),
    irAHoy: () => {
      setLunes(semanaDeHoy)
      setIndiceDia(indiceDeHoy(hoy, semanaDeHoy))
    },
  }
}

export type Agenda = ReturnType<typeof useAgenda>
