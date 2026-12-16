CREATE TABLE `disciplines` (
  `id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
  `name` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `disciplines_name_unique` ON `disciplines` (`name`);
--> statement-breakpoint
CREATE TABLE `equipment` (
  `id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
  `name` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `equipment_name_unique` ON `equipment` (`name`);
--> statement-breakpoint
CREATE TABLE `muscles` (
  `id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
  `name` text NOT NULL,
  `parent_id` integer,
  FOREIGN KEY (`parent_id`) REFERENCES `muscles`(`id`)
);
--> statement-breakpoint
CREATE UNIQUE INDEX `muscles_name_unique` ON `muscles` (`name`);
--> statement-breakpoint
INSERT INTO `disciplines` (`name`)
SELECT DISTINCT CASE WHEN trim(`sport`) = '' THEN 'No discipline' ELSE `sport` END FROM `exercises`;
--> statement-breakpoint
INSERT OR IGNORE INTO `disciplines` (`name`) VALUES ('No discipline');
--> statement-breakpoint
INSERT INTO `equipment` (`name`)
SELECT DISTINCT CASE WHEN upper(trim(`equipment`)) = 'BODYWEIGHT' THEN 'No equipment' ELSE `equipment` END FROM `exercises`;
--> statement-breakpoint
INSERT OR IGNORE INTO `equipment` (`name`) VALUES ('No equipment');
--> statement-breakpoint
CREATE TEMP TABLE `legacy_exercise_muscles` AS
SELECT `exercises`.`id` AS `exercise_id`,
  CASE upper(trim(json_each.value))
    WHEN 'ARMS' THEN 'Arms'
    WHEN 'LEGS' THEN 'Legs'
    WHEN 'BACK' THEN 'Back'
    WHEN 'CORE' THEN 'Core'
    WHEN 'CHEST' THEN 'Chest'
    WHEN 'SHOULDERS' THEN 'Shoulders'
    WHEN 'NECK' THEN 'Neck'
    ELSE trim(json_each.value)
  END AS `name`
FROM `exercises`, json_each(`exercises`.`muscles`)
WHERE `exercises`.`muscles` IS NOT NULL;
--> statement-breakpoint
INSERT OR IGNORE INTO `muscles` (`name`)
SELECT DISTINCT `name` FROM `legacy_exercise_muscles`;
--> statement-breakpoint
ALTER TABLE `exercises` ADD `discipline_id` integer;
--> statement-breakpoint
ALTER TABLE `exercises` ADD `equipment_id` integer;
--> statement-breakpoint
ALTER TABLE `exercises` ADD `tracking_mode` text DEFAULT 'reps';
--> statement-breakpoint
UPDATE `exercises` SET `discipline_id` = (
  SELECT `id` FROM `disciplines` WHERE `disciplines`.`name` =
    CASE WHEN trim(`exercises`.`sport`) = '' THEN 'No discipline' ELSE `exercises`.`sport` END
);
--> statement-breakpoint
UPDATE `exercises` SET `equipment_id` = (
  SELECT `id` FROM `equipment` WHERE `equipment`.`name` =
    CASE WHEN upper(trim(`exercises`.`equipment`)) = 'BODYWEIGHT' THEN 'No equipment' ELSE `exercises`.`equipment` END
);
--> statement-breakpoint
CREATE TABLE `exercises_new` (
  `id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
  `name` text NOT NULL,
  `discipline_id` integer NOT NULL REFERENCES `disciplines`(`id`),
  `equipment_id` integer NOT NULL REFERENCES `equipment`(`id`),
  `tracking_mode` text DEFAULT 'reps' NOT NULL,
  `description` text,
  `created_at` integer NOT NULL,
  `updated_at` integer NOT NULL
);
--> statement-breakpoint
INSERT INTO `exercises_new` (`id`, `name`, `discipline_id`, `equipment_id`, `tracking_mode`, `description`, `created_at`, `updated_at`)
SELECT `id`, `name`, `discipline_id`, `equipment_id`, coalesce(`tracking_mode`, 'reps'), `description`, `created_at`, `updated_at`
FROM `exercises`;
--> statement-breakpoint
DROP TABLE `exercises`;
--> statement-breakpoint
ALTER TABLE `exercises_new` RENAME TO `exercises`;
--> statement-breakpoint
CREATE TABLE `exercise_muscles` (
  `exercise_id` integer NOT NULL,
  `muscle_id` integer NOT NULL,
  PRIMARY KEY(`exercise_id`, `muscle_id`),
  FOREIGN KEY (`exercise_id`) REFERENCES `exercises`(`id`) ON DELETE cascade,
  FOREIGN KEY (`muscle_id`) REFERENCES `muscles`(`id`) ON DELETE cascade
);
--> statement-breakpoint
INSERT OR IGNORE INTO `exercise_muscles` (`exercise_id`, `muscle_id`)
SELECT `legacy_exercise_muscles`.`exercise_id`, `muscles`.`id`
FROM `legacy_exercise_muscles` JOIN `muscles` ON `muscles`.`name` = `legacy_exercise_muscles`.`name`;
