import { useState } from 'react'
import { ApiError } from '@/lib/api'
import { obtenerHistoria } from '../historia.api'
import type { HistoriaClinica } from '../types'

/**
 * Exporta la historia de un paciente a PDF. Recibe el id (la trae del servidor) o la historia ya cargada.
 * La librería del PDF pesa bastante, así que solo se descarga cuando alguien exporta.
 */
export function useExportarPdf() {
  const [exportando, setExportando] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)

  const exportar = async (origen: number | HistoriaClinica) => {
    setExportando(typeof origen === 'number' ? origen : origen.paciente.idPaciente)
    setError(null)
    try {
      const historia = typeof origen === 'number' ? await obtenerHistoria(origen) : origen
      const { exportarHistoriaPdf } = await import('../pdf/exportarHistoriaPdf')
      await exportarHistoriaPdf(historia)
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'No se pudo generar el PDF. Inténtalo de nuevo.')
    } finally {
      setExportando(null)
    }
  }

  return { exportando, error, exportar }
}
