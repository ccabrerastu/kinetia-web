import { useState } from 'react'
import { ApiError } from '@/lib/api'
import { listarTodasLasVentas } from '../ventas.api'

/**
 * Exporta a Excel todos los pagos que coinciden con la búsqueda (no solo la página que se ve).
 * La librería del Excel pesa bastante, así que solo se descarga cuando alguien exporta.
 */
export function useExportarVentas() {
  const [exportando, setExportando] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const exportar = async (buscar: string) => {
    setExportando(true)
    setError(null)
    try {
      const [ventas, { exportarVentasExcel }] = await Promise.all([listarTodasLasVentas(buscar), import('../excel/exportarVentasExcel')])
      await exportarVentasExcel(ventas, buscar)
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'No se pudo generar el Excel. Inténtalo de nuevo.')
    } finally {
      setExportando(false)
    }
  }

  return { exportando, error, exportar }
}
