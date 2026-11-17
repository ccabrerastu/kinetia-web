export interface Patologia {
  idPatologia: number
  nombre: string
  requiereDetalle: number
}

export interface CanalCaptacion {
  idCanalCaptacion: number
  nombre: string
}

export interface MotivoCancelacion {
  idMotivoCancelacion: number
  nombre: string
}

export interface OrigenPrecio {
  idOrigenPrecio: number
  nombre: string
  requiereConvenio: number
  esPrecioLista: number
  /** La sesión no se cobra (S/ 0) y no lleva medio de pago. */
  esCanje: number
}

export interface MedioPago {
  idMedioPago: number
  nombre: string
  requiereComprobante: number
}

export interface Convenio {
  idConvenio: number
  nombre: string
}

export interface Fisioterapeuta {
  idFisioterapeuta: number
  nombres: string
  apellidos: string | null
}

export interface PrecioPaquete {
  idPaquete: number
  idOrigenPrecio: number
  precio: number
}

export interface Paquete {
  idPaquete: number
  nombre: string
  numSesiones: number
  duracionMin: number
  idPaqueteSiguiente: number | null
  /** Solo se vende a precio regular (la primera terapia). */
  soloPrecioLista: number
  precios: PrecioPaquete[]
}

export interface HorarioAtencion {
  diaSemana: number
  horaInicio: string
  capacidad: number
}

export interface Rol {
  idRol: number
  nombre: string
}

/** Todos los catálogos activos, tal como los entrega GET /api/catalogos. */
export interface Catalogos {
  paquetes: Paquete[]
  patologias: Patologia[]
  canalesCaptacion: CanalCaptacion[]
  motivosCancelacion: MotivoCancelacion[]
  origenesPrecio: OrigenPrecio[]
  mediosPago: MedioPago[]
  convenios: Convenio[]
  fisioterapeutas: Fisioterapeuta[]
  roles: Rol[]
  horarios: HorarioAtencion[]
}
