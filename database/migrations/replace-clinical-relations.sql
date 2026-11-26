-- Destructive replacement migration. This file is intentionally not executed by the application.
-- It removes the former symptom/habit/emotion and consultation-detail tables without copying data.

SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS `evaluaciones_manifestaciones`;
DROP TABLE IF EXISTS `evaluaciones_elementos`;
DROP TABLE IF EXISTS `evaluaciones_diagnosticos`;
DROP TABLE IF EXISTS `evaluaciones`;
DROP TABLE IF EXISTS `detalles_emociones`;
DROP TABLE IF EXISTS `detalles_habitos`;
DROP TABLE IF EXISTS `detalles_sintomas`;
DROP TABLE IF EXISTS `detalles_diagnosticos`;
DROP TABLE IF EXISTS `detalle_emociones`;
DROP TABLE IF EXISTS `detalle_habitos`;
DROP TABLE IF EXISTS `detalle_sintomas`;
DROP TABLE IF EXISTS `detalle_diagnosticos`;
DROP TABLE IF EXISTS `diagnostico_manifestaciones`;
DROP TABLE IF EXISTS `diagnostico_elementos`;
DROP TABLE IF EXISTS `emociones`;
DROP TABLE IF EXISTS `habitos`;
DROP TABLE IF EXISTS `sintomas`;
DROP TABLE IF EXISTS `elementos_clinicos`;
DROP TABLE IF EXISTS `tipos`;

CREATE TABLE `manifestaciones` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `nombre` VARCHAR(255) NOT NULL,
  `fuente` VARCHAR(255) NULL,
  `estado` TINYINT NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `tipo` ENUM('sintomas', 'habitos', 'emociones') NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB;

CREATE TABLE `diagnostico_manifestaciones` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `sugerencia` TEXT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `diagnostico_id` BIGINT UNSIGNED NOT NULL,
  `manifestacion_id` BIGINT UNSIGNED NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `UQ_diagnostico_manifestacion` (`diagnostico_id`, `manifestacion_id`),
  KEY `IDX_diagnostico_manifestaciones_manifestacion_id` (`manifestacion_id`),
  CONSTRAINT `FK_diagnostico_manifestaciones_diagnostico`
    FOREIGN KEY (`diagnostico_id`) REFERENCES `diagnosticos` (`id`) ON DELETE CASCADE,
  CONSTRAINT `FK_diagnostico_manifestaciones_manifestacion`
    FOREIGN KEY (`manifestacion_id`) REFERENCES `manifestaciones` (`id`) ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE `evaluaciones` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `sugerencia` TEXT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `consulta_id` BIGINT UNSIGNED NOT NULL,
  `diagnostico_id` BIGINT UNSIGNED NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `UQ_evaluacion_consulta_diagnostico` (`consulta_id`, `diagnostico_id`),
  KEY `IDX_evaluaciones_diagnostico_id` (`diagnostico_id`),
  CONSTRAINT `FK_evaluaciones_consulta`
    FOREIGN KEY (`consulta_id`) REFERENCES `consultas` (`id`) ON DELETE CASCADE,
  CONSTRAINT `FK_evaluaciones_diagnostico`
    FOREIGN KEY (`diagnostico_id`) REFERENCES `diagnosticos` (`id`) ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE `evaluaciones_manifestaciones` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `observacion` TEXT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `evaluacion_id` BIGINT UNSIGNED NOT NULL,
  `diagnostico_manifestacion_id` BIGINT UNSIGNED NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `UQ_evaluacion_manifestacion` (`evaluacion_id`, `diagnostico_manifestacion_id`),
  KEY `IDX_evaluaciones_manifestaciones_diagnostico_manifestacion_id` (`diagnostico_manifestacion_id`),
  CONSTRAINT `FK_evaluaciones_manifestaciones_evaluacion`
    FOREIGN KEY (`evaluacion_id`) REFERENCES `evaluaciones` (`id`) ON DELETE CASCADE,
  CONSTRAINT `FK_evaluaciones_manifestaciones_diagnostico_manifestacion`
    FOREIGN KEY (`diagnostico_manifestacion_id`) REFERENCES `diagnostico_manifestaciones` (`id`) ON DELETE RESTRICT
) ENGINE=InnoDB;

SET FOREIGN_KEY_CHECKS = 1;
