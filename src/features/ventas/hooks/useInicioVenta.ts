import { useSearchParams } from 'react-router-dom'
import { ApiError } from '@/lib/api'
import { enteroPositivo } from '@/lib/texto'
import { useConsulta } from '@/lib/useConsulta'
import { obtenerPaciente } from '@/features/pacientes/pacientes.api'
import type { InicioVenta } from '../types'
import { obtenerPagosPendientes } from '../ventas.api'

interface Solicitud {
  idPaciente: number
  idVenta: number
}

async function cargarInicio({ idPaciente, idVenta }: Solicitud): Promise<InicioVenta> {
  const [paciente, pendientes] = await Promise.all([obtenerPaciente(idPaciente), obtenerPagosPendientes(idPaciente)])
  const abono = pendientes.find((pendiente) => pendiente.idVenta === idVenta)
  if (!abono) throw new ApiError('Ese segundo abono ya no está pendiente.', 404)
  return { paciente, abono }
}

/**
 * Lee de la dirección (`?paciente=3&abono=7`) a qué paciente y segundo abono hay que dejar elegidos,
 * y trae sus datos. Sin esos parámetros no pide nada (estado "inactivo"): es un pago normal.
 */
export function useInicioVenta() {
  const [parametros] = useSearchParams()
  const idPaciente = enteroPositivo(parametros.get('paciente'))
  const idVenta = enteroPositivo(parametros.get('abono'))

  return useConsulta(idPaciente !== null && idVenta !== null ? { idPaciente, idVenta } : null, cargarInicio)
}
