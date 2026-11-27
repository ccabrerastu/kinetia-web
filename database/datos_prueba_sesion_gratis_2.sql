-- =====================================================================================
-- Datos de PRUEBA 2 (otro paciente igual al de datos_prueba_sesion_gratis.sql, para probar dos a la vez): un paciente que ya tiene 9 de sus 10 sesiones asistidas y la 10.ª agendada para HOY.
-- Al marcar "Asistió" esa cita de hoy, el sistema le da su sesión gratis.
--
--   Paciente         Josue Dos (DNI 79000020)
--   Paquete          Paquete de 10 sesiones (pago completo), precio regular, S/ 450 en efectivo
--   Sesiones 1 a 9   una por semana, las últimas 9 semanas, todas "asistió"
--   Sesión 10        HOY, programada, con el fisioterapeuta activo de menor id
--
-- Para probar: Inicio, "Citas de hoy", abre la cita y marca "Asistió". Debe avisar que ganó su sesión gratis.
-- Después se canjea en "Agendar cita" (vence a los 7 días de esa sesión).
--
-- Si ahora son menos de las 7 pm, el sistema no deja marcar "Asistió" antes de la hora de la cita:
-- cambia la hora de la línea @hora_hoy por una que ya pasó (por ejemplo 08:00:00) antes de ejecutar.
--
-- Ejecútalo UNA sola vez (el DNI es único: una segunda vez falla sin dejar nada a medias).
-- No toca ningún dato existente: solo agrega este paciente. Es independiente del otro script: se pueden ejecutar los dos.
-- =====================================================================================
USE `kinetia-registro`;

SET @hora_hoy = '19:00:00';
SET @dni = '79000020';

SET @admin = (SELECT idUsuario FROM tbUsuario WHERE usuario = 'admin-kinetia');
SET @fisio = (SELECT MIN(idFisioterapeuta) FROM tbFisioterapeuta WHERE activo = 1);

-- 1. El paciente (el código P000N se arma con su id, igual que lo hace el sistema)
INSERT INTO tbPaciente (codigo, nombres, apellidos, dni, fecha_nacimiento, telefono, genero, idCanalCaptacion, idUsuarioRegistro)
VALUES (SUBSTRING(REPLACE(UUID(), '-', ''), 1, 10), 'Josue', 'Dos', @dni, '1992-03-20', '987000020', 'masculino',
        (SELECT MIN(idCanalCaptacion) FROM tbCanalCaptacion), @admin);
SET @idPaciente = LAST_INSERT_ID();
UPDATE tbPaciente SET codigo = CONCAT('P', LPAD(idPaciente, 4, '0')) WHERE idPaciente = @idPaciente;

-- 2. Su pago: paquete de 10 sesiones completo, a precio regular (el que acumula para la sesión gratis)
INSERT INTO tbVenta (codigo, idPaciente, idPaquete, idOrigenPrecio, precio_lista, precio_aplicado, monto_pagado, idMedioPago, idUsuarioRegistro, creado_en)
VALUES (SUBSTRING(REPLACE(UUID(), '-', ''), 1, 10), @idPaciente,
        (SELECT idPaquete FROM tbPaquete WHERE nombre = 'Paquete de 10 sesiones (pago completo)'),
        (SELECT idOrigenPrecio FROM tbOrigenPrecio WHERE nombre = 'Precio regular'),
        450.00, 450.00, 450.00,
        (SELECT idMedioPago FROM tbMedioPago WHERE nombre = 'Efectivo'),
        @admin, DATE_SUB(NOW(), INTERVAL 9 WEEK));
SET @idVenta = LAST_INSERT_ID();
UPDATE tbVenta SET codigo = CONCAT('V', LPAD(idVenta, 4, '0')) WHERE idVenta = @idVenta;

INSERT INTO tbVentaPatologia (idVenta, idPatologia) VALUES (@idVenta, (SELECT MIN(idPatologia) FROM tbPatologia));

-- 3. Sesiones 1 a 9: una por semana, ya asistidas (la 1 fue hace 9 semanas y la 9 hace 1 semana)
INSERT INTO tbCita (idPaciente, idVenta, idFisioterapeuta, numero_sesion, fecha, hora, estado,
                    idUsuarioAsistencia, asistencia_en, observacion_sesion, idUsuarioRegistro)
SELECT @idPaciente, @idVenta, @fisio, n.n,
       DATE_SUB(CURDATE(), INTERVAL (10 - n.n) WEEK), @hora_hoy, 'asistio',
       @admin, TIMESTAMP(DATE_SUB(CURDATE(), INTERVAL (10 - n.n) WEEK), @hora_hoy) + INTERVAL 1 HOUR,
       CONCAT('Sesión ', n.n, ' de prueba'), @admin
FROM (SELECT 1 AS n UNION SELECT 2 UNION SELECT 3 UNION SELECT 4 UNION SELECT 5
      UNION SELECT 6 UNION SELECT 7 UNION SELECT 8 UNION SELECT 9) n;

-- 4. Sesión 10: HOY, programada. Al marcarla "Asistió" se completan las 10 y gana la sesión gratis
INSERT INTO tbCita (idPaciente, idVenta, idFisioterapeuta, numero_sesion, fecha, hora, estado, idUsuarioRegistro)
VALUES (@idPaciente, @idVenta, @fisio, 10, CURDATE(), @hora_hoy, 'programada', @admin);

-- 5. Para comprobar: 9 asistidas, 1 programada para hoy y ninguna sesión gratis todavía
SELECT p.codigo AS paciente, v.codigo AS venta,
       SUM(c.estado = 'asistio') AS asistidas, SUM(c.estado = 'programada') AS programadas,
       MAX(CASE WHEN c.estado = 'programada' THEN CONCAT(c.fecha, ' ', c.hora) END) AS cita_pendiente,
       (SELECT COUNT(*) FROM tbSesionGratis sg WHERE sg.idPaciente = p.idPaciente) AS sesiones_gratis
FROM tbPaciente p
JOIN tbVenta v ON v.idPaciente = p.idPaciente
JOIN tbCita c ON c.idVenta = v.idVenta
WHERE p.idPaciente = @idPaciente
GROUP BY p.idPaciente, p.codigo, v.codigo;
