-- Migrate the current clinical-element schema without losing its records.
SET @drop_tipo_fk = (
  SELECT CONCAT(
    'ALTER TABLE `elementos_clinicos` DROP FOREIGN KEY `',
    CONSTRAINT_NAME,
    '`'
  )
  FROM information_schema.KEY_COLUMN_USAGE
  WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_NAME = 'elementos_clinicos'
    AND COLUMN_NAME = 'tipo_id'
    AND REFERENCED_TABLE_NAME = 'tipos'
  LIMIT 1
);
PREPARE drop_tipo_fk_stmt FROM @drop_tipo_fk;
EXECUTE drop_tipo_fk_stmt;
DEALLOCATE PREPARE drop_tipo_fk_stmt;

ALTER TABLE `elementos_clinicos`
  ADD COLUMN `tipo_migrado` ENUM('sintomas', 'habitos', 'emociones') NULL AFTER `estado`;

UPDATE `elementos_clinicos` AS elemento
JOIN `tipos` AS tipo ON tipo.id = elemento.tipo_id
SET elemento.tipo_migrado = LOWER(tipo.nombre);

ALTER TABLE `elementos_clinicos`
  MODIFY COLUMN `tipo_migrado` ENUM('sintomas', 'habitos', 'emociones') NOT NULL,
  DROP COLUMN `tipo_id`,
  CHANGE COLUMN `tipo_migrado` `tipo` ENUM('sintomas', 'habitos', 'emociones') NOT NULL;

RENAME TABLE `elementos_clinicos` TO `manifestaciones`;

SET @drop_manifestacion_fk = (
  SELECT CONCAT(
    'ALTER TABLE `diagnostico_elementos` DROP FOREIGN KEY `',
    CONSTRAINT_NAME,
    '`'
  )
  FROM information_schema.KEY_COLUMN_USAGE
  WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_NAME = 'diagnostico_elementos'
    AND COLUMN_NAME = 'elemento_clinico_id'
    AND REFERENCED_TABLE_NAME = 'manifestaciones'
  LIMIT 1
);
PREPARE drop_manifestacion_fk_stmt FROM @drop_manifestacion_fk;
EXECUTE drop_manifestacion_fk_stmt;
DEALLOCATE PREPARE drop_manifestacion_fk_stmt;

ALTER TABLE `diagnostico_elementos`
  DROP INDEX `UQ_diagnostico_elemento`,
  CHANGE COLUMN `elemento_clinico_id` `manifestacion_id` BIGINT UNSIGNED NOT NULL,
  ADD UNIQUE KEY `UQ_diagnostico_manifestacion` (`diagnostico_id`, `manifestacion_id`),
  ADD CONSTRAINT `FK_diagnostico_elementos_manifestacion`
    FOREIGN KEY (`manifestacion_id`) REFERENCES `manifestaciones` (`id`) ON DELETE RESTRICT;

RENAME TABLE `diagnostico_elementos` TO `diagnostico_manifestaciones`;

SET @drop_evaluacion_manifestacion_fk = (
  SELECT CONCAT(
    'ALTER TABLE `evaluaciones_elementos` DROP FOREIGN KEY `',
    CONSTRAINT_NAME,
    '`'
  )
  FROM information_schema.KEY_COLUMN_USAGE
  WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_NAME = 'evaluaciones_elementos'
    AND COLUMN_NAME = 'diagnostico_elemento_id'
    AND REFERENCED_TABLE_NAME = 'diagnostico_manifestaciones'
  LIMIT 1
);
PREPARE drop_evaluacion_manifestacion_fk_stmt FROM @drop_evaluacion_manifestacion_fk;
EXECUTE drop_evaluacion_manifestacion_fk_stmt;
DEALLOCATE PREPARE drop_evaluacion_manifestacion_fk_stmt;

ALTER TABLE `evaluaciones_elementos`
  CHANGE COLUMN `diagnostico_elemento_id` `diagnostico_manifestacion_id` BIGINT UNSIGNED NOT NULL,
  ADD CONSTRAINT `FK_evaluaciones_elementos_diagnostico_manifestacion`
    FOREIGN KEY (`diagnostico_manifestacion_id`)
    REFERENCES `diagnostico_manifestaciones` (`id`) ON DELETE RESTRICT;

ALTER TABLE `evaluaciones_elementos`
  DROP INDEX `UQ_evaluacion_elemento`,
  ADD UNIQUE KEY `UQ_evaluacion_manifestacion`
    (`evaluacion_diagnostico_id`, `diagnostico_manifestacion_id`);

RENAME TABLE `evaluaciones_elementos` TO `evaluaciones_manifestaciones`;

DROP TABLE `tipos`;
