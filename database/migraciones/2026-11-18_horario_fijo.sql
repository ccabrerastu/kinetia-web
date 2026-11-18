-- =====================================================================================
-- Migración 2026-11-18 · horario fijo del paciente (por ejemplo, todos los martes a las 7 pm)
--   1. Tabla nueva tbHorarioFijo: deja anotado el horario fijo de un paquete ya pagado completo.
--   2. tbCita.idHorarioFijo: marca las citas que salieron de ese horario fijo.
--
--   3. vwHistorialCita: agrega es_horario_fijo para mostrarlo en la historia clínica.
--
-- Ejecútala completa y sin editarla: cada cambio revisa si ya existe, así que se puede repetir.
-- No cambia ni borra ningún dato existente.
-- =====================================================================================
USE `kinetia-registro`;

-- ---------------------------------------------------------------
-- 1. El horario fijo de un paquete
--    Un paquete pagado por completo puede tener UN horario fijo: un día de la semana a una hora, con un
--    fisioterapeuta, desde una fecha. Al crearlo, el sistema agenda de una vez las sesiones del paquete,
--    una por semana (cada una es una cita normal: se puede cancelar, reprogramar o marcar asistencia).
--    No confundir con tbHorarioAtencion, que son las horas en que atiende el centro.
-- ---------------------------------------------------------------
CREATE TABLE IF NOT EXISTS tbHorarioFijo (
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
-- 2. Las citas que salieron de un horario fijo
-- ---------------------------------------------------------------
-- tbCita.idHorarioFijo: el horario fijo del que salió la cita (NULL si se agendó suelta)
SET @paso = IF((SELECT COUNT(*) FROM information_schema.columns WHERE table_schema = DATABASE()
                AND table_name = 'tbCita' AND column_name = 'idHorarioFijo') = 0,
  'ALTER TABLE tbCita ADD COLUMN idHorarioFijo INT UNSIGNED NULL AFTER idCitaOrigen', 'DO 0');
PREPARE paso FROM @paso; EXECUTE paso; DEALLOCATE PREPARE paso;

-- fk_tbCita_horariofijo
SET @paso = IF((SELECT COUNT(*) FROM information_schema.table_constraints WHERE table_schema = DATABASE()
                AND table_name = 'tbCita' AND constraint_name = 'fk_tbCita_horariofijo' AND constraint_type = 'FOREIGN KEY') = 0,
  'ALTER TABLE tbCita ADD CONSTRAINT fk_tbCita_horariofijo FOREIGN KEY (idHorarioFijo) REFERENCES tbHorarioFijo (idHorarioFijo)', 'DO 0');
PREPARE paso FROM @paso; EXECUTE paso; DEALLOCATE PREPARE paso;


-- ---------------------------------------------------------------
-- 3. Historial de citas: ahora indica si la cita salió de un horario fijo
-- ---------------------------------------------------------------
CREATE OR REPLACE VIEW vwHistorialCita AS
SELECT c.idCita, p.idPaciente, p.codigo AS codigo_paciente, CONCAT(p.nombres, ' ', p.apellidos) AS paciente,
       c.fecha, c.hora, c.estado, c.numero_sesion, COALESCE(pq.num_sesiones, 1) AS sesiones_total, c.observacion_sesion,
       (c.idHorarioFijo IS NOT NULL) AS es_horario_fijo,
       v.codigo AS codigo_venta,
       COALESCE(pq.nombre, 'Sesión gratis') AS paquete,
       CONCAT(f.nombres, ' ', COALESCE(f.apellidos, '')) AS fisioterapeuta,
       m.nombre AS motivo_cancelacion, m.es_reprogramacion, c.cancelacion_obs, c.cancelado_en,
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
