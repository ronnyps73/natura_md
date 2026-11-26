-- Rename diagnostic evaluations and their dependent relation columns without data loss.
RENAME TABLE `evaluaciones_diagnosticos` TO `evaluaciones`;

ALTER TABLE `evaluaciones`
  DROP INDEX `UQ_evaluacion_diagnostico_consulta_diagnostico`,
  ADD UNIQUE KEY `UQ_evaluacion_consulta_diagnostico` (`consulta_id`, `diagnostico_id`);

SET @drop_eval_manifestacion_fk = (
  SELECT CONCAT(
    'ALTER TABLE `evaluaciones_manifestaciones` DROP FOREIGN KEY `',
    CONSTRAINT_NAME,
    '`'
  )
  FROM information_schema.KEY_COLUMN_USAGE
  WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_NAME = 'evaluaciones_manifestaciones'
    AND COLUMN_NAME = 'evaluacion_diagnostico_id'
    AND REFERENCED_TABLE_NAME = 'evaluaciones'
  LIMIT 1
);
SET @drop_eval_manifestacion_fk = COALESCE(@drop_eval_manifestacion_fk, 'SELECT 1');
PREPARE drop_eval_manifestacion_fk_stmt FROM @drop_eval_manifestacion_fk;
EXECUTE drop_eval_manifestacion_fk_stmt;
DEALLOCATE PREPARE drop_eval_manifestacion_fk_stmt;

SET @drop_plane_eval_fk = (
  SELECT CONCAT(
    'ALTER TABLE `planes` DROP FOREIGN KEY `',
    CONSTRAINT_NAME,
    '`'
  )
  FROM information_schema.KEY_COLUMN_USAGE
  WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_NAME = 'planes'
    AND COLUMN_NAME = 'evaluacion_diagnostico_id'
    AND REFERENCED_TABLE_NAME = 'evaluaciones'
  LIMIT 1
);
SET @drop_plane_eval_fk = COALESCE(@drop_plane_eval_fk, 'SELECT 1');
PREPARE drop_plane_eval_fk_stmt FROM @drop_plane_eval_fk;
EXECUTE drop_plane_eval_fk_stmt;
DEALLOCATE PREPARE drop_plane_eval_fk_stmt;

SET @drop_laboratorio_eval_fk = (
  SELECT CONCAT(
    'ALTER TABLE `laboratorios` DROP FOREIGN KEY `',
    CONSTRAINT_NAME,
    '`'
  )
  FROM information_schema.KEY_COLUMN_USAGE
  WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_NAME = 'laboratorios'
    AND COLUMN_NAME = 'evaluacion_diagnostico_id'
    AND REFERENCED_TABLE_NAME = 'evaluaciones'
  LIMIT 1
);
SET @drop_laboratorio_eval_fk = COALESCE(@drop_laboratorio_eval_fk, 'SELECT 1');
PREPARE drop_laboratorio_eval_fk_stmt FROM @drop_laboratorio_eval_fk;
EXECUTE drop_laboratorio_eval_fk_stmt;
DEALLOCATE PREPARE drop_laboratorio_eval_fk_stmt;

ALTER TABLE `evaluaciones_manifestaciones`
  CHANGE COLUMN `evaluacion_diagnostico_id` `evaluacion_id` BIGINT UNSIGNED NOT NULL,
  ADD CONSTRAINT `FK_evaluaciones_manifestaciones_evaluacion`
    FOREIGN KEY (`evaluacion_id`) REFERENCES `evaluaciones` (`id`) ON DELETE CASCADE;

ALTER TABLE `planes`
  DROP INDEX `UQ_planes_evaluacion_diagnostico_id`,
  CHANGE COLUMN `evaluacion_diagnostico_id` `evaluacion_id` BIGINT UNSIGNED NOT NULL,
  ADD UNIQUE KEY `UQ_planes_evaluacion_id` (`evaluacion_id`),
  ADD CONSTRAINT `FK_planes_evaluacion`
    FOREIGN KEY (`evaluacion_id`) REFERENCES `evaluaciones` (`id`) ON DELETE CASCADE;

ALTER TABLE `laboratorios`
  CHANGE COLUMN `evaluacion_diagnostico_id` `evaluacion_id` BIGINT UNSIGNED NOT NULL,
  ADD CONSTRAINT `FK_laboratorios_evaluacion`
    FOREIGN KEY (`evaluacion_id`) REFERENCES `evaluaciones` (`id`) ON DELETE CASCADE;
