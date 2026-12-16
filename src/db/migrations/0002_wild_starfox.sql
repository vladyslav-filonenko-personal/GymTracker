CREATE TABLE `tracking_metrics` (
  `id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
  `name` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `tracking_metrics_name_unique` ON `tracking_metrics` (`name`);
--> statement-breakpoint
INSERT INTO `tracking_metrics` (`name`) VALUES ('reps'), ('time'), ('distance'), ('nothing');
--> statement-breakpoint
PRAGMA foreign_keys=OFF;
--> statement-breakpoint
CREATE TABLE `__new_exercises` (
  `id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
  `name` text NOT NULL,
  `discipline_id` integer NOT NULL,
  `equipment_id` integer NOT NULL,
  `tracking_metric_id` integer NOT NULL,
  `description` text,
  `created_at` integer NOT NULL,
  `updated_at` integer NOT NULL,
  FOREIGN KEY (`discipline_id`) REFERENCES `disciplines`(`id`),
  FOREIGN KEY (`equipment_id`) REFERENCES `equipment`(`id`),
  FOREIGN KEY (`tracking_metric_id`) REFERENCES `tracking_metrics`(`id`)
);
--> statement-breakpoint
INSERT INTO `__new_exercises` (`id`, `name`, `discipline_id`, `equipment_id`, `tracking_metric_id`, `description`, `created_at`, `updated_at`)
SELECT `id`, `name`, `discipline_id`, `equipment_id`,
  CASE `tracking_mode`
    WHEN 'time' THEN (SELECT `id` FROM `tracking_metrics` WHERE `name` = 'time')
    WHEN 'distance' THEN (SELECT `id` FROM `tracking_metrics` WHERE `name` = 'distance')
    WHEN 'nothing' THEN (SELECT `id` FROM `tracking_metrics` WHERE `name` = 'nothing')
    ELSE (SELECT `id` FROM `tracking_metrics` WHERE `name` = 'reps')
  END,
  `description`, `created_at`, `updated_at`
FROM `exercises`;
--> statement-breakpoint
DROP TABLE `exercises`;
--> statement-breakpoint
ALTER TABLE `__new_exercises` RENAME TO `exercises`;
--> statement-breakpoint
PRAGMA foreign_keys=ON;
