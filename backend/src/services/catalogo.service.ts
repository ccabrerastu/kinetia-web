import { db } from '../config/db'

interface Paquete {
  idPaquete: number
  nombre: string
  numSesiones: number
  duracionMin: number
  idPaqueteSiguiente: number | null
  soloPrecioLista: number
}

interface PrecioPaquete {
  idPaquete: number
  idOrigenPrecio: number
  precio: number
}

const activos = (columnas: string, tabla: string, orden: string) =>
  db.select(`SELECT ${columnas} FROM ${tabla} WHERE activo = 1 ORDER BY ${orden}`)

/** Todos los catálogos activos en una sola consulta, para llenar los combos de los formularios. */
export async function obtenerCatalogos() {
  const [paquetes, precios, ...catalogos] = await Promise.all([
    db.select<Paquete>(
      `SELECT idPaquete, nombre, num_sesiones, duracion_min, idPaqueteSiguiente, solo_precio_lista
       FROM tbPaquete WHERE activo = 1 ORDER BY num_sesiones, nombre`,
    ),
    db.select<PrecioPaquete>('SELECT idPaquete, idOrigenPrecio, precio FROM tbPaquetePrecio'),
    activos('idPatologia, nombre, requiere_detalle', 'tbPatologia', 'idPatologia'),
    activos('idCanalCaptacion, nombre', 'tbCanalCaptacion', 'idCanalCaptacion'),
    db.select(
      'SELECT idMotivoCancelacion, nombre FROM tbMotivoCancelacion WHERE activo = 1 AND es_reprogramacion = 0 ORDER BY idMotivoCancelacion',
    ),
    activos('idOrigenPrecio, nombre, requiere_convenio, es_precio_lista, es_canje', 'tbOrigenPrecio', 'idOrigenPrecio'),
    activos('idMedioPago, nombre, requiere_comprobante', 'tbMedioPago', 'idMedioPago'),
    activos('idConvenio, nombre', 'tbConvenio', 'nombre'),
    activos('idFisioterapeuta, nombres, apellidos', 'tbFisioterapeuta', 'idFisioterapeuta'),
    activos('idRol, nombre', 'tbRol', 'idRol'),
    activos('dia_semana, hora_inicio, capacidad', 'tbHorarioAtencion', 'dia_semana, hora_inicio'),
  ])
  const [patologias, canalesCaptacion, motivosCancelacion, origenesPrecio, mediosPago, convenios, fisioterapeutas, roles, horarios] =
    catalogos

  return {
    paquetes: paquetes.map((paquete) => ({
      ...paquete,
      precios: precios.filter((precio) => precio.idPaquete === paquete.idPaquete),
    })),
    patologias,
    canalesCaptacion,
    motivosCancelacion,
    origenesPrecio,
    mediosPago,
    convenios,
    fisioterapeutas,
    roles,
    horarios,
  }
}
