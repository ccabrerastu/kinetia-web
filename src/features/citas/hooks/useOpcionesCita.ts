import { useConsulta } from '@/lib/useConsulta'
import { obtenerSesiones, obtenerSesionesGratis } from '../citas.api'
import { construirOpciones } from '../opciones-cita'

export const useOpcionesCita = (idPaciente: number | null) =>
  useConsulta(idPaciente === null ? null : { idPaciente }, async ({ idPaciente: id }) => {
    const [paquetes, gratis] = await Promise.all([obtenerSesiones(id), obtenerSesionesGratis(id)])
    return construirOpciones(paquetes, gratis)
  })
