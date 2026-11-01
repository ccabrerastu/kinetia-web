import { useConsulta } from '@/lib/useConsulta'
import { obtenerPagosPendientes } from '../ventas.api'

/** Segundos abonos que debe un paciente. */
export const usePagosPendientes = (idPaciente: number) =>
  useConsulta(String(idPaciente), () => obtenerPagosPendientes(idPaciente))
