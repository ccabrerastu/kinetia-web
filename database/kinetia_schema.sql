-- Kinetia - Centro de terapia física y rehabilitación
-- Requiere MySQL 8.0.16+ (CHECK constraints)
-- Convención: cada tabla tiene su llave primaria idNombreTabla (idCita, idPaciente...)
-- y las llaves foráneas usan el mismo nombre de la llave que referencian.

CREATE DATABASE IF NOT EXISTS `kinetia-registro`
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `kinetia-registro`;

-- ---------------------------------------------------------------
-- Roles y usuarios del sistema (quienes operan la web). Los usuarios
-- NO son pacientes ni fisioterapeutas.
-- ---------------------------------------------------------------
CREATE TABLE tbRol (
  idRol   INT UNSIGNED NOT NULL AUTO_INCREMENT,
  nombre  VARCHAR(50)  NOT NULL,                    -- lo que puede hacer cada rol lo define el backend
  activo  TINYINT(1)   NOT NULL DEFAULT 1,
  PRIMARY KEY (idRol),
  UNIQUE KEY uq_tbRol_nombre (nombre)
) ENGINE=InnoDB;

CREATE TABLE tbUsuario (
  idUsuario       INT UNSIGNED NOT NULL AUTO_INCREMENT,
  nombres         VARCHAR(100) NOT NULL,
  apellidos       VARCHAR(100) NOT NULL,
  usuario         VARCHAR(50)  NOT NULL,
  password_hash   VARCHAR(100) NOT NULL,            -- bcryptjs
  idRol           INT UNSIGNED NOT NULL,
  activo          TINYINT(1)   NOT NULL DEFAULT 1,
  idUsuarioRegistro INT UNSIGNED NULL,              -- quién creó este usuario (NULL solo en el admin inicial)
  creado_en       TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (idUsuario),
  UNIQUE KEY uq_tbUsuario_usuario (usuario),
  CONSTRAINT fk_tbUsuario_rol      FOREIGN KEY (idRol)             REFERENCES tbRol (idRol),
  CONSTRAINT fk_tbUsuario_registro FOREIGN KEY (idUsuarioRegistro) REFERENCES tbUsuario (idUsuario)
) ENGINE=InnoDB;

-- ---------------------------------------------------------------
-- Catálogos
-- ---------------------------------------------------------------
CREATE TABLE tbPatologia (
  idPatologia  INT UNSIGNED NOT NULL AUTO_INCREMENT,
  nombre       VARCHAR(100) NOT NULL,
  requiere_detalle TINYINT(1) NOT NULL DEFAULT 0,   -- si 1 ("Otros"), se debe escribir el detalle (motivo_otros)
  activo       TINYINT(1)   NOT NULL DEFAULT 1,
  PRIMARY KEY (idPatologia),
  UNIQUE KEY uq_tbPatologia_nombre (nombre)
) ENGINE=InnoDB;

-- Canal por el que el paciente conoció el servicio
CREATE TABLE tbCanalCaptacion (
  idCanalCaptacion  INT UNSIGNED NOT NULL AUTO_INCREMENT,
  nombre            VARCHAR(100) NOT NULL,
  activo            TINYINT(1)   NOT NULL DEFAULT 1,
  PRIMARY KEY (idCanalCaptacion),
  UNIQUE KEY uq_tbCanalCaptacion_nombre (nombre)
) ENGINE=InnoDB;

-- Motivos por los que se cancela una cita
CREATE TABLE tbMotivoCancelacion (
  idMotivoCancelacion  INT UNSIGNED NOT NULL AUTO_INCREMENT,
  nombre               VARCHAR(100) NOT NULL,
  es_reprogramacion    TINYINT(1)   NOT NULL DEFAULT 0,  -- si 1, es el motivo interno de las reprogramaciones antiguas (no sale en la lista). Hoy al reprogramar se elige un motivo normal
  activo               TINYINT(1)   NOT NULL DEFAULT 1,
  PRIMARY KEY (idMotivoCancelacion),
  UNIQUE KEY uq_tbMotivoCancelacion_nombre (nombre)
) ENGINE=InnoDB;

-- Cómo se obtuvo el precio (precio regular, convenio, promoción)
CREATE TABLE tbOrigenPrecio (
  idOrigenPrecio     INT UNSIGNED NOT NULL AUTO_INCREMENT,
  nombre             VARCHAR(100) NOT NULL,
  requiere_convenio  TINYINT(1)   NOT NULL DEFAULT 0,  -- si 1, la venta debe indicar convenio (lo valida el backend)
  es_precio_lista    TINYINT(1)   NOT NULL DEFAULT 0,  -- si 1, es la tarifa de lista (de ahí sale precio_lista de la venta)
  acumula_sesion_gratis TINYINT(1) NOT NULL DEFAULT 0, -- si 1, las sesiones de esta venta cuentan para ganar la sesión gratis
  es_canje           TINYINT(1)   NOT NULL DEFAULT 0,  -- si 1, la sesión no se cobra (S/ 0) y no lleva medio de pago
  activo             TINYINT(1)   NOT NULL DEFAULT 1,
  PRIMARY KEY (idOrigenPrecio),
  UNIQUE KEY uq_tbOrigenPrecio_nombre (nombre)
) ENGINE=InnoDB;

CREATE TABLE tbMedioPago (
  idMedioPago           INT UNSIGNED NOT NULL AUTO_INCREMENT,
  nombre                VARCHAR(100) NOT NULL,
  requiere_comprobante  TINYINT(1)   NOT NULL DEFAULT 0,  -- si 1, se debe subir comprobante (lo valida el backend)
  activo                TINYINT(1)   NOT NULL DEFAULT 1,
  PRIMARY KEY (idMedioPago),
  UNIQUE KEY uq_tbMedioPago_nombre (nombre)
) ENGINE=InnoDB;

CREATE TABLE tbConvenio (
  idConvenio  INT UNSIGNED NOT NULL AUTO_INCREMENT,
  nombre      VARCHAR(150) NOT NULL,
  activo      TINYINT(1)   NOT NULL DEFAULT 1,
  PRIMARY KEY (idConvenio),
  UNIQUE KEY uq_tbConvenio_nombre (nombre)
) ENGINE=InnoDB;

CREATE TABLE tbPaquete (
  idPaquete           INT UNSIGNED NOT NULL AUTO_INCREMENT,
  nombre              VARCHAR(100) NOT NULL,
  num_sesiones        TINYINT UNSIGNED NOT NULL,    -- citas que otorga; el 2.º abono otorga 0 (las del 1.er abono)
  duracion_min        SMALLINT UNSIGNED NOT NULL DEFAULT 60,
  idPaqueteSiguiente  INT UNSIGNED NULL,            -- abono que debe seguir (primer -> segundo -> tercer abono)
  sesiones_sin_saldo  TINYINT UNSIGNED NULL,        -- citas permitidas mientras el siguiente abono no esté pagado
  solo_precio_lista   TINYINT(1)   NOT NULL DEFAULT 0, -- si 1, solo se vende a precio regular (los paquetes en abonos también, lo exige el backend)
  activo              TINYINT(1)   NOT NULL DEFAULT 1,
  PRIMARY KEY (idPaquete),
  UNIQUE KEY uq_tbPaquete_nombre (nombre),
  CONSTRAINT fk_tbPaquete_siguiente FOREIGN KEY (idPaqueteSiguiente) REFERENCES tbPaquete (idPaquete)
) ENGINE=InnoDB;

-- Tarifario: precio de cada paquete según el origen del precio
-- (precio de lista, convenio, familiar de socio). Para paquetes de 2 abonos el precio
-- es el total y va en el "primer abono". "Promoción especial" no tiene tarifa fija.
-- Al cambiar un precio, actualiza esta tabla: las ventas viejas conservan el suyo.
CREATE TABLE tbPaquetePrecio (
  idPaquete       INT UNSIGNED NOT NULL,
  idOrigenPrecio  INT UNSIGNED NOT NULL,
  precio          DECIMAL(10,2) NOT NULL,
  PRIMARY KEY (idPaquete, idOrigenPrecio),
  CONSTRAINT fk_tbPaqPrecio_paquete FOREIGN KEY (idPaquete)      REFERENCES tbPaquete (idPaquete),
  CONSTRAINT fk_tbPaqPrecio_origen  FOREIGN KEY (idOrigenPrecio) REFERENCES tbOrigenPrecio (idOrigenPrecio),
  CONSTRAINT ck_tbPaqPrecio_precio  CHECK (precio >= 0)
) ENGINE=InnoDB;

-- Fisioterapeutas que atienden (Diana, Daniel). No inician sesión en el sistema.
CREATE TABLE tbFisioterapeuta (
  idFisioterapeuta  INT UNSIGNED NOT NULL AUTO_INCREMENT,
  nombres           VARCHAR(100) NOT NULL,
  apellidos         VARCHAR(100) NULL,
  activo            TINYINT(1)   NOT NULL DEFAULT 1,
  PRIMARY KEY (idFisioterapeuta)
) ENGINE=InnoDB;

-- Horas de atención y cupo por hora. dia_semana: 1 = lunes ... 6 = sábado.
-- hora_inicio es el inicio del bloque de 1 hora (08:00 = bloque 8-9).
CREATE TABLE tbHorarioAtencion (
  idHorarioAtencion  INT UNSIGNED NOT NULL AUTO_INCREMENT,
  dia_semana         TINYINT UNSIGNED NOT NULL,
  hora_inicio        TIME NOT NULL,
  capacidad          TINYINT UNSIGNED NOT NULL DEFAULT 3,  -- máx. pacientes por hora
  activo             TINYINT(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (idHorarioAtencion),
  UNIQUE KEY uq_tbHorario (dia_semana, hora_inicio),
  CONSTRAINT ck_tbHorario_dia CHECK (dia_semana BETWEEN 1 AND 6)
) ENGINE=InnoDB;

-- ---------------------------------------------------------------
-- Formulario 1: registro de paciente nuevo
-- ---------------------------------------------------------------
CREATE TABLE tbPaciente (
  idPaciente          INT UNSIGNED NOT NULL AUTO_INCREMENT,
  codigo              VARCHAR(10)  NOT NULL,        -- P0333, P0334...
  nombres             VARCHAR(100) NOT NULL,
  apellidos           VARCHAR(100) NOT NULL,
  dni                 VARCHAR(15)  NOT NULL,
  fecha_nacimiento    DATE         NOT NULL,
  telefono            VARCHAR(20)  NOT NULL,
  genero              ENUM('femenino','masculino','otro') NOT NULL,
  idCanalCaptacion   INT UNSIGNED NOT NULL,        -- cómo se enteró del servicio
  idUsuarioRegistro   INT UNSIGNED NOT NULL,
  creado_en           TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (idPaciente),
  UNIQUE KEY uq_tbPaciente_codigo (codigo),
  UNIQUE KEY uq_tbPaciente_dni (dni),
  KEY idx_tbPaciente_apellidos (apellidos, nombres),
  CONSTRAINT fk_tbPaciente_canal   FOREIGN KEY (idCanalCaptacion)  REFERENCES tbCanalCaptacion (idCanalCaptacion),
  CONSTRAINT fk_tbPaciente_usuario FOREIGN KEY (idUsuarioRegistro) REFERENCES tbUsuario (idUsuario)
) ENGINE=InnoDB;

-- ---------------------------------------------------------------
-- Formulario 2: Pagos. Cada venta/transacción tiene su código (V0001...).
-- Un paquete de 10 sesiones genera 2 ventas: el primer abono (otorga las
-- 10 sesiones) y el segundo abono (idVentaOrigen apunta al primero).
-- ---------------------------------------------------------------
CREATE TABLE tbVenta (
  idVenta            INT UNSIGNED NOT NULL AUTO_INCREMENT,
  codigo             VARCHAR(10)  NOT NULL,         -- V0001...
  idPaciente         INT UNSIGNED NOT NULL,
  idPaquete          INT UNSIGNED NOT NULL,
  idVentaOrigen      INT UNSIGNED NULL,             -- si es el 2.º abono: la venta del 1.er abono
  motivo_otros       VARCHAR(255) NULL,             -- texto libre si marcó "Otros" en patologías
  idOrigenPrecio     INT UNSIGNED NOT NULL,
  idConvenio        INT UNSIGNED NULL,             -- solo si el origen de precio requiere convenio
  precio_lista       DECIMAL(10,2) NULL,            -- tarifa "precio de lista" del paquete al momento de la venta
  precio_aplicado    DECIMAL(10,2) NULL,            -- tarifa del origen elegido (convenio, socio...) al momento de la venta
  monto_pagado       DECIMAL(10,2) NOT NULL,
  idMedioPago       INT UNSIGNED NULL,             -- NULL solo en un canje (no hay pago)
  -- Comprobante de pago (obligatorio si el medio lo requiere). Se guarda el nombre original
  -- para mostrarlo y un nombre de alojamiento único con el que el archivo vive en el servidor.
  comprobante_nombre_original    VARCHAR(255) NULL,
  comprobante_nombre_alojamiento VARCHAR(100) NULL,
  idUsuarioRegistro  INT UNSIGNED NOT NULL,
  creado_en          TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (idVenta),
  UNIQUE KEY uq_tbVenta_codigo (codigo),
  KEY idx_tbVenta_paciente (idPaciente, creado_en),
  CONSTRAINT fk_tbVenta_paciente FOREIGN KEY (idPaciente)        REFERENCES tbPaciente (idPaciente),
  CONSTRAINT fk_tbVenta_paquete  FOREIGN KEY (idPaquete)         REFERENCES tbPaquete (idPaquete),
  CONSTRAINT fk_tbVenta_origen   FOREIGN KEY (idVentaOrigen)     REFERENCES tbVenta (idVenta),
  CONSTRAINT fk_tbVenta_precio   FOREIGN KEY (idOrigenPrecio)    REFERENCES tbOrigenPrecio (idOrigenPrecio),
  CONSTRAINT fk_tbVenta_convenio FOREIGN KEY (idConvenio)        REFERENCES tbConvenio (idConvenio),
  CONSTRAINT fk_tbVenta_medio    FOREIGN KEY (idMedioPago)       REFERENCES tbMedioPago (idMedioPago),
  CONSTRAINT fk_tbVenta_usuario  FOREIGN KEY (idUsuarioRegistro) REFERENCES tbUsuario (idUsuario),
  CONSTRAINT ck_tbVenta_monto    CHECK (monto_pagado >= 0),
  CONSTRAINT ck_tbVenta_medio    CHECK (idMedioPago IS NOT NULL OR monto_pagado = 0),
  CONSTRAINT ck_tbVenta_comprobante CHECK ((comprobante_nombre_original IS NULL) = (comprobante_nombre_alojamiento IS NULL))
) ENGINE=InnoDB;

-- Patologías tratadas en esta venta (una o varias). No se piden en el 2.º abono
-- (usa las de la venta original). En una venta nueva el formulario muestra marcadas
-- las de la última venta del paciente, para que solo las cambie si el motivo es otro.
CREATE TABLE tbVentaPatologia (
  idVenta      INT UNSIGNED NOT NULL,
  idPatologia  INT UNSIGNED NOT NULL,
  PRIMARY KEY (idVenta, idPatologia),
  CONSTRAINT fk_tbVentaPat_venta     FOREIGN KEY (idVenta)     REFERENCES tbVenta (idVenta) ON DELETE CASCADE,
  CONSTRAINT fk_tbVentaPat_patologia FOREIGN KEY (idPatologia) REFERENCES tbPatologia (idPatologia)
) ENGINE=InnoDB;

-- ---------------------------------------------------------------
-- Horario fijo de un paquete
--    Un paquete pagado por completo puede tener UN horario fijo: un día de la semana a una hora, con un
--    fisioterapeuta, desde una fecha. Al crearlo, el sistema agenda de una vez las sesiones del paquete,
--    una por semana (cada una es una cita normal: se puede cancelar, reprogramar o marcar asistencia).
--    No confundir con tbHorarioAtencion, que son las horas en que atiende el centro.
-- ---------------------------------------------------------------
CREATE TABLE tbHorarioFijo (
  idHorarioFijo         INT UNSIGNED NOT NULL AUTO_INCREMENT,
  idVenta               INT UNSIGNED NOT NULL,       -- el paquete (la venta que lo abre) del que salen las sesiones
  idPaciente            INT UNSIGNED NOT NULL,
  idFisioterapeuta      INT UNSIGNED NOT NULL,
  dia_semana            TINYINT UNSIGNED NOT NULL,   -- 1 = lunes ... 6 = sábado
  hora                  TIME NOT NULL,               -- inicio del bloque horario (19:00 = bloque 19-20)
  fecha_inicio          DATE NOT NULL,               -- fecha de la primera sesión
  sesiones_programadas  TINYINT UNSIGNED NOT NULL,   -- cuántas citas se crearon con este horario
  idUsuarioRegistro     INT UNSIGNED NOT NULL,       -- quién lo registró
  creado_en             TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (idHorarioFijo),
  UNIQUE KEY uq_tbHorarioFijo_venta (idVenta),       -- un solo horario fijo por paquete
  KEY idx_tbHorarioFijo_paciente (idPaciente),
  CONSTRAINT fk_tbHorarioFijo_venta    FOREIGN KEY (idVenta)           REFERENCES tbVenta (idVenta),
  CONSTRAINT fk_tbHorarioFijo_paciente FOREIGN KEY (idPaciente)        REFERENCES tbPaciente (idPaciente),
  CONSTRAINT fk_tbHorarioFijo_fisio    FOREIGN KEY (idFisioterapeuta)  REFERENCES tbFisioterapeuta (idFisioterapeuta),
  CONSTRAINT fk_tbHorarioFijo_usuario  FOREIGN KEY (idUsuarioRegistro) REFERENCES tbUsuario (idUsuario),
  CONSTRAINT ck_tbHorarioFijo_dia      CHECK (dia_semana BETWEEN 1 AND 6),
  CONSTRAINT ck_tbHorarioFijo_sesiones CHECK (sesiones_programadas >= 1)
) ENGINE=InnoDB;

-- ---------------------------------------------------------------
-- Citas / sesiones. Cada cita sale de un paquete (idVenta: la venta "raíz", la que otorga
-- las sesiones, no el 2.º abono) o de una sesión gratis ganada (idSesionGratis); nunca de ambos.
-- La 1.ª cita se crea junto con la venta, desde el formulario de pagos.
-- ---------------------------------------------------------------
CREATE TABLE tbCita (
  idCita               INT UNSIGNED NOT NULL AUTO_INCREMENT,
  idPaciente           INT UNSIGNED NOT NULL,       -- debe coincidir con el paciente de la venta o de la sesión gratis (lo valida el backend)
  idVenta              INT UNSIGNED NULL,           -- paquete del que sale la sesión; NULL si es sesión gratis
  idSesionGratis       INT UNSIGNED NULL,           -- sesión gratis que se canjea; NULL si es de un paquete
  idFisioterapeuta     INT UNSIGNED NOT NULL,
  numero_sesion        TINYINT UNSIGNED NOT NULL,   -- control actual: 1, 2, 3...
  fecha                DATE NOT NULL,
  hora                 TIME NOT NULL,               -- inicio del bloque horario
  -- 'cancelada' (a tiempo, hasta 1 h antes) NO descuenta sesión y se puede reprogramar.
  -- Reprogramar = cancelar con el motivo elegido y crear otra cita con idCitaOrigen
  -- apuntando a la cancelada; así queda el rastro completo para el historial del paciente.
  -- 'no_asistio' (no vino o no canceló a tiempo) SÍ descuenta sesión.
  estado               ENUM('programada','asistio','no_asistio','cancelada') NOT NULL DEFAULT 'programada',
  idCitaOrigen         INT UNSIGNED NULL,           -- si es una reprogramación: la cita cancelada de la que viene
  idHorarioFijo        INT UNSIGNED NULL,           -- si salió de un horario fijo: cuál (NULL si se agendó suelta)
  idMotivoCancelacion  INT UNSIGNED NULL,           -- solo si estado = 'cancelada'
  cancelacion_obs      VARCHAR(255) NULL,
  cancelado_en         DATETIME NULL,
  idUsuarioCancelacion INT UNSIGNED NULL,           -- quién la canceló o reprogramó
  idUsuarioAsistencia  INT UNSIGNED NULL,           -- quién marcó "asistió" / "no asistió"...
  asistencia_en        DATETIME NULL,               -- ...y cuándo
  observacion_sesion   VARCHAR(500) NULL,           -- observaciones de la sesión, al marcar la asistencia
  idUsuarioRegistro    INT UNSIGNED NOT NULL,
  creado_en            TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (idCita),
  KEY idx_tbCita_cupo (fecha, hora),                -- para contar cupos por hora
  KEY idx_tbCita_venta (idVenta, numero_sesion),
  KEY idx_tbCita_paciente (idPaciente, fecha, hora),
  CONSTRAINT fk_tbCita_paciente FOREIGN KEY (idPaciente)         REFERENCES tbPaciente (idPaciente),
  CONSTRAINT fk_tbCita_venta   FOREIGN KEY (idVenta)             REFERENCES tbVenta (idVenta),
  CONSTRAINT fk_tbCita_fisio   FOREIGN KEY (idFisioterapeuta)    REFERENCES tbFisioterapeuta (idFisioterapeuta),
  CONSTRAINT fk_tbCita_usuario FOREIGN KEY (idUsuarioRegistro)   REFERENCES tbUsuario (idUsuario),
  CONSTRAINT fk_tbCita_origen  FOREIGN KEY (idCitaOrigen)        REFERENCES tbCita (idCita),
  CONSTRAINT fk_tbCita_horariofijo FOREIGN KEY (idHorarioFijo)   REFERENCES tbHorarioFijo (idHorarioFijo),
  CONSTRAINT fk_tbCita_motivo  FOREIGN KEY (idMotivoCancelacion) REFERENCES tbMotivoCancelacion (idMotivoCancelacion),
  CONSTRAINT fk_tbCita_usuario_cancelo FOREIGN KEY (idUsuarioCancelacion) REFERENCES tbUsuario (idUsuario),
  CONSTRAINT fk_tbCita_usuario_asistencia FOREIGN KEY (idUsuarioAsistencia) REFERENCES tbUsuario (idUsuario),
  CONSTRAINT ck_tbCita_cancelacion CHECK (estado <> 'cancelada' OR idMotivoCancelacion IS NOT NULL),
  CONSTRAINT ck_tbCita_fuente CHECK ((idVenta IS NULL) <> (idSesionGratis IS NULL))
) ENGINE=InnoDB;

-- ---------------------------------------------------------------
-- Sesión gratis: premio único por paciente. Lo gana la primera vez que ASISTE a 10 sesiones
-- dentro de 6 meses (las cuenta el backend al marcar la asistencia); si vuelve a acumular
-- 10, ya no se le da otro. Se canjea agendando una cita con idSesionGratis, a más tardar
-- 7 días después de la 10.ª sesión (vence_en). Si la cita de canje se cancela a tiempo,
-- el premio vuelve a estar disponible mientras no haya vencido.
-- ---------------------------------------------------------------
CREATE TABLE tbSesionGratis (
  idSesionGratis  INT UNSIGNED NOT NULL AUTO_INCREMENT,
  idPaciente      INT UNSIGNED NOT NULL,
  idCitaGanadora  INT UNSIGNED NOT NULL,            -- la 10.ª sesión asistida que la otorgó
  vence_en        DATE         NOT NULL,            -- fecha límite de la cita de canje
  ganada_en       TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (idSesionGratis),
  UNIQUE KEY uq_tbSesionGratis_paciente (idPaciente),   -- un solo premio por paciente
  UNIQUE KEY uq_tbSesionGratis_ganadora (idCitaGanadora),
  CONSTRAINT fk_tbSesGratis_paciente  FOREIGN KEY (idPaciente)     REFERENCES tbPaciente (idPaciente),
  CONSTRAINT fk_tbSesGratis_ganadora  FOREIGN KEY (idCitaGanadora) REFERENCES tbCita (idCita)
) ENGINE=InnoDB;

-- Evaluación clínica del paciente (la hoja que llenan los terapistas a mano): una por paciente, editable.
-- Cada campo es texto libre. Un campo vacío se guarda como NULL (el backend convierte el texto en blanco en NULL).
-- completa = 1 cuando están llenos todos los campos menos la re-evaluación (esa se escribe más adelante).
-- Con completa = 0 (o sin evaluación) la historia clínica muestra "No se ha completado la evaluación".
CREATE TABLE tbEvaluacionClinica (
  idPaciente              INT UNSIGNED NOT NULL,
  factores_personales       TEXT NULL, -- Factores personales
  condicion_salud           TEXT NULL, -- Condición de salud
  factores_ambientales      TEXT NULL, -- Factores ambientales
  objetivo_paciente         TEXT NULL, -- Objetivo del paciente
  analisis_tarea            TEXT NULL, -- Análisis de la tarea
  facilitacion              TEXT NULL, -- Facilitación
  desempeno_sensoriomotor   TEXT NULL, -- Puntos críticos del análisis: desempeño sensoriomotor (+ve / -ve)
  control_postural          TEXT NULL, -- Puntos críticos del análisis: control postural
  secuencias_movimientos    TEXT NULL, -- Puntos críticos del análisis: secuencias de movimientos selectivos
  facilitacion_manual       TEXT NULL, -- Puntos críticos de la facilitación: manual (+ve / -ve)
  facilitacion_verbal       TEXT NULL, -- Puntos críticos de la facilitación: verbal
  facilitacion_ambiental    TEXT NULL, -- Puntos críticos de la facilitación: ambiental
  diagnostico_funcional     TEXT NULL, -- Diagnóstico funcional
  hipotesis_tratamiento     TEXT NULL, -- Hipótesis de tratamiento / de trabajo
  identificacion_potencial  TEXT NULL, -- Identificación del potencial
  tratamiento               TEXT NULL, -- Tratamiento
  reevaluacion              TEXT NULL, -- Re-evaluación (se llena más adelante: no cuenta para marcarla completa)
  completa                TINYINT(1) GENERATED ALWAYS AS (
    factores_personales IS NOT NULL AND
    condicion_salud IS NOT NULL AND
    factores_ambientales IS NOT NULL AND
    objetivo_paciente IS NOT NULL AND
    analisis_tarea IS NOT NULL AND
    facilitacion IS NOT NULL AND
    desempeno_sensoriomotor IS NOT NULL AND
    control_postural IS NOT NULL AND
    secuencias_movimientos IS NOT NULL AND
    facilitacion_manual IS NOT NULL AND
    facilitacion_verbal IS NOT NULL AND
    facilitacion_ambiental IS NOT NULL AND
    diagnostico_funcional IS NOT NULL AND
    hipotesis_tratamiento IS NOT NULL AND
    identificacion_potencial IS NOT NULL AND
    tratamiento IS NOT NULL
  ) STORED,
  idUsuarioRegistro       INT UNSIGNED NOT NULL,       -- quién la creó
  creado_en               TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  idUsuarioActualizacion  INT UNSIGNED NOT NULL,       -- quién la editó por última vez
  actualizado_en          TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (idPaciente),
  CONSTRAINT fk_tbEvaluacion_paciente   FOREIGN KEY (idPaciente)             REFERENCES tbPaciente (idPaciente),
  CONSTRAINT fk_tbEvaluacion_registro   FOREIGN KEY (idUsuarioRegistro)      REFERENCES tbUsuario (idUsuario),
  CONSTRAINT fk_tbEvaluacion_actualiza  FOREIGN KEY (idUsuarioActualizacion) REFERENCES tbUsuario (idUsuario)
) ENGINE=InnoDB;

ALTER TABLE tbCita
  ADD CONSTRAINT fk_tbCita_sesiongratis FOREIGN KEY (idSesionGratis) REFERENCES tbSesionGratis (idSesionGratis);

-- ---------------------------------------------------------------
-- Vistas
-- ---------------------------------------------------------------

-- Sesiones por paquete: total, realizadas, agendadas y restantes.
-- Alimenta el buscador (nombre, apellido o DNI) del formulario de citas.
CREATE VIEW vwSesionesVenta AS
SELECT v.idVenta, v.codigo AS codigo_venta,
       p.idPaciente, p.codigo AS codigo_paciente, p.dni,
       CONCAT(p.nombres, ' ', p.apellidos) AS paciente,
       pq.nombre AS paquete, pq.num_sesiones AS sesiones_total,
       COALESCE(SUM(c.estado = 'asistio'), 0)    AS sesiones_realizadas,
       COALESCE(SUM(c.estado = 'no_asistio'), 0) AS sesiones_perdidas,
       COALESCE(SUM(c.estado = 'programada'), 0) AS sesiones_agendadas,
       -- las canceladas a tiempo no descuentan, las no asistidas sí
       pq.num_sesiones - COALESCE(SUM(c.estado IN ('asistio','programada','no_asistio')), 0) AS sesiones_restantes,
       (pq.idPaqueteSiguiente IS NOT NULL
        AND NOT EXISTS (SELECT 1 FROM tbVenta h WHERE h.idVentaOrigen = v.idVenta)) AS pago_pendiente,
       -- tope de citas agendables hoy: si hay saldo sin pagar, solo sesiones_sin_saldo
       CASE WHEN pq.idPaqueteSiguiente IS NOT NULL
             AND NOT EXISTS (SELECT 1 FROM tbVenta h WHERE h.idVentaOrigen = v.idVenta)
            THEN LEAST(pq.sesiones_sin_saldo, pq.num_sesiones)
            ELSE pq.num_sesiones END AS sesiones_permitidas
FROM tbVenta v
JOIN tbPaciente p ON p.idPaciente = v.idPaciente
JOIN tbPaquete pq ON pq.idPaquete = v.idPaquete
LEFT JOIN tbCita c ON c.idVenta = v.idVenta
WHERE v.idVentaOrigen IS NULL AND pq.num_sesiones > 0
GROUP BY v.idVenta, v.codigo, p.idPaciente, p.codigo, p.dni, p.nombres, p.apellidos, pq.nombre,
         pq.num_sesiones, pq.idPaqueteSiguiente, pq.sesiones_sin_saldo;

-- Sesiones gratis ganadas, sin canjear (o cuya cita de canje se canceló) y que no han vencido.
CREATE VIEW vwSesionGratisDisponible AS
SELECT sg.idSesionGratis, p.idPaciente, p.codigo AS codigo_paciente, p.dni,
       CONCAT(p.nombres, ' ', p.apellidos) AS paciente, sg.ganada_en, sg.vence_en
FROM tbSesionGratis sg
JOIN tbPaciente p ON p.idPaciente = sg.idPaciente
WHERE sg.vence_en >= CURDATE() AND NOT EXISTS (SELECT 1 FROM tbCita c WHERE c.idSesionGratis = sg.idSesionGratis AND c.estado <> 'cancelada');

-- Agenda del día (dashboard): una fila por paciente citado hoy.
-- El frontend agrupa por hora; cada cuadro lleva su botón Cancelar si puede_cancelar = 1
-- (solo hasta 1 hora antes de la cita).
CREATE VIEW vwCitaDia AS
SELECT c.idCita, c.fecha, c.hora, c.estado, c.numero_sesion,
       COALESCE(pq.num_sesiones, 1) AS sesiones_total, v.codigo AS codigo_venta,
       (c.idSesionGratis IS NOT NULL) AS es_sesion_gratis,
       p.idPaciente, CONCAT(p.nombres, ' ', p.apellidos) AS paciente,
       CONCAT(f.nombres, ' ', COALESCE(f.apellidos, '')) AS fisioterapeuta,
       (c.estado = 'programada' AND TIMESTAMP(c.fecha, c.hora) - INTERVAL 1 HOUR > NOW()) AS puede_cancelar
FROM tbCita c
JOIN tbPaciente p ON p.idPaciente = c.idPaciente
JOIN tbFisioterapeuta f ON f.idFisioterapeuta = c.idFisioterapeuta
LEFT JOIN tbVenta v ON v.idVenta = c.idVenta
LEFT JOIN tbPaquete pq ON pq.idPaquete = v.idPaquete
WHERE c.fecha = CURDATE() AND c.estado <> 'cancelada';

-- Calendario de horarios: todas las citas no canceladas, sin filtro de fecha.
-- El frontend pide el rango (p. ej. la semana que se está viendo):
--   SELECT * FROM vwCitaAgenda WHERE fecha BETWEEN ? AND ? ORDER BY fecha, hora;
-- dia_semana usa la misma numeración que tbHorarioAtencion (1 = lunes ... 6 = sábado).
CREATE VIEW vwCitaAgenda AS
SELECT c.idCita, c.fecha, WEEKDAY(c.fecha) + 1 AS dia_semana, c.hora, c.estado, c.numero_sesion, c.observacion_sesion,
       COALESCE(pq.num_sesiones, 1) AS sesiones_total, v.codigo AS codigo_venta,
       (c.idSesionGratis IS NOT NULL) AS es_sesion_gratis,
       p.idPaciente, CONCAT(p.nombres, ' ', p.apellidos) AS paciente, p.dni, p.telefono,
       f.idFisioterapeuta, CONCAT(f.nombres, ' ', COALESCE(f.apellidos, '')) AS fisioterapeuta,
       (c.estado = 'programada' AND TIMESTAMP(c.fecha, c.hora) - INTERVAL 1 HOUR > NOW()) AS puede_cancelar
FROM tbCita c
JOIN tbPaciente p ON p.idPaciente = c.idPaciente
JOIN tbFisioterapeuta f ON f.idFisioterapeuta = c.idFisioterapeuta
LEFT JOIN tbVenta v ON v.idVenta = c.idVenta
LEFT JOIN tbPaquete pq ON pq.idPaquete = v.idPaquete
WHERE c.estado <> 'cancelada';

-- Historial de citas por paciente (para exportarlo): TODAS las citas, incluidas las canceladas y
-- las reprogramadas. Una reprogramación aparece como dos filas: la cancelada (con reprogramada_a_*)
-- y la nueva (con reprogramada_de_*). Se filtra por idPaciente y se ordena por fecha, hora.
-- registrado_por, cancelado_por y asistencia_marcada_por son el username (único) de quien lo hizo.
CREATE VIEW vwHistorialCita AS
SELECT c.idCita, p.idPaciente, p.codigo AS codigo_paciente, CONCAT(p.nombres, ' ', p.apellidos) AS paciente,
       c.fecha, c.hora, c.estado, c.numero_sesion, COALESCE(pq.num_sesiones, 1) AS sesiones_total, c.observacion_sesion,
       (c.idHorarioFijo IS NOT NULL) AS es_horario_fijo,
       v.codigo AS codigo_venta,
       COALESCE(pq.nombre, 'Sesión gratis') AS paquete,
       CONCAT(f.nombres, ' ', COALESCE(f.apellidos, '')) AS fisioterapeuta,
       CASE WHEN m.es_reprogramacion = 1 THEN NULL ELSE m.nombre END AS motivo_cancelacion,
       COALESCE(m.es_reprogramacion = 1 OR n.idCita IS NOT NULL, 0) AS es_reprogramacion, c.cancelacion_obs, c.cancelado_en,
       uc.usuario AS cancelado_por,
       ua.usuario AS asistencia_marcada_por, c.asistencia_en,
       c.idCitaOrigen, o.fecha AS reprogramada_de_fecha, o.hora AS reprogramada_de_hora,
       n.idCita AS idCitaNueva, n.fecha AS reprogramada_a_fecha, n.hora AS reprogramada_a_hora,
       ur.usuario AS registrado_por, c.creado_en
FROM tbCita c
JOIN tbPaciente p ON p.idPaciente = c.idPaciente
JOIN tbFisioterapeuta f ON f.idFisioterapeuta = c.idFisioterapeuta
JOIN tbUsuario ur ON ur.idUsuario = c.idUsuarioRegistro
LEFT JOIN tbVenta v ON v.idVenta = c.idVenta
LEFT JOIN tbPaquete pq ON pq.idPaquete = v.idPaquete
LEFT JOIN tbMotivoCancelacion m ON m.idMotivoCancelacion = c.idMotivoCancelacion
LEFT JOIN tbUsuario uc ON uc.idUsuario = c.idUsuarioCancelacion
LEFT JOIN tbUsuario ua ON ua.idUsuario = c.idUsuarioAsistencia
LEFT JOIN tbCita o ON o.idCita = c.idCitaOrigen
LEFT JOIN tbCita n ON n.idCitaOrigen = c.idCita;

-- Historial de pagos por paciente (para exportarlo): una fila por pago, es decir, cada venta y cada abono
-- (numero_abono = 2 o 3 en los abonos; NULL en la venta que abre el paquete). Los motivos de consulta se registran
-- en la venta que abre el paquete, así que un abono los toma de ella. En un canje no hay medio de pago.
-- Se filtra por idPaciente y se ordena por fecha_pago.
CREATE VIEW vwHistorialPago AS
SELECT v.idVenta, v.codigo AS codigo_venta, v.idVentaOrigen, v.idPaciente, v.creado_en AS fecha_pago,
       pq.nombre AS paquete, pq.num_sesiones AS sesiones_paquete,
       CASE WHEN v.idVentaOrigen IS NULL THEN NULL
            ELSE 1 + (SELECT COUNT(*) FROM tbVenta x WHERE x.idVentaOrigen = v.idVentaOrigen AND x.idVenta <= v.idVenta)
       END AS numero_abono,
       o.nombre AS origen_precio, cv.nombre AS convenio,
       v.precio_lista, v.precio_aplicado, v.monto_pagado,
       COALESCE(m.nombre, 'Canje (sin pago)') AS medio_pago,
       (v.comprobante_nombre_original IS NOT NULL) AS tiene_comprobante,
       (SELECT GROUP_CONCAT(pa.nombre ORDER BY pa.nombre SEPARATOR ', ')
        FROM tbVentaPatologia vp JOIN tbPatologia pa ON pa.idPatologia = vp.idPatologia
        WHERE vp.idVenta = COALESCE(v.idVentaOrigen, v.idVenta)) AS motivos_consulta,
       COALESCE(raiz.motivo_otros, v.motivo_otros) AS motivo_otros,
       u.usuario AS registrado_por
FROM tbVenta v
JOIN tbPaquete pq ON pq.idPaquete = v.idPaquete
JOIN tbOrigenPrecio o ON o.idOrigenPrecio = v.idOrigenPrecio
JOIN tbUsuario u ON u.idUsuario = v.idUsuarioRegistro
LEFT JOIN tbConvenio cv ON cv.idConvenio = v.idConvenio
LEFT JOIN tbMedioPago m ON m.idMedioPago = v.idMedioPago
LEFT JOIN tbVenta raiz ON raiz.idVenta = v.idVentaOrigen;

-- Ventas (pantalla "Ventas"): una fila por CADA pago, es decir, cada venta y cada abono (V0001, V0002...).
-- Un abono muestra el paquete de la venta que lo originó para saber el precio acordado, el saldo y las sesiones.
-- monto_pagado = lo pagado en ESE pago.
-- cobrado = lo acumulado de esa venta hasta ese pago, y saldo_pendiente = lo que faltaba cobrar en ese momento (NULL si no tiene tarifa fija).
-- es_ultimo_pago = 1 si no hay un abono posterior, o sea que ahí queda el saldo vigente.
-- descuento = lo que se rebajó del precio de lista (NULL si no hubo).
-- sesiones_usadas = las asistidas y las no asistidas de la venta, porque esas también se descuentan.
CREATE VIEW vwVentaResumen AS
SELECT v.idVenta, v.codigo AS codigo_venta, v.idVentaOrigen, v.creado_en AS fecha_venta,
       p.idPaciente, p.codigo AS codigo_paciente, p.dni, CONCAT(p.nombres, ' ', p.apellidos) AS paciente,
       pq.nombre AS paquete, o.nombre AS origen_precio, cv.nombre AS convenio, o.es_canje,
       raiz.precio_aplicado, raiz.precio_lista,
       CASE WHEN raiz.precio_lista > raiz.precio_aplicado THEN raiz.precio_lista - raiz.precio_aplicado END AS descuento,
       rq.num_sesiones AS sesiones_incluidas,
       v.monto_pagado,
       acumulado.cobrado,
       CASE WHEN raiz.precio_aplicado IS NOT NULL THEN GREATEST(raiz.precio_aplicado - acumulado.cobrado, 0) END AS saldo_pendiente,
       -- lo que falta hoy por cobrar de todo el paquete (igual en cada pago de la misma venta)
       CASE WHEN raiz.precio_aplicado IS NOT NULL THEN GREATEST(raiz.precio_aplicado - (SELECT SUM(t.monto_pagado) FROM tbVenta t
                                                                                         WHERE t.idVenta = raiz.idVenta OR t.idVentaOrigen = raiz.idVenta), 0) END AS saldo_actual,
       -- posición de este pago en el paquete (1 = la venta, 2 = segundo abono...), cuántos pagos tiene y cuál fue el último
       CASE WHEN v.idVentaOrigen IS NULL THEN 1
            ELSE 1 + (SELECT COUNT(*) FROM tbVenta t WHERE t.idVentaOrigen = raiz.idVenta AND t.idVenta <= v.idVenta) END AS numero_pago,
       1 + (SELECT COUNT(*) FROM tbVenta t WHERE t.idVentaOrigen = raiz.idVenta) AS pagos_del_paquete,
       COALESCE((SELECT t.codigo FROM tbVenta t WHERE t.idVentaOrigen = raiz.idVenta ORDER BY t.idVenta DESC LIMIT 1), raiz.codigo) AS codigo_ultimo_pago,
       COALESCE(ses.usadas, 0) AS sesiones_usadas,
       rq.num_sesiones - COALESCE(ses.usadas, 0) AS sesiones_por_usar,
       NOT EXISTS (SELECT 1 FROM tbVenta y WHERE y.idVentaOrigen = raiz.idVenta AND y.idVenta > v.idVenta) AS es_ultimo_pago,
       (SELECT GROUP_CONCAT(pa.nombre ORDER BY pa.nombre SEPARATOR ', ')
        FROM tbVentaPatologia vp JOIN tbPatologia pa ON pa.idPatologia = vp.idPatologia
        WHERE vp.idVenta = raiz.idVenta) AS motivos_consulta
FROM tbVenta v
JOIN tbVenta raiz ON raiz.idVenta = COALESCE(v.idVentaOrigen, v.idVenta)
JOIN tbPaciente p ON p.idPaciente = v.idPaciente
JOIN tbPaquete pq ON pq.idPaquete = v.idPaquete
JOIN tbPaquete rq ON rq.idPaquete = raiz.idPaquete
JOIN tbOrigenPrecio o ON o.idOrigenPrecio = v.idOrigenPrecio
LEFT JOIN tbConvenio cv ON cv.idConvenio = v.idConvenio
JOIN (SELECT pago.idVenta, SUM(previo.monto_pagado) AS cobrado
      FROM tbVenta pago
      JOIN tbVenta previo ON COALESCE(previo.idVentaOrigen, previo.idVenta) = COALESCE(pago.idVentaOrigen, pago.idVenta)
                         AND previo.idVenta <= pago.idVenta
      GROUP BY pago.idVenta) acumulado ON acumulado.idVenta = v.idVenta
LEFT JOIN (SELECT idVenta, SUM(estado IN ('asistio', 'no_asistio')) AS usadas
           FROM tbCita WHERE idVenta IS NOT NULL
           GROUP BY idVenta) ses ON ses.idVenta = raiz.idVenta;

-- Pagos pendientes: una fila por venta (la raíz) a la que aún le falta un abono. Todos los abonos cuelgan de
-- la venta raíz (idVentaOrigen), así que se mira el último pago de la cadena: si su paquete pide otro abono, falta.
-- El 3.er abono se pide mientras quede saldo (solo existe a precio regular). numero_abono es el que toca (2 o 3).
CREATE VIEW vwPagoPendiente AS
SELECT v.idVenta, v.codigo AS codigo_venta,
       p.idPaciente, p.codigo AS codigo_paciente,
       CONCAT(p.nombres, ' ', p.apellidos) AS paciente, p.telefono,
       pq.nombre AS paquete_pagado, sig.idPaquete AS idPaquetePendiente,
       sig.nombre AS paquete_pendiente, v.creado_en AS fecha_venta,
       cadena.pagos + 1 AS numero_abono
FROM tbVenta v
JOIN tbPaciente p ON p.idPaciente = v.idPaciente
JOIN tbPaquete pq ON pq.idPaquete = v.idPaquete
JOIN (SELECT r.idVenta, COUNT(*) AS pagos, SUM(x.monto_pagado) AS pagado, MAX(x.idVenta) AS idUltimo
      FROM tbVenta r
      JOIN tbVenta x ON x.idVenta = r.idVenta OR x.idVentaOrigen = r.idVenta
      WHERE r.idVentaOrigen IS NULL
      GROUP BY r.idVenta) cadena ON cadena.idVenta = v.idVenta
JOIN tbVenta ult ON ult.idVenta = cadena.idUltimo
JOIN tbPaquete up ON up.idPaquete = ult.idPaquete
JOIN tbPaquete sig ON sig.idPaquete = up.idPaqueteSiguiente
WHERE v.idVentaOrigen IS NULL
  AND (cadena.pagos = 1 OR cadena.pagado < v.precio_aplicado);

-- Resumen de cada paciente para la lista de Pacientes: cómo llegó, qué compró, cuánto pagó y en qué estado está.
-- Estado: "Sin pagos" (aún no compra nada), "En tratamiento" (tiene una cita programada o tuvo una sesión en los
-- últimos 30 días) o "Inactivo" (compró pero lleva más de 30 días sin sesiones ni citas por venir).
-- Cada pago (venta o abono) cuenta como un pago. Los canjes cuentan con S/ 0.
-- Sesión gratis: sesiones_para_gratis cuenta las asistencias de los últimos 6 meses a precio regular o convenio (los canjes no cuentan).
-- sesion_gratis es Disponible, Canjeada o Vencida si ya la ganó, y NULL si todavía no.
CREATE VIEW vwPacienteResumen AS
SELECT p.idPaciente, p.codigo AS codigo_paciente, p.nombres, p.apellidos,
       CONCAT(p.nombres, ' ', p.apellidos) AS paciente, p.dni, p.telefono,
       cc.nombre AS canal_captacion,
       pg.convenios,
       (SELECT GROUP_CONCAT(DISTINCT pa.nombre ORDER BY pa.nombre SEPARATOR ', ')
        FROM tbVenta v
        JOIN tbVentaPatologia vp ON vp.idVenta = v.idVenta
        JOIN tbPatologia pa ON pa.idPatologia = vp.idPatologia
        WHERE v.idPaciente = p.idPaciente) AS motivos_consulta,
       (SELECT q.nombre FROM tbVenta v JOIN tbPaquete q ON q.idPaquete = v.idPaquete
        WHERE v.idPaciente = p.idPaciente ORDER BY v.idVenta LIMIT 1) AS primer_producto,
       COALESCE(pg.numero_pagos, 0) AS numero_pagos,
       COALESCE(pg.total_pagado, 0) AS total_pagado,
       pg.primer_pago, pg.ultimo_pago,
       COALESCE(pg.meses_con_pagos, 0) AS meses_con_pagos,
       COALESCE(pg.compro_paquete, 0) AS compro_paquete,
       ct.ultima_sesion,
       COALESCE(ac.sesiones_para_gratis, 0) AS sesiones_para_gratis,
       sg.vence_en AS gratis_vence_en,
       CASE WHEN sg.idSesionGratis IS NULL THEN NULL
            WHEN EXISTS (SELECT 1 FROM tbCita x WHERE x.idSesionGratis = sg.idSesionGratis AND x.estado <> 'cancelada') THEN 'Canjeada'
            WHEN sg.vence_en >= CURDATE() THEN 'Disponible'
            ELSE 'Vencida' END AS sesion_gratis,
       CASE WHEN pg.numero_pagos IS NULL THEN 'Sin pagos'
            WHEN ct.tiene_programada = 1 OR ct.ultima_sesion >= DATE_SUB(CURDATE(), INTERVAL 30 DAY) THEN 'En tratamiento'
            ELSE 'Inactivo' END AS estado
FROM tbPaciente p
JOIN tbCanalCaptacion cc ON cc.idCanalCaptacion = p.idCanalCaptacion
LEFT JOIN (SELECT v.idPaciente, COUNT(*) AS numero_pagos, SUM(v.monto_pagado) AS total_pagado,
                  MIN(v.creado_en) AS primer_pago, MAX(v.creado_en) AS ultimo_pago,
                  COUNT(DISTINCT DATE_FORMAT(v.creado_en, '%Y-%m')) AS meses_con_pagos,
                  MAX(q.num_sesiones > 1) AS compro_paquete,
                  GROUP_CONCAT(DISTINCT cv.nombre ORDER BY cv.nombre SEPARATOR ', ') AS convenios
           FROM tbVenta v
           JOIN tbPaquete q ON q.idPaquete = v.idPaquete
           LEFT JOIN tbConvenio cv ON cv.idConvenio = v.idConvenio
           GROUP BY v.idPaciente) pg ON pg.idPaciente = p.idPaciente
LEFT JOIN (SELECT idPaciente,
                  MAX(CASE WHEN estado IN ('asistio', 'no_asistio') THEN fecha END) AS ultima_sesion,
                  MAX(estado = 'programada') AS tiene_programada
           FROM tbCita GROUP BY idPaciente) ct ON ct.idPaciente = p.idPaciente
LEFT JOIN tbSesionGratis sg ON sg.idPaciente = p.idPaciente
LEFT JOIN (SELECT c.idPaciente, COUNT(*) AS sesiones_para_gratis
           FROM tbCita c
           JOIN tbVenta v ON v.idVenta = c.idVenta
           JOIN tbOrigenPrecio o ON o.idOrigenPrecio = v.idOrigenPrecio
           WHERE c.estado = 'asistio' AND o.acumula_sesion_gratis = 1
             AND c.fecha >= DATE_SUB(CURDATE(), INTERVAL 6 MONTH)
           GROUP BY c.idPaciente) ac ON ac.idPaciente = p.idPaciente;

-- ---------------------------------------------------------------
-- Datos iniciales
-- ---------------------------------------------------------------
INSERT INTO tbRol (nombre) VALUES ('admin'), ('asistente');

-- Administrador inicial: usuario admin-kinetia (contraseña en bcrypt; cámbiala al entrar)
INSERT INTO tbUsuario (nombres, apellidos, usuario, password_hash, idRol)
SELECT 'Admin', 'Kinetia', 'admin-kinetia',
       '$2b$10$w9A46cGoc0U4QsjPfwCs3uTxTzcgvzfV6XsBjJ5iJl82tszudRPqK', idRol
FROM tbRol WHERE nombre = 'admin';

INSERT INTO tbPaquete (nombre, num_sesiones) VALUES
  ('Sesión individual', 1),
  ('Paquete de 5 sesiones', 5),
  ('Paquete de 10 sesiones (pago completo)', 10),
  ('Paquete de 10 sesiones primer abono', 10),
  ('Paquete de 10 sesiones segundo abono', 0),
  ('Paquete de 10 sesiones tercer abono', 0),
  ('Primera terapia + evaluación (pago completo)', 1),
  ('Primera terapia + evaluación primer abono', 1),
  ('Primera terapia + evaluación segundo abono', 0),
  ('Solo evaluación', 1);

-- Cadenas de abonos: cada paquete apunta al abono que le sigue. El 3.er abono del paquete de 10 es
-- opcional (solo a precio de lista y mientras quede saldo): lo exige el backend, no esta tabla.
UPDATE tbPaquete s JOIN tbPaquete n ON
     (s.nombre = 'Paquete de 10 sesiones primer abono'  AND n.nombre = 'Paquete de 10 sesiones segundo abono')
  OR (s.nombre = 'Paquete de 10 sesiones segundo abono' AND n.nombre = 'Paquete de 10 sesiones tercer abono')
  OR (s.nombre = 'Primera terapia + evaluación primer abono' AND n.nombre = 'Primera terapia + evaluación segundo abono')
   SET s.idPaqueteSiguiente = n.idPaquete;

-- Saldo pagado antes de la sesión 5: sin el 2.º abono solo se permiten 4 citas
UPDATE tbPaquete SET sesiones_sin_saldo = 4 WHERE nombre = 'Paquete de 10 sesiones primer abono';
-- Con el adelanto de la primera terapia ya puede agendar su única sesión; el resto queda en Pagos pendientes
UPDATE tbPaquete SET sesiones_sin_saldo = 1 WHERE nombre = 'Primera terapia + evaluación primer abono';

-- Regla de precios: pagar en partes (cualquier paquete con idPaqueteSiguiente), la primera terapia y la sola
-- evaluación solo existen a precio regular. Con convenio, socio u otro precio el paquete de 10 se paga completo.
UPDATE tbPaquete SET solo_precio_lista = 1 WHERE nombre LIKE 'Primera terapia + evaluación%' OR nombre = 'Solo evaluación';

-- Solo el precio de lista acumula para la sesión gratis (cámbialo con un UPDATE si convenio también cuenta)
INSERT INTO tbOrigenPrecio (nombre, requiere_convenio, es_precio_lista, acumula_sesion_gratis, es_canje) VALUES
  ('Precio regular', 0, 1, 1, 0),
  ('Descuento por convenio', 1, 0, 0, 0),
  ('Precio familiar de socio', 1, 0, 0, 0),
  ('Promoción especial', 0, 0, 0, 0),
  ('Canje', 0, 0, 0, 1);

-- Tarifario (S/): lista, convenio, familiar de socio
INSERT INTO tbPaquetePrecio (idPaquete, idOrigenPrecio, precio)
SELECT q.idPaquete, o.idOrigenPrecio, x.precio
FROM (SELECT 'Sesión individual' AS paq, 'Precio regular' AS org, 50 AS precio
      UNION ALL SELECT 'Sesión individual', 'Descuento por convenio', 40
      UNION ALL SELECT 'Sesión individual', 'Precio familiar de socio', 45
      UNION ALL SELECT 'Paquete de 5 sesiones', 'Precio regular', 230
      UNION ALL SELECT 'Paquete de 5 sesiones', 'Descuento por convenio', 175
      UNION ALL SELECT 'Paquete de 5 sesiones', 'Precio familiar de socio', 215
      UNION ALL SELECT 'Paquete de 10 sesiones (pago completo)', 'Precio regular', 450
      UNION ALL SELECT 'Paquete de 10 sesiones (pago completo)', 'Descuento por convenio', 350
      UNION ALL SELECT 'Paquete de 10 sesiones (pago completo)', 'Precio familiar de socio', 420
      UNION ALL SELECT 'Paquete de 10 sesiones primer abono', 'Precio regular', 450
      UNION ALL SELECT 'Primera terapia + evaluación (pago completo)', 'Precio regular', 60
      UNION ALL SELECT 'Primera terapia + evaluación primer abono', 'Precio regular', 60
      UNION ALL SELECT 'Solo evaluación', 'Precio regular', 35) x
JOIN tbPaquete q ON q.nombre = x.paq
JOIN tbOrigenPrecio o ON o.nombre = x.org;

-- Canje: cuesta S/ 0 en todo paquete que se vende directo (no en los que se pagan en partes ni en los abonos siguientes)
INSERT INTO tbPaquetePrecio (idPaquete, idOrigenPrecio, precio)
SELECT p.idPaquete, o.idOrigenPrecio, 0
FROM tbPaquete p JOIN tbOrigenPrecio o ON o.es_canje = 1
WHERE p.idPaqueteSiguiente IS NULL AND p.num_sesiones > 0;

INSERT INTO tbMedioPago (nombre, requiere_comprobante) VALUES
  ('Efectivo', 0),
  ('Billetera digital (Yape, Plin)', 1),
  ('Transferencia bancaria', 1);

INSERT INTO tbConvenio (nombre) VALUES
  ('Bodylife Gym'),
  ('Doctores Mimbela'),
  ('Dental Tropics'),
  ('Centro Psicológico Montero');

INSERT INTO tbFisioterapeuta (nombres, apellidos) VALUES
  ('Diana', 'Berrospi'),
  ('Daniel', 'Castro');

-- Lunes a sábado, bloques 8-12 y 16-20, 3 pacientes por hora
INSERT INTO tbHorarioAtencion (dia_semana, hora_inicio)
SELECT d.dia, h.hora
FROM (SELECT 1 AS dia UNION SELECT 2 UNION SELECT 3 UNION SELECT 4 UNION SELECT 5 UNION SELECT 6) d
CROSS JOIN (SELECT '08:00:00' AS hora UNION SELECT '09:00:00' UNION SELECT '10:00:00' UNION SELECT '11:00:00'
            UNION SELECT '16:00:00' UNION SELECT '17:00:00' UNION SELECT '18:00:00' UNION SELECT '19:00:00') h;

-- Lista provisional de motivos de cancelación: ajustar a los reales
INSERT INTO tbMotivoCancelacion (nombre) VALUES
  ('Asunto personal'), ('Irresponsabilidad'), ('Duelo'),
  ('Enfermedad'), ('Motivos de trabajo'), ('Otro');
-- Motivo interno: lo pone el sistema al reprogramar una cita (no se elige a mano)
INSERT INTO tbMotivoCancelacion (nombre, es_reprogramacion) VALUES ('Reprogramación', 1);

-- Lista provisional de canales: ajustar a los reales del centro
INSERT INTO tbCanalCaptacion (nombre) VALUES
  ('Instagram'), ('Facebook'), ('TikTok'), ('Google'),
  ('Recomendación de un paciente'), ('Convenio con empresa'), ('Otro');

-- Motivos de consulta (según el formulario del centro)
INSERT INTO tbPatologia (nombre, requiere_detalle) VALUES
  ('Cervical / cuello', 0), ('Hombro', 0), ('Brazo / codo', 0), ('Muñeca / mano', 0),
  ('Espalda / columna', 0), ('Cadera', 0), ('Rodilla', 0), ('Tobillo / pie', 0),
  ('Piso pélvico', 0), ('Embarazo / postparto', 0), ('Rehabilitación neurológica', 0), ('Otros', 1);
