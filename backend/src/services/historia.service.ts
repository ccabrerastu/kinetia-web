import { db } from '../config/db'
import type { BusquedaPaginadaDto } from '../schemas/comunes.schema'
import { CAMPOS_EVALUACION, type EvaluacionDto } from '../schemas/historia.schema'
import { filtroBusqueda } from '../utils/busqueda'
import { paginar } from '../utils/paginacion'

export async function listar({ buscar, pagina }: BusquedaPaginadaDto) {
  const filtro = filtroBusqueda(buscar, ["CONCAT(nombres, ' ', apellidos)", 'dni'])
  const [{ total }] = await db.select<{ total: number }>(`SELECT COUNT(*) AS total FROM tbPaciente WHERE ${filtro.sql}`, filtro.params)
  const { offset, resumen } = paginar(total, pagina)
  const pacientes = await db.select(
    `SELECT p.idPaciente, p.codigo, p.nombres, p.apellidos, p.dni, COALESCE(e.completa, 0) AS evaluacion_completa
     FROM tbPaciente p
     LEFT JOIN tbEvaluacionClinica e ON e.idPaciente = p.idPaciente
     WHERE ${filtro.sql} ORDER BY p.apellidos, p.nombres, p.idPaciente LIMIT ? OFFSET ?`,
    [...filtro.params, resumen.porPagina, offset],
  )
  return { pacientes, ...resumen }
}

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
  const [evaluacion, pagos, sesiones, sesionesGratis] = await Promise.all([
    obtenerEvaluacion(idPaciente),
    db.select('SELECT * FROM vwHistorialPago WHERE idPaciente = ? ORDER BY fecha_pago, idVenta', [idPaciente]),
    db.select('SELECT * FROM vwHistorialCita WHERE idPaciente = ? ORDER BY fecha, hora, idCita', [idPaciente]),
    db.select(
      `SELECT sg.ganada_en, sg.vence_en,
              (SELECT c.fecha FROM tbCita c WHERE c.idSesionGratis = sg.idSesionGratis AND c.estado <> 'cancelada' LIMIT 1) AS canjeada_el
       FROM tbSesionGratis sg WHERE sg.idPaciente = ?`,
      [idPaciente],
    ),
  ])
  return { paciente, evaluacion, pagos, sesiones, sesionGratis: sesionesGratis[0] ?? null }
}

async function obtenerEvaluacion(idPaciente: number) {
  const [evaluacion] = await db.select(
    `SELECT e.*, ur.usuario AS registrado_por, ua.usuario AS actualizado_por
     FROM tbEvaluacionClinica e
     JOIN tbUsuario ur ON ur.idUsuario = e.idUsuarioRegistro
     JOIN tbUsuario ua ON ua.idUsuario = e.idUsuarioActualizacion
     WHERE e.idPaciente = ?`,
    [idPaciente],
  )
  return evaluacion ?? null
}

export async function evaluacionDe(idPaciente: number) {
  await db.exigir('SELECT 1 FROM tbPaciente WHERE idPaciente = ?', [idPaciente], 'Paciente no encontrado')
  return obtenerEvaluacion(idPaciente)
}

const aColumna = (campo: string) => campo.replace(/[A-Z]/g, (letra) => `_${letra.toLowerCase()}`)

export async function guardarEvaluacion(idPaciente: number, datos: EvaluacionDto, idUsuario: number) {
  await db.exigir('SELECT 1 FROM tbPaciente WHERE idPaciente = ?', [idPaciente], 'Paciente no encontrado')

  const columnas = CAMPOS_EVALUACION.map(aColumna)
  const actualizar = [...columnas, 'idUsuarioActualizacion'].map((columna) => `${columna} = VALUES(${columna})`).join(', ')
  await db.query(
    `INSERT INTO tbEvaluacionClinica (idPaciente, ${columnas.join(', ')}, idUsuarioRegistro, idUsuarioActualizacion)
     VALUES (?, ${columnas.map(() => '?').join(', ')}, ?, ?)
     ON DUPLICATE KEY UPDATE ${actualizar}`,
    [idPaciente, ...CAMPOS_EVALUACION.map((campo) => datos[campo]), idUsuario, idUsuario],
  )
  return obtenerEvaluacion(idPaciente)
}
