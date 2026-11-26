-- This query must return no rows before applying the migration. Manually map plans
-- from consultations with zero or multiple evaluation records.
SELECT `plan`.`id`, `plan`.`consulta_id`, COUNT(`evaluacion`.`id`) AS `evaluaciones`
FROM `planes` AS `plan`
LEFT JOIN `evaluaciones_diagnosticos` AS `evaluacion`
  ON `evaluacion`.`consulta_id` = `plan`.`consulta_id`
GROUP BY `plan`.`id`, `plan`.`consulta_id`
HAVING COUNT(`evaluacion`.`id`) <> 1;

ALTER TABLE `planes`
  ADD COLUMN `evaluacion_diagnostico_id` BIGINT UNSIGNED NULL,
  ADD COLUMN `notas` TEXT NULL,
  ADD COLUMN `seguimiento` JSON NULL;

UPDATE `planes` AS `plan`
JOIN (
  SELECT `consulta_id`, MIN(`id`) AS `id`
  FROM `evaluaciones_diagnosticos`
  GROUP BY `consulta_id`
  HAVING COUNT(*) = 1
) AS `evaluacion` ON `evaluacion`.`consulta_id` = `plan`.`consulta_id`
SET `plan`.`evaluacion_diagnostico_id` = `evaluacion`.`id`;

CREATE TABLE `recomendaciones` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `tipo` ENUM('alimentacion', 'ejercicio', 'remedio', 'descanso') NOT NULL,
  `titulo` VARCHAR(180) NOT NULL,
  `contenido` JSON NOT NULL,
  `plan_id` BIGINT UNSIGNED NOT NULL,
  PRIMARY KEY (`id`),
  KEY `IDX_recomendaciones_plan_id` (`plan_id`),
  CONSTRAINT `FK_recomendaciones_plan`
    FOREIGN KEY (`plan_id`) REFERENCES `planes` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO `recomendaciones` (`tipo`, `titulo`, `contenido`, `plan_id`)
SELECT 'alimentacion', 'Alimentación',
       JSON_EXTRACT(`recomendacion`, '$.alimentacion'), `id`
FROM `planes`
WHERE JSON_TYPE(JSON_EXTRACT(`recomendacion`, '$.alimentacion')) = 'OBJECT';

INSERT INTO `recomendaciones` (`tipo`, `titulo`, `contenido`, `plan_id`)
SELECT 'ejercicio', 'Ejercicios',
       JSON_EXTRACT(`recomendacion`, '$.ejercicios'), `id`
FROM `planes`
WHERE JSON_TYPE(JSON_EXTRACT(`recomendacion`, '$.ejercicios')) = 'OBJECT';

INSERT INTO `recomendaciones` (`tipo`, `titulo`, `contenido`, `plan_id`)
SELECT 'remedio', 'Remedios',
       JSON_EXTRACT(`recomendacion`, '$.remedios'), `id`
FROM `planes`
WHERE JSON_TYPE(JSON_EXTRACT(`recomendacion`, '$.remedios')) = 'OBJECT';

INSERT INTO `recomendaciones` (`tipo`, `titulo`, `contenido`, `plan_id`)
SELECT 'descanso', 'Descanso',
       JSON_EXTRACT(`recomendacion`, '$.descanso'), `id`
FROM `planes`
WHERE JSON_TYPE(JSON_EXTRACT(`recomendacion`, '$.descanso')) = 'OBJECT';

UPDATE `planes`
SET `notas` = COALESCE(
      JSON_UNQUOTE(JSON_EXTRACT(`recomendacion`, '$.notas')),
      ''
    ),
    `seguimiento` = COALESCE(
      JSON_EXTRACT(`recomendacion`, '$.seguimiento'),
      JSON_OBJECT()
    );

ALTER TABLE `planes`
  MODIFY COLUMN `evaluacion_diagnostico_id` BIGINT UNSIGNED NOT NULL,
  MODIFY COLUMN `notas` TEXT NOT NULL,
  MODIFY COLUMN `seguimiento` JSON NOT NULL,
  ADD UNIQUE KEY `UQ_planes_evaluacion_diagnostico_id` (`evaluacion_diagnostico_id`),
  ADD CONSTRAINT `FK_planes_evaluacion_diagnostico`
    FOREIGN KEY (`evaluacion_diagnostico_id`)
    REFERENCES `evaluaciones_diagnosticos` (`id`) ON DELETE CASCADE;

SET @drop_plane_consulta_fk = (
  SELECT CONCAT('ALTER TABLE `planes` DROP FOREIGN KEY `', `CONSTRAINT_NAME`, '`')
  FROM `information_schema`.`KEY_COLUMN_USAGE`
  WHERE `CONSTRAINT_SCHEMA` = DATABASE()
    AND `TABLE_NAME` = 'planes'
    AND `COLUMN_NAME` = 'consulta_id'
    AND `REFERENCED_TABLE_NAME` = 'consultas'
  LIMIT 1
);
SET @drop_plane_consulta_fk = COALESCE(@drop_plane_consulta_fk, 'SELECT 1');
PREPARE `drop_plane_consulta_fk_stmt` FROM @drop_plane_consulta_fk;
EXECUTE `drop_plane_consulta_fk_stmt`;
DEALLOCATE PREPARE `drop_plane_consulta_fk_stmt`;

SET @drop_plane_consulta_unique = (
  SELECT CONCAT('ALTER TABLE `planes` DROP INDEX `', `INDEX_NAME`, '`')
  FROM `information_schema`.`STATISTICS`
  WHERE `TABLE_SCHEMA` = DATABASE()
    AND `TABLE_NAME` = 'planes'
    AND `COLUMN_NAME` = 'consulta_id'
    AND `NON_UNIQUE` = 0
    AND `INDEX_NAME` <> 'PRIMARY'
  LIMIT 1
);
SET @drop_plane_consulta_unique = COALESCE(@drop_plane_consulta_unique, 'SELECT 1');
PREPARE `drop_plane_consulta_unique_stmt` FROM @drop_plane_consulta_unique;
EXECUTE `drop_plane_consulta_unique_stmt`;
DEALLOCATE PREPARE `drop_plane_consulta_unique_stmt`;

ALTER TABLE `planes`
  DROP COLUMN `consulta_id`;
