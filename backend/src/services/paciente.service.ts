import { db, withTransaction, type ResultadoEscritura } from '../config/db'
import { AppError } from '../errors/AppError'
import type { BuscarPacientesDto, CrearPacienteDto } from '../schemas/paciente.schema'
import { filtroBusqueda } from '../utils/busqueda'
import { asignarCodigo, codigoTemporal } from '../utils/codigos'

const COLUMNAS = `p.idPaciente, p.codigo, p.nombres, p.apellidos, p.dni, p.fecha_nacimiento,
  p.telefono, p.genero, c.nombre AS canal_captacion, p.creado_en`

const DESDE = 'FROM tbPaciente p JOIN tbCanalCaptacion c ON c.idCanalCaptacion = p.idCanalCaptacion'

export async function registrar(datos: CrearPacienteDto, idUsuario: number) {
  await db.exigir(
    'SELECT 1 FROM tbCanalCaptacion WHERE idCanalCaptacion = ? AND activo = 1',
    [datos.idCanalCaptacion],
    'El canal de captación no existe',
  )

  const duplicado = await db.select('SELECT codigo FROM tbPaciente WHERE dni = ?', [datos.dni])
  if (duplicado.length > 0) throw AppError.conflict('Ya existe un paciente registrado con ese DNI')

  const idPaciente = await withTransaction(async (tx) => {
    const { insertId } = await tx.query<ResultadoEscritura>('INSERT INTO tbPaciente SET ?', [
      {
        codigo: codigoTemporal(),
        nombres: datos.nombres,
        apellidos: datos.apellidos,
        dni: datos.dni,
        fecha_nacimiento: datos.fechaNacimiento,
        telefono: datos.telefono,
        genero: datos.genero,
        idCanalCaptacion: datos.idCanalCaptacion,
        idUsuarioRegistro: idUsuario,
      },
    ])
    await asignarCodigo(tx, { tabla: 'tbPaciente', columnaId: 'idPaciente', prefijo: 'P', id: insertId })
    return insertId
  })

  return obtenerPorId(idPaciente)
}

export function obtenerPorId(idPaciente: number) {
  return db.exigir(`SELECT ${COLUMNAS} ${DESDE} WHERE p.idPaciente = ?`, [idPaciente], 'Paciente no encontrado')
}

/** Busca por nombre, apellido o DNI (cada palabra puede estar en cualquiera de ellos). */
export function buscar({ buscar: texto, limit }: BuscarPacientesDto) {
  const filtro = filtroBusqueda(texto, ["CONCAT(p.nombres, ' ', p.apellidos)", 'p.dni'])
  return db.select(`SELECT ${COLUMNAS} ${DESDE} WHERE ${filtro.sql} ORDER BY p.apellidos, p.nombres LIMIT ?`, [
    ...filtro.params,
    limit,
  ])
}
