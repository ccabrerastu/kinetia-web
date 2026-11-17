-- =====================================================================================
-- Migración 2026-11-17 · pantalla "Ventas"
--   Vista vwVentaResumen: una fila por CADA pago (cada venta y cada abono) con lo pagado ahí, lo cobrado
--   a esa fecha, el saldo pendiente y las sesiones usadas y por usar. No cambia tablas ni toca datos.
--
-- Ejecútala completa. Se puede repetir sin problema (reemplaza la vista).
-- database/kinetia_schema.sql ya la incluye para instalaciones nuevas.
-- =====================================================================================
USE `kinetia-registro`;

-- Ventas (pantalla "Ventas"): una fila por CADA pago, es decir, cada venta y cada abono (V0001, V0002...).
-- Un abono muestra el paquete de la venta que lo originó para saber el precio acordado, el saldo y las sesiones.
-- monto_pagado = lo pagado en ESE pago.
-- cobrado = lo acumulado de esa venta hasta ese pago, y saldo_pendiente = lo que faltaba cobrar en ese momento (NULL si no tiene tarifa fija).
-- es_ultimo_pago = 1 si no hay un abono posterior, o sea que ahí queda el saldo vigente.
-- descuento = lo que se rebajó del precio de lista (NULL si no hubo).
-- sesiones_usadas = las asistidas y las no asistidas de la venta, porque esas también se descuentan.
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
