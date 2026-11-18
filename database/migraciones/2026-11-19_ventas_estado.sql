-- =====================================================================================
-- Migración 2026-11-19 · estado de cada pago en Ventas
--   vwVentaResumen agrega:
--     saldo_actual         lo que falta hoy por cobrar de todo el paquete (así todos sus pagos salen "Pagada" si ya se completó)
--     numero_pago          posición del pago en el paquete (1 = la venta, 2 = segundo abono...)
--     pagos_del_paquete    cuántos pagos tiene el paquete
--     codigo_ultimo_pago   código del último pago (el que lo completó)
--
-- Ejecútala completa. Se puede repetir sin problema y no cambia ni borra ningún dato.
-- =====================================================================================
USE `kinetia-registro`;

CREATE OR REPLACE VIEW vwVentaResumen AS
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
