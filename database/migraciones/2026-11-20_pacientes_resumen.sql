-- =====================================================================================
-- Migración 2026-11-20 · lista de Pacientes
--   Vista nueva vwPacienteResumen: por paciente, cómo llegó, motivo de consulta, primer producto,
--   pagos (cuántos, total, primer y último), si compró paquete y su estado.
--
-- Ejecútala completa. Se puede repetir sin problema y no cambia ni borra ningún dato.
-- =====================================================================================
USE `kinetia-registro`;

-- Resumen de cada paciente para la lista de Pacientes: cómo llegó, qué compró, cuánto pagó y en qué estado está.
-- Estado: "Sin pagos" (aún no compra nada), "En tratamiento" (tiene una cita programada o tuvo una sesión en los
-- últimos 30 días) o "Inactivo" (compró pero lleva más de 30 días sin sesiones ni citas por venir).
-- Cada pago (venta o abono) cuenta como un pago. Los canjes cuentan con S/ 0.
CREATE OR REPLACE VIEW vwPacienteResumen AS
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
           FROM tbCita GROUP BY idPaciente) ct ON ct.idPaciente = p.idPaciente;
