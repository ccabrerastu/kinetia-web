-- =====================================================================================
-- Migración 2026-11-16 · para la base de datos que ya está en uso (no hay que borrarla)
--   1. Auditoría: quién creó cada usuario y quién marcó la asistencia (y cuándo)
--   2. "Solo evaluación" también se vende solo a precio regular
--   3. Canje: sesión a S/ 0, sin medio de pago, en cualquier paquete que se vende directo
--   4. Observaciones de la sesión (al marcar que asistió)
--   5. Historia clínica: vista nueva de pagos y sesiones con la cantidad de sesiones del paquete
--   6. Vistas actualizadas con lo anterior
--
-- Ejecútala COMPLETA, sin editarla: cada cambio revisa si ya existe y solo se aplica si falta, así que
-- sirve en cualquier estado de tu base (aunque ya tengas parte de esto) y se puede repetir sin problema.
-- Los datos existentes no se tocan. database/kinetia_schema.sql ya incluye todo para instalaciones nuevas.
-- =====================================================================================
USE `kinetia-registro`;

-- ---------------------------------------------------------------
-- 1. Auditoría y 4. observaciones de la sesión
-- ---------------------------------------------------------------
-- tbUsuario.idUsuarioRegistro: quién creó al usuario (NULL en el admin inicial)
SET @paso = IF((SELECT COUNT(*) FROM information_schema.columns WHERE table_schema = DATABASE()
                AND table_name = 'tbUsuario' AND column_name = 'idUsuarioRegistro') = 0,
  'ALTER TABLE tbUsuario ADD COLUMN idUsuarioRegistro INT UNSIGNED NULL AFTER activo', 'DO 0');
PREPARE paso FROM @paso; EXECUTE paso; DEALLOCATE PREPARE paso;

-- fk_tbUsuario_registro
SET @paso = IF((SELECT COUNT(*) FROM information_schema.table_constraints WHERE table_schema = DATABASE()
                AND table_name = 'tbUsuario' AND constraint_name = 'fk_tbUsuario_registro' AND constraint_type = 'FOREIGN KEY') = 0,
  'ALTER TABLE tbUsuario ADD CONSTRAINT fk_tbUsuario_registro FOREIGN KEY (idUsuarioRegistro) REFERENCES tbUsuario (idUsuario)', 'DO 0');
PREPARE paso FROM @paso; EXECUTE paso; DEALLOCATE PREPARE paso;

-- tbCita.idUsuarioAsistencia: quién marcó asistió / no asistió
SET @paso = IF((SELECT COUNT(*) FROM information_schema.columns WHERE table_schema = DATABASE()
                AND table_name = 'tbCita' AND column_name = 'idUsuarioAsistencia') = 0,
  'ALTER TABLE tbCita ADD COLUMN idUsuarioAsistencia INT UNSIGNED NULL AFTER idUsuarioCancelacion', 'DO 0');
PREPARE paso FROM @paso; EXECUTE paso; DEALLOCATE PREPARE paso;

-- tbCita.asistencia_en: cuándo se marcó
SET @paso = IF((SELECT COUNT(*) FROM information_schema.columns WHERE table_schema = DATABASE()
                AND table_name = 'tbCita' AND column_name = 'asistencia_en') = 0,
  'ALTER TABLE tbCita ADD COLUMN asistencia_en DATETIME NULL AFTER idUsuarioAsistencia', 'DO 0');
PREPARE paso FROM @paso; EXECUTE paso; DEALLOCATE PREPARE paso;

-- tbCita.observacion_sesion: observaciones de la sesión
SET @paso = IF((SELECT COUNT(*) FROM information_schema.columns WHERE table_schema = DATABASE()
                AND table_name = 'tbCita' AND column_name = 'observacion_sesion') = 0,
  'ALTER TABLE tbCita ADD COLUMN observacion_sesion VARCHAR(500) NULL AFTER asistencia_en', 'DO 0');
PREPARE paso FROM @paso; EXECUTE paso; DEALLOCATE PREPARE paso;

-- fk_tbCita_usuario_asistencia
SET @paso = IF((SELECT COUNT(*) FROM information_schema.table_constraints WHERE table_schema = DATABASE()
                AND table_name = 'tbCita' AND constraint_name = 'fk_tbCita_usuario_asistencia' AND constraint_type = 'FOREIGN KEY') = 0,
  'ALTER TABLE tbCita ADD CONSTRAINT fk_tbCita_usuario_asistencia FOREIGN KEY (idUsuarioAsistencia) REFERENCES tbUsuario (idUsuario)', 'DO 0');
PREPARE paso FROM @paso; EXECUTE paso; DEALLOCATE PREPARE paso;

-- ---------------------------------------------------------------
-- 2. "Solo evaluación": solo precio regular (o canje)
-- ---------------------------------------------------------------
UPDATE tbPaquete SET solo_precio_lista = 1 WHERE nombre = 'Solo evaluación';

-- ---------------------------------------------------------------
-- 3. Canje: S/ 0 y sin medio de pago
-- ---------------------------------------------------------------
-- tbOrigenPrecio.es_canje: 1 = la sesión no se cobra
SET @paso = IF((SELECT COUNT(*) FROM information_schema.columns WHERE table_schema = DATABASE()
                AND table_name = 'tbOrigenPrecio' AND column_name = 'es_canje') = 0,
  'ALTER TABLE tbOrigenPrecio ADD COLUMN es_canje TINYINT(1) NOT NULL DEFAULT 0 AFTER acumula_sesion_gratis', 'DO 0');
PREPARE paso FROM @paso; EXECUTE paso; DEALLOCATE PREPARE paso;

-- Origen de precio "Canje"
INSERT INTO tbOrigenPrecio (nombre, requiere_convenio, es_precio_lista, acumula_sesion_gratis, es_canje)
SELECT 'Canje', 0, 0, 0, 1 FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM tbOrigenPrecio WHERE es_canje = 1);

-- Tarifa del canje: S/ 0 en todo paquete que se vende directo (no en los que se pagan en partes ni en los abonos siguientes)
INSERT INTO tbPaquetePrecio (idPaquete, idOrigenPrecio, precio)
SELECT p.idPaquete, o.idOrigenPrecio, 0
FROM tbPaquete p JOIN tbOrigenPrecio o ON o.es_canje = 1
WHERE p.idPaqueteSiguiente IS NULL AND p.num_sesiones > 0
  AND NOT EXISTS (SELECT 1 FROM tbPaquetePrecio x WHERE x.idPaquete = p.idPaquete AND x.idOrigenPrecio = o.idOrigenPrecio);

-- Un canje no se paga: el medio de pago puede quedar vacío solo cuando el monto es 0
ALTER TABLE tbVenta MODIFY idMedioPago INT UNSIGNED NULL;
-- tbVenta: sin medio de pago solo si el monto es 0
SET @paso = IF((SELECT COUNT(*) FROM information_schema.table_constraints WHERE table_schema = DATABASE()
                AND table_name = 'tbVenta' AND constraint_name = 'ck_tbVenta_medio' AND constraint_type = 'CHECK') = 0,
  'ALTER TABLE tbVenta ADD CONSTRAINT ck_tbVenta_medio CHECK (idMedioPago IS NOT NULL OR monto_pagado = 0)', 'DO 0');
PREPARE paso FROM @paso; EXECUTE paso; DEALLOCATE PREPARE paso;

-- ---------------------------------------------------------------
-- 5-6. Vistas (observación de la sesión, quién hizo cada cosa y la historia clínica)
-- ---------------------------------------------------------------
CREATE OR REPLACE VIEW vwCitaAgenda AS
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

CREATE OR REPLACE VIEW vwHistorialCita AS
SELECT c.idCita, p.idPaciente, p.codigo AS codigo_paciente, CONCAT(p.nombres, ' ', p.apellidos) AS paciente,
       c.fecha, c.hora, c.estado, c.numero_sesion, COALESCE(pq.num_sesiones, 1) AS sesiones_total, c.observacion_sesion,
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

CREATE OR REPLACE VIEW vwHistorialPago AS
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
