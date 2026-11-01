import { useConsulta } from '@/lib/useConsulta'
import { obtenerSesiones, obtenerSesionesGratis } from '../citas.api'
import { construirOpciones } from '../opciones-cita'

/** Lo que un paciente puede agendar: sus paquetes con sesiones y su sesión gratis, si la tiene. */
export const useOpcionesCita = (idPaciente: number | null) =>
  useConsulta(idPaciente === null ? null : { idPaciente }, async ({ idPaciente: id }) => {
    const [paquetes, gratis] = await Promise.all([obtenerSesiones(id), obtenerSesionesGratis(id)])
    return construirOpciones(paquetes, gratis)
  })
