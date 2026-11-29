import { fecha, id, ref, type Objeto } from './ayudas'

const texto = (ejemplo: string): Objeto => ({ type: 'string', example: ejemplo })
const numero = (ejemplo: number): Objeto => ({ type: 'number', example: ejemplo })
const marca = (descripcion: string): Objeto => ({ type: 'integer', enum: [0, 1], description: descripcion })

const propiedadesHorario: Objeto = {
  idFisioterapeuta: id,
  fecha,
  hora: { type: 'string', pattern: '^([01]\\d|2[0-3]):[0-5]\\d$', example: '09:00' },
}
const horarioCita: Objeto = {
  type: 'object',
  required: ['idFisioterapeuta', 'fecha', 'hora'],
  properties: propiedadesHorario,
}

export const esquemas: Record<string, Objeto> = {
  Error: {
    type: 'object',
    properties: {
      error: texto('El DNI debe tener entre 8 y 15 dígitos'),
      detalles: {
        type: 'array',
        description: 'Solo en errores de validación: qué campo falló y por qué.',
        items: { type: 'object', properties: { campo: texto('dni'), mensaje: texto('El DNI debe tener entre 8 y 15 dígitos') } },
      },
    },
  },

  LoginRequest: {
    type: 'object',
    required: ['usuario', 'password'],
    properties: { usuario: texto('admin-kinetia'), password: texto('su contraseña') },
  },
  Usuario: {
    type: 'object',
    properties: { idUsuario: id, nombres: texto('Admin'), apellidos: texto('Kinetia'), rol: texto('admin') },
  },
  LoginResponse: {
    type: 'object',
    properties: { token: texto('eyJhbGciOi...'), usuario: ref('Usuario') },
  },
  CambiarContrasena: {
    type: 'object',
    required: ['contrasenaActual', 'contrasenaNueva'],
    properties: {
      contrasenaActual: texto('la que usas hoy'),
      contrasenaNueva: { type: 'string', minLength: 8, maxLength: 100, description: 'Al menos 8 caracteres y distinta de la actual.', example: 'MiClaveNueva2026' },
    },
  },
  CrearUsuario: {
    type: 'object',
    required: ['nombres', 'apellidos', 'usuario', 'password', 'idRol'],
    properties: {
      nombres: texto('Ana'),
      apellidos: texto('López'),
      usuario: { type: 'string', pattern: '^[a-z0-9._-]{4,50}$', example: 'ana.lopez' },
      password: { type: 'string', minLength: 8, example: 'Clave12345' },
      idRol: id,
    },
  },

  CrearPaciente: {
    type: 'object',
    required: ['nombres', 'apellidos', 'dni', 'fechaNacimiento', 'telefono', 'genero', 'idCanalCaptacion'],
    properties: {
      nombres: texto('María Fernanda'),
      apellidos: texto('Pérez Ruiz'),
      dni: { type: 'string', pattern: '^\\d{8,15}$', description: 'Solo dígitos, de 8 a 15.', example: '45612378' },
      fechaNacimiento: { ...fecha, example: '1992-04-18' },
      telefono: { type: 'string', pattern: '^\\d{9,15}$', description: 'Solo dígitos, de 9 a 15.', example: '987654321' },
      genero: { type: 'string', enum: ['femenino', 'masculino', 'otro'] },
      idCanalCaptacion: { ...id, description: 'Cómo se enteró del servicio (ver /api/catalogos).' },
    },
  },
  Paciente: {
    type: 'object',
    properties: {
      idPaciente: id,
      codigo: texto('P0001'),
      nombres: texto('María Fernanda'),
      apellidos: texto('Pérez Ruiz'),
      dni: texto('45612378'),
      fechaNacimiento: fecha,
      telefono: texto('987654321'),
      genero: texto('femenino'),
      canalCaptacion: texto('Instagram'),
      creadoEn: texto('2026-11-01 16:07:21'),
    },
  },

  CrearVenta: {
    type: 'object',
    required: ['idPaciente', 'idPaquete', 'idOrigenPrecio', 'montoPagado'],
    description:
      'Pago de un paquete. Una venta nueva pide `idPatologias` y `primeraCita`; un abono (2.º o 3.º) pide `idVentaOrigen` y nada de eso.',
    properties: {
      idPaciente: id,
      idPaquete: id,
      idVentaOrigen: { ...id, description: 'Solo en un abono (2.º o 3.º): la venta del primer abono.' },
      idOrigenPrecio: { ...id, description: 'Precio de lista, convenio, socio o promoción.' },
      idConvenio: { ...id, description: 'Obligatorio si el origen del precio es un convenio.' },
      montoPagado: { ...numero(225), minimum: 0, description: 'Mayor a 0; en un canje es 0.' },
      idMedioPago: { ...id, description: 'Obligatorio, salvo en un canje (no hay pago).' },
      idPatologias: { type: 'array', items: id, description: 'Motivos de consulta (ventas nuevas).' },
      motivoOtros: { type: 'string', description: 'Detalle si se marcó "Otros".', example: 'Dolor al cargar peso' },
      primeraCita: {
        type: 'object',
        description: 'Primera cita del paquete (ventas nuevas).',
        required: ['idFisioterapeuta', 'fecha', 'hora'],
        properties: { idFisioterapeuta: id, fecha, hora: texto('09:00') },
      },
    },
  },
  Venta: {
    type: 'object',
    properties: {
      idVenta: id,
      codigo: texto('V0001'),
      idVentaOrigen: { ...id, nullable: true },
      idPaciente: id,
      codigoPaciente: texto('P0001'),
      paciente: texto('María Fernanda Pérez Ruiz'),
      paquete: texto('Paquete de 10 sesiones primer abono'),
      origenPrecio: texto('Precio regular'),
      precioLista: numero(450),
      precioAplicado: numero(450),
      montoPagado: numero(225),
      medioPago: { ...texto('Efectivo'), nullable: true, description: 'null en un canje (no hay pago).' },
      tieneComprobante: marca('1 si se subió comprobante.'),
      creadoEn: texto('2026-11-01 16:07:21'),
      numeroAbono: { type: 'integer', nullable: true, description: 'Solo en un abono: 2 = segundo, 3 = tercero.' },
    },
  },
  PagoPendiente: {
    type: 'object',
    properties: {
      idVenta: id,
      codigoVenta: texto('V0001'),
      idPaciente: id,
      codigoPaciente: texto('P0001'),
      paciente: texto('Ana Torres'),
      telefono: texto('987111222'),
      paquetePagado: texto('Paquete de 10 sesiones primer abono'),
      idPaquetePendiente: id,
      paquetePendiente: texto('Paquete de 10 sesiones segundo abono'),
      numeroAbono: { type: 'integer', enum: [2, 3], description: 'Qué abono falta: 2 = segundo, 3 = tercero (solo precio regular).' },
      fechaVenta: texto('2026-11-01 16:07:21'),
      idOrigenPrecio: id,
      idConvenio: { ...id, nullable: true },
      saldo: { ...numero(225), nullable: true, description: 'Lo que falta pagar; null si no hay tarifa fija.' },
    },
  },

  ResumenVenta: {
    type: 'object',
    properties: {
      idVenta: id, codigoVenta: texto('V0001'), idVentaOrigen: { ...id, nullable: true, description: 'En un abono: la venta que lo originó.' }, fechaVenta: texto('2026-11-01 16:07:21'),
      idPaciente: id, codigoPaciente: texto('P0001'), dni: texto('45612378'), paciente: texto('Ana Torres'),
      paquete: texto('Paquete de 10 sesiones primer abono'), origenPrecio: texto('Precio regular'), convenio: { type: 'string', nullable: true },
      esCanje: marca('1 si fue un canje (S/ 0).'),
      precioAplicado: { ...numero(450), nullable: true }, precioLista: { ...numero(450), nullable: true }, descuento: { ...numero(0), nullable: true },
      montoPagado: { ...numero(175), description: 'Lo pagado en este pago.' },
      cobrado: { ...numero(175), description: 'Lo acumulado de la venta hasta este pago.' },
      saldoPendiente: { ...numero(275), nullable: true, description: 'Lo que faltaba cobrar en ese momento; null si no hay tarifa fija.' },
      saldoActual: { ...numero(100), nullable: true, description: 'Lo que falta hoy por cobrar de todo el paquete (igual en cada pago de la misma venta).' },
      esUltimoPago: marca('1 si no hay un abono posterior: ahí queda el saldo vigente.'),
      sesionesIncluidas: { type: 'integer', example: 10 }, sesionesUsadas: { type: 'integer', example: 2 }, sesionesPorUsar: { type: 'integer', example: 8 },
      motivosConsulta: { type: 'string', nullable: true, example: 'Rodilla' },
    },
  },
  ListaPacientes: {
    type: 'object',
    properties: {
      pacientes: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            idPaciente: id, codigoPaciente: texto('P0001'), nombres: texto('Ana'), apellidos: texto('Torres'), paciente: texto('Ana Torres'),
            dni: texto('45612378'), telefono: texto('987654321'), canalCaptacion: texto('Instagram'),
            convenios: { type: 'string', nullable: true, example: 'Bodylife Gym' }, motivosConsulta: { type: 'string', nullable: true, example: 'Rodilla' },
            primerProducto: { type: 'string', nullable: true, example: 'Sesión individual' },
            numeroPagos: { type: 'integer', example: 3 }, totalPagado: numero(350), primerPago: { type: 'string', nullable: true, example: '2026-10-02 10:00:00' },
            ultimoPago: { type: 'string', nullable: true, example: '2026-11-10 09:30:00' }, mesesConPagos: { type: 'integer', example: 2 },
            comproPaquete: marca('1 si alguna vez compró un paquete de más de 1 sesión.'),
            ultimaSesion: { ...fecha, nullable: true },
            sesionesParaGratis: { type: 'integer', example: 8, description: 'Asistencias de los últimos 6 meses a precio regular o convenio (los canjes no cuentan).' },
            sesionGratis: { type: 'string', nullable: true, enum: ['Disponible', 'Canjeada', 'Vencida'], description: 'Estado de su sesión gratis; null si todavía no la gana.' },
            gratisVenceEn: { ...fecha, nullable: true },
            estado: { type: 'string', enum: ['En tratamiento', 'Inactivo', 'Sin pagos'] },
          },
        },
      },
      total: { type: 'integer', example: 37 }, pagina: { type: 'integer', example: 1 },
      porPagina: { type: 'integer', example: 12 }, totalPaginas: { type: 'integer', example: 4 },
    },
  },
  ListaVentas: {
    type: 'object',
    properties: {
      ventas: { type: 'array', items: ref('ResumenVenta') },
      total: { type: 'integer', example: 37 }, pagina: { type: 'integer', example: 1 },
      porPagina: { type: 'integer', example: 12 }, totalPaginas: { type: 'integer', example: 4 },
    },
  },
  ListaHistoria: {
    type: 'object',
    properties: {
      pacientes: { type: 'array', items: { type: 'object', properties: { idPaciente: id, codigo: texto('P0001'), nombres: texto('Ana'), apellidos: texto('Torres'), dni: texto('45612378'), evaluacionCompleta: marca('1 si su evaluación clínica está completa.') } } },
      total: { type: 'integer', example: 37, description: 'Pacientes que coinciden con la búsqueda.' },
      pagina: { type: 'integer', example: 1 },
      porPagina: { type: 'integer', example: 12 },
      totalPaginas: { type: 'integer', example: 4 },
    },
  },
  Evaluacion: {
    type: 'object',
    description: 'La hoja de evaluación que llenan los terapistas. Cada campo es texto libre (hasta 2000 caracteres), y lo que no se envía queda sin llenar.',
    properties: Object.fromEntries(
      [
        'factoresPersonales', 'condicionSalud', 'factoresAmbientales', 'objetivoPaciente', 'analisisTarea', 'facilitacion',
        'desempenoSensoriomotor', 'controlPostural', 'secuenciasMovimientos', 'facilitacionManual', 'facilitacionVerbal',
        'facilitacionAmbiental', 'diagnosticoFuncional', 'hipotesisTratamiento', 'identificacionPotencial', 'tratamiento', 'reevaluacion',
      ].map((campo) => [campo, { type: 'string', nullable: true, maxLength: 2000 }]),
    ),
  },
  EvaluacionGuardada: {
    description: 'La evaluación con quién la creó y la editó, y si está completa (todos los campos llenos menos la re-evaluación).',
    allOf: [
      ref('Evaluacion'),
      {
        type: 'object',
        properties: {
          idPaciente: id,
          completa: marca('1 si están llenos todos los campos menos la re-evaluación.'),
          registradoPor: texto('admin-kinetia'), creadoEn: texto('2026-11-27 10:00:00'),
          actualizadoPor: texto('admin-kinetia'), actualizadoEn: texto('2026-11-27 10:30:00'),
        },
      },
    ],
  },
  HistoriaClinica: {
    type: 'object',
    properties: {
      evaluacion: { ...ref('EvaluacionGuardada'), nullable: true, description: 'La evaluación clínica, o null si todavía no se ha llenado.' },
      paciente: {
        type: 'object',
        description: 'Datos personales tal como se ingresaron al registrar al paciente.',
        properties: {
          idPaciente: id, codigo: texto('P0001'), nombres: texto('Ana'), apellidos: texto('Torres'), dni: texto('45612378'),
          fechaNacimiento: fecha, telefono: texto('987654321'), genero: texto('femenino'), canalCaptacion: texto('Instagram'),
          registradoPor: texto('admin-kinetia'), creadoEn: texto('2026-11-01 16:07:21'),
        },
      },
      pagos: {
        type: 'array',
        description: 'Cada venta y cada abono, del más antiguo al más reciente.',
        items: {
          type: 'object',
          properties: {
            idVenta: id, codigoVenta: texto('V0001'), fechaPago: texto('2026-11-01 16:07:21'), paquete: texto('Paquete de 5 sesiones'),
            sesionesPaquete: { type: 'integer', example: 5 }, numeroAbono: { type: 'integer', nullable: true, example: 2 },
            origenPrecio: texto('Precio regular'), convenio: { type: 'string', nullable: true }, precioLista: numero(230), precioAplicado: numero(230),
            montoPagado: numero(230), medioPago: texto('Efectivo'), tieneComprobante: marca('1 si subió comprobante.'),
            motivosConsulta: { type: 'string', nullable: true, example: 'Rodilla, Hombro' }, motivoOtros: { type: 'string', nullable: true },
            registradoPor: texto('admin-kinetia'),
          },
        },
      },
      sesiones: {
        type: 'array',
        description: 'Todas las citas, también las canceladas y reprogramadas, por fecha.',
        items: {
          type: 'object',
          properties: {
            idCita: id, fecha, hora: texto('09:00:00'), estado: { type: 'string', enum: ['programada', 'asistio', 'no_asistio', 'cancelada'] },
            numeroSesion: { type: 'integer', example: 2 }, sesionesTotal: { type: 'integer', example: 5 }, codigoVenta: { ...texto('V0001'), nullable: true },
            paquete: texto('Paquete de 5 sesiones'), fisioterapeuta: texto('Diana Berrospi'),
            observacionSesion: { type: 'string', nullable: true }, motivoCancelacion: { type: 'string', nullable: true },
            esReprogramacion: { type: 'integer', nullable: true }, reprogramadaAFecha: { ...fecha, nullable: true }, reprogramadaDeFecha: { ...fecha, nullable: true },
            asistenciaMarcadaPor: { type: 'string', nullable: true }, registradoPor: texto('admin-kinetia'),
          },
        },
      },
      sesionGratis: {
        type: 'object', nullable: true, description: 'Su sesión gratis, si la ganó.',
        properties: { ganadaEn: texto('2026-11-01 10:00:00'), venceEn: fecha, canjeadaEl: { ...fecha, nullable: true } },
      },
    },
  },
  ReprogramarCita: {
    ...horarioCita,
    required: [...(horarioCita.required as string[]), 'idMotivoCancelacion'],
    properties: {
      ...propiedadesHorario,
      idMotivoCancelacion: { ...id, description: 'Motivo, del mismo catálogo que al cancelar.' },
    },
  },
  HorarioFijo: {
    type: 'object',
    required: ['idVenta', 'idFisioterapeuta', 'fecha', 'hora'],
    properties: {
      ...propiedadesHorario,
      idVenta: { ...id, description: 'Venta del paquete (la primera, no el segundo abono).' },
      sesiones: { type: 'integer', minimum: 2, description: 'Cuántas sesiones agendar; si falta, todas las que le quedan al paquete.' },
    },
  },
  HorarioFijoCreado: {
    type: 'object',
    properties: {
      idHorarioFijo: id,
      creadas: {
        type: 'array',
        items: { type: 'object', properties: { idCita: id, fecha, numeroSesion: { type: 'integer', example: 2 } } },
      },
    },
  },
  AgendarCita: {
    type: 'object',
    required: ['idFisioterapeuta', 'fecha', 'hora'],
    description: 'Indica de dónde sale la sesión: `idVenta` (paquete) o `idSesionGratis`, pero no ambos.',
    properties: {
      ...propiedadesHorario,
      idVenta: { ...id, description: 'Venta del paquete (la primera, no el segundo abono).' },
      idSesionGratis: id,
      idCitaOrigen: { ...id, description: 'Si reprograma una cita cancelada.' },
    },
  },
  CitaAgenda: {
    type: 'object',
    properties: {
      idCita: id,
      fecha,
      diaSemana: { type: 'integer', minimum: 1, maximum: 6, description: '1 = lunes ... 6 = sábado.' },
      hora: texto('09:00:00'),
      estado: { type: 'string', enum: ['programada', 'asistio', 'no_asistio'] },
      numeroSesion: { type: 'integer', example: 2 },
      observacionSesion: { type: 'string', nullable: true, description: 'Observaciones de la sesión, escritas al marcar que asistió.' },
      sesionesTotal: { type: 'integer', example: 10 },
      codigoVenta: { ...texto('V0001'), nullable: true },
      esSesionGratis: marca('1 si es la sesión gratis.'),
      idPaciente: id,
      paciente: texto('Ana Torres'),
      dni: texto('45612378'),
      telefono: texto('987111222'),
      idFisioterapeuta: id,
      fisioterapeuta: texto('Diana Berrospi'),
      puedeCancelar: marca('1 si todavía falta más de 1 hora para la cita.'),
    },
  },
  Cupo: {
    type: 'object',
    properties: { hora: texto('09:00:00'), capacidad: { type: 'integer', example: 3 }, ocupados: { type: 'integer', example: 1 }, libres: { type: 'integer', example: 2 } },
  },
  SesionPaquete: {
    type: 'object',
    properties: {
      idVenta: id,
      codigoVenta: texto('V0001'),
      paquete: texto('Paquete de 5 sesiones'),
      sesionesTotal: { type: 'integer', example: 5 },
      sesionesRealizadas: { type: 'integer', example: 1 },
      sesionesPerdidas: { type: 'integer', example: 0 },
      sesionesAgendadas: { type: 'integer', example: 1 },
      sesionesRestantes: { type: 'integer', example: 4 },
      sesionesPermitidas: { type: 'integer', description: 'Cuántas se pueden agendar hoy (menos que el total si falta el segundo abono).', example: 5 },
      pagoPendiente: marca('1 si debe el segundo abono.'),
      ultimaCita: { ...texto('2026-11-10 09:00:00'), nullable: true },
    },
  },
  SesionGratis: {
    type: 'object',
    properties: { idSesionGratis: id, idPaciente: id, paciente: texto('Dora Luna'), ganadaEn: texto('2026-11-01 10:00:00'), venceEn: fecha },
  },
  CancelarCita: {
    type: 'object',
    required: ['idMotivoCancelacion'],
    properties: { idMotivoCancelacion: id, observacion: { type: 'string', maxLength: 255, example: 'Tuvo una reunión' } },
  },
  AsistenciaCita: {
    type: 'object',
    required: ['estado'],
    properties: {
      estado: { type: 'string', enum: ['asistio', 'no_asistio'] },
      observacion: { type: 'string', maxLength: 500, description: 'Observaciones de la sesión (opcional).', example: 'Mejoró la movilidad del hombro' },
    },
  },
}
