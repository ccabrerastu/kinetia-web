import { useConsulta } from '@/lib/useConsulta'
import { obtenerPagosPendientes } from '../ventas.api'

export const usePagosPendientes = (idPaciente?: number) =>
  useConsulta({ idPaciente }, ({ idPaciente: id }) => obtenerPagosPendientes(id))
