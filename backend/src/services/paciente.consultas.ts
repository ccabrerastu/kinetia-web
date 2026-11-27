import { db } from '../config/db'
import { SESIONES_AVISO_SESION_GRATIS, SESIONES_PARA_SESION_GRATIS } from '../config/negocio'
import type { ListaPacientesDto } from '../schemas/paciente.schema'
import { filtroBusqueda } from '../utils/busqueda'
import { paginar } from '../utils/paginacion'

/** Condiciones extra de la lista: por estado y por sesión gratis. La collation explícita evita el choque con los textos fijos de la vista. */
function filtrosExtra({ estado, gratis }: Pick<ListaPacientesDto, 'estado' | 'gratis'>) {
  const condiciones: string[] = []
  const params: unknown[] = []
  if (estado) {
    condiciones.push('estado COLLATE utf8mb4_unicode_ci = ?')
    params.push(estado)
  }
  if (gratis === 'disponible') condiciones.push("sesion_gratis COLLATE utf8mb4_unicode_ci = 'Disponible'")
  if (gratis === 'por_ganar') {
    // Todavía no la gana y le faltan pocas asistencias
    condiciones.push('sesion_gratis IS NULL AND sesiones_para_gratis >= ? AND sesiones_para_gratis < ?')
    params.push(SESIONES_PARA_SESION_GRATIS - SESIONES_AVISO_SESION_GRATIS, SESIONES_PARA_SESION_GRATIS)
  }
  return { condiciones, params }
}

/** Pacientes con su resumen (cómo llegó, pagos, estado, sesión gratis), los más recientes primero, de a 12; se busca por nombre o DNI. */
export async function listarResumen({ buscar, pagina, estado, gratis }: ListaPacientesDto) {
  const busqueda = filtroBusqueda(buscar, ['paciente', 'dni'])
  const extra = filtrosExtra({ estado, gratis })
  const condicion = [busqueda.sql, ...extra.condiciones].join(' AND ')
  const params = [...busqueda.params, ...extra.params]

  const [{ total }] = await db.select<{ total: number }>(`SELECT COUNT(*) AS total FROM vwPacienteResumen WHERE ${condicion}`, params)
  const { offset, resumen } = paginar(total, pagina)
  const pacientes = await db.select(
    `SELECT * FROM vwPacienteResumen WHERE ${condicion} ORDER BY idPaciente DESC LIMIT ? OFFSET ?`,
    [...params, resumen.porPagina, offset],
  )
  return { pacientes, ...resumen }
}
