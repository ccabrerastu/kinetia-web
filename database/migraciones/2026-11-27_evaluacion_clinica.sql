-- =====================================================================================
-- Migración 2026-11-27 · evaluación clínica del paciente (la hoja que llenan los terapistas)
--   Tabla nueva tbEvaluacionClinica: una evaluación por paciente, con todos sus campos de texto,
--   quién la creó y quién la editó por última vez.
--
-- Ejecútala completa. Se puede repetir sin problema y no cambia ni borra ningún dato.
-- =====================================================================================
USE `kinetia-registro`;

-- Evaluación clínica del paciente (la hoja que llenan los terapistas a mano): una por paciente, editable.
-- Cada campo es texto libre. Un campo vacío se guarda como NULL (el backend convierte el texto en blanco en NULL).
-- completa = 1 cuando están llenos todos los campos menos la re-evaluación (esa se escribe más adelante).
-- Con completa = 0 (o sin evaluación) la historia clínica muestra "No se ha completado la evaluación".
CREATE TABLE IF NOT EXISTS tbEvaluacionClinica (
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
