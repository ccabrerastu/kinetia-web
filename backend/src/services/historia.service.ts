import { db } from '../config/db'
import type { BusquedaPaginadaDto } from '../schemas/comunes.schema'
import { filtroBusqueda } from '../utils/busqueda'
import { paginar } from '../utils/paginacion'

/** Pacientes ordenados por apellido, de a 12, con el total para armar la paginación. */
export async function listar({ buscar, pagina }: BusquedaPaginadaDto) {
  const filtro = filtroBusqueda(buscar, ["CONCAT(nombres, ' ', apellidos)", 'dni'])
  const [{ total }] = await db.select<{ total: number }>(`SELECT COUNT(*) AS total FROM tbPaciente WHERE ${filtro.sql}`, filtro.params)
  const { offset, resumen } = paginar(total, pagina)
  const pacientes = await db.select(
    `SELECT idPaciente, codigo, nombres, apellidos, dni FROM tbPaciente
     WHERE ${filtro.sql} ORDER BY apellidos, nombres, idPaciente LIMIT ? OFFSET ?`,
    [...filtro.params, resumen.porPagina, offset],
  )
  return { pacientes, ...resumen }
}

/**
 * La historia clínica de un paciente: sus datos personales, cada pago (con la fecha en que pagó) y cada sesión
 * (fecha, quién atendió, observaciones, y si se canceló o reprogramó), más su sesión gratis si ganó una.
 */
export async function obtener(idPaciente: number) {
  const paciente = await db.exigir(
    `SELECT p.idPaciente, p.codigo, p.nombres, p.apellidos, p.dni, p.fecha_nacimiento, p.telefono, p.genero,
            c.nombre AS canal_captacion, u.usuario AS registrado_por, p.creado_en
     FROM tbPaciente p
     JOIN tbCanalCaptacion c ON c.idCanalCaptacion = p.idCanalCaptacion
     JOIN tbUsuario u ON u.idUsuario = p.idUsuarioRegistro
     WHERE p.idPaciente = ?`,
    [idPaciente],
    'Paciente no encontrado',
  )
  const [pagos, sesiones, sesionesGratis] = await Promise.all([
    db.select('SELECT * FROM vwHistorialPago WHERE idPaciente = ? ORDER BY fecha_pago, idVenta', [idPaciente]),
    db.select('SELECT * FROM vwHistorialCita WHERE idPaciente = ? ORDER BY fecha, hora, idCita', [idPaciente]),
    db.select(
      `SELECT sg.ganada_en, sg.vence_en,
              (SELECT c.fecha FROM tbCita c WHERE c.idSesionGratis = sg.idSesionGratis AND c.estado <> 'cancelada' LIMIT 1) AS canjeada_el
       FROM tbSesionGratis sg WHERE sg.idPaciente = ?`,
      [idPaciente],
    ),
  ])
  return { paciente, pagos, sesiones, sesionGratis: sesionesGratis[0] ?? null }
}
