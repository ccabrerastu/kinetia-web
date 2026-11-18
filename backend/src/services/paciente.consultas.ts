import { db } from '../config/db'
import type { ListaPacientesDto } from '../schemas/paciente.schema'
import { filtroBusqueda } from '../utils/busqueda'
import { paginar } from '../utils/paginacion'

/** Pacientes con su resumen (cómo llegó, pagos, estado), los más recientes primero, de a 12; se busca por nombre o DNI. */
export async function listarResumen({ buscar, pagina, estado }: ListaPacientesDto) {
  const filtro = filtroBusqueda(buscar, ['paciente', 'dni'])
  // La collation explícita evita el choque con los textos fijos de la vista
  const condicion = estado ? `${filtro.sql} AND estado COLLATE utf8mb4_unicode_ci = ?` : filtro.sql
  const params = estado ? [...filtro.params, estado] : filtro.params

  const [{ total }] = await db.select<{ total: number }>(`SELECT COUNT(*) AS total FROM vwPacienteResumen WHERE ${condicion}`, params)
  const { offset, resumen } = paginar(total, pagina)
  const pacientes = await db.select(
    `SELECT * FROM vwPacienteResumen WHERE ${condicion} ORDER BY idPaciente DESC LIMIT ? OFFSET ?`,
    [...params, resumen.porPagina, offset],
  )
  return { pacientes, ...resumen }
}
