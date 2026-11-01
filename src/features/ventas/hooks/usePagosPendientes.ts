import { useConsulta } from '@/lib/useConsulta'
import { obtenerPagosPendientes } from '../ventas.api'

/** Segundos abonos pendientes: los de un paciente, o los de todos si no se indica. */
export const usePagosPendientes = (idPaciente?: number) =>
  useConsulta({ idPaciente }, ({ idPaciente: id }) => obtenerPagosPendientes(id))
