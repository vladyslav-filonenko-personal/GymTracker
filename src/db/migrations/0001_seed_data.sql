INSERT INTO `disciplines` (`name`) VALUES
  ('Strength training'),
  ('Calisthenics'),
  ('Cardio'),
  ('Mobility / Stretching'),
  ('Other');
--> statement-breakpoint
INSERT INTO `equipment` (`name`) VALUES
  ('Barbell'),
  ('Dumbbell'),
  ('Kettlebell'),
  ('Weight Plate'),
  ('Smith Machine'),
  ('Cable Machine'),
  ('Chest Press Machine'),
  ('Pec Delt Machine'),
  ('Lat Pulldown Machine'),
  ('Seated Row Machine'),
  ('Leg Extension Machine'),
  ('Leg Curl Machine'),
  ('Leg Press Machine'),
  ('Glute Ham Raise Machine'),
  ('Adductor Machine'),
  ('Abductor Machine'),
  ('Treadmill'),
  ('Stationary Bike'),
  ('Resistance Bands'),
  ('TRX'),
  ('Jump Rope'),
  ('Medicine Ball'),
  ('Battle Ropes'),
  ('Weighted Vest'),
  ('Ab Wheel'),
  ('Stability Ball'),
  ('Other'),
  ('Bodyweight');
--> statement-breakpoint
INSERT INTO `tracking_metrics` (`name`) VALUES
  ('reps'),
  ('time'),
  ('distance');
--> statement-breakpoint
-- Main groups have no parent. The ids set the order of the muscle badges.
INSERT INTO `muscles` (`id`, `name`, `parent_id`) VALUES
  (1, 'Arms', NULL),
  (2, 'Biceps', 1),
  (3, 'Triceps', 1),
  (4, 'Forearms', 1),
  (5, 'Legs', NULL),
  (6, 'Quadriceps', 5),
  (7, 'Hamstrings', 5),
  (8, 'Glutes', 5),
  (9, 'Calves', 5),
  (10, 'Hip Flexors', 5),
  (11, 'Back', NULL),
  (12, 'Lats', 11),
  (13, 'Traps', 11),
  (14, 'Erector Spinae', 11),
  (15, 'Core', NULL),
  (16, 'Abdominals', 15),
  (17, 'Obliques', 15),
  (18, 'Transverse Abdominis', 15),
  (19, 'Chest', NULL),
  (20, 'Upper Chest', 19),
  (21, 'Lower Chest', 19),
  (22, 'Serratus Anterior', 19),
  (23, 'Shoulders', NULL),
  (24, 'Front Deltoids', 23),
  (25, 'Side Deltoids', 23),
  (26, 'Rear Deltoids', 23),
  (27, 'Full Body', NULL),
  (28, 'Neck', NULL),
  (29, 'Sternocleidomastoid', 28),
  (30, 'Splenius', 28);
--> statement-breakpoint
-- An unknown name gives NULL in a NOT NULL column, so a typo fails the migration instead of losing a row.
WITH `seed` (`name`, `discipline`, `equipment`, `tracking_metric`) AS (VALUES
  ('Barbell Bench Press', 'Strength training', 'Barbell', 'reps'),
  ('Incline Dumbbell Press', 'Strength training', 'Dumbbell', 'reps'),
  ('Push-Up', 'Calisthenics', 'Bodyweight', 'reps'),
  ('Barbell Back Squat', 'Strength training', 'Barbell', 'reps'),
  ('Leg Press', 'Strength training', 'Leg Press Machine', 'reps'),
  ('Bulgarian Split Squat', 'Strength training', 'Dumbbell', 'reps'),
  ('Conventional Deadlift', 'Strength training', 'Barbell', 'reps'),
  ('Romanian Deadlift', 'Strength training', 'Barbell', 'reps'),
  ('Leg Curl', 'Strength training', 'Leg Curl Machine', 'reps'),
  ('Pull-Up', 'Calisthenics', 'Bodyweight', 'reps'),
  ('Barbell Row', 'Strength training', 'Barbell', 'reps'),
  ('Lat Pulldown', 'Strength training', 'Cable Machine', 'reps'),
  ('Overhead Press', 'Strength training', 'Barbell', 'reps'),
  ('Dumbbell Lateral Raise', 'Strength training', 'Dumbbell', 'reps'),
  ('Cable Face Pull', 'Strength training', 'Cable Machine', 'reps'),
  ('Barbell Bicep Curl', 'Strength training', 'Barbell', 'reps'),
  ('Dumbbell Hammer Curl', 'Strength training', 'Dumbbell', 'reps'),
  ('Cable Overhead Tricep Extension', 'Strength training', 'Cable Machine', 'reps'),
  ('Tricep Rope Pushdown', 'Strength training', 'Cable Machine', 'reps'),
  ('Plank', 'Calisthenics', 'Bodyweight', 'time'),
  ('Hanging Knee Raise', 'Calisthenics', 'Bodyweight', 'reps'),
  ('Bear Crawl', 'Calisthenics', 'Bodyweight', 'distance'),
  ('Treadmill Run', 'Cardio', 'Treadmill', 'distance'),
  ('Outdoor Run', 'Cardio', 'Bodyweight', 'distance'),
  ('Stationary Cycling', 'Cardio', 'Stationary Bike', 'time'),
  ('Jump Rope', 'Cardio', 'Jump Rope', 'time'),
  ('Burpee', 'Cardio', 'Bodyweight', 'reps'),
  ('Hip Flexor Stretch', 'Mobility / Stretching', 'Bodyweight', 'time'),
  ('Standing Hamstring Stretch', 'Mobility / Stretching', 'Bodyweight', 'time'),
  ('World''s Greatest Stretch', 'Mobility / Stretching', 'Bodyweight', 'reps'),
  ('Farmer''s Carry', 'Other', 'Kettlebell', 'distance')
)
INSERT INTO `exercises` (`name`, `discipline_id`, `equipment_id`, `tracking_metric_id`, `description`, `created_at`, `updated_at`)
SELECT `name`,
  (SELECT `id` FROM `disciplines` WHERE `disciplines`.`name` = `seed`.`discipline`),
  (SELECT `id` FROM `equipment` WHERE `equipment`.`name` = `seed`.`equipment`),
  (SELECT `id` FROM `tracking_metrics` WHERE `tracking_metrics`.`name` = `seed`.`tracking_metric`),
  '', CAST(strftime('%s', 'now') AS integer) * 1000, CAST(strftime('%s', 'now') AS integer) * 1000
FROM `seed`;
--> statement-breakpoint
WITH `seed` (`exercise`, `muscle`) AS (VALUES
  ('Barbell Bench Press', 'Triceps'),
  ('Barbell Bench Press', 'Chest'),
  ('Incline Dumbbell Press', 'Upper Chest'),
  ('Incline Dumbbell Press', 'Front Deltoids'),
  ('Push-Up', 'Triceps'),
  ('Push-Up', 'Abdominals'),
  ('Push-Up', 'Chest'),
  ('Barbell Back Squat', 'Quadriceps'),
  ('Barbell Back Squat', 'Glutes'),
  ('Leg Press', 'Quadriceps'),
  ('Leg Press', 'Glutes'),
  ('Bulgarian Split Squat', 'Quadriceps'),
  ('Bulgarian Split Squat', 'Glutes'),
  ('Conventional Deadlift', 'Hamstrings'),
  ('Conventional Deadlift', 'Glutes'),
  ('Conventional Deadlift', 'Erector Spinae'),
  ('Romanian Deadlift', 'Hamstrings'),
  ('Romanian Deadlift', 'Glutes'),
  ('Leg Curl', 'Hamstrings'),
  ('Pull-Up', 'Biceps'),
  ('Pull-Up', 'Lats'),
  ('Barbell Row', 'Biceps'),
  ('Barbell Row', 'Lats'),
  ('Lat Pulldown', 'Biceps'),
  ('Lat Pulldown', 'Lats'),
  ('Overhead Press', 'Triceps'),
  ('Overhead Press', 'Front Deltoids'),
  ('Dumbbell Lateral Raise', 'Side Deltoids'),
  ('Cable Face Pull', 'Traps'),
  ('Cable Face Pull', 'Rear Deltoids'),
  ('Barbell Bicep Curl', 'Biceps'),
  ('Dumbbell Hammer Curl', 'Biceps'),
  ('Dumbbell Hammer Curl', 'Forearms'),
  ('Cable Overhead Tricep Extension', 'Triceps'),
  ('Tricep Rope Pushdown', 'Triceps'),
  ('Plank', 'Abdominals'),
  ('Hanging Knee Raise', 'Hip Flexors'),
  ('Hanging Knee Raise', 'Abdominals'),
  ('Bear Crawl', 'Full Body'),
  ('Treadmill Run', 'Quadriceps'),
  ('Treadmill Run', 'Hamstrings'),
  ('Treadmill Run', 'Calves'),
  ('Outdoor Run', 'Quadriceps'),
  ('Outdoor Run', 'Hamstrings'),
  ('Outdoor Run', 'Calves'),
  ('Stationary Cycling', 'Quadriceps'),
  ('Stationary Cycling', 'Calves'),
  ('Jump Rope', 'Forearms'),
  ('Jump Rope', 'Calves'),
  ('Burpee', 'Full Body'),
  ('Hip Flexor Stretch', 'Hip Flexors'),
  ('Standing Hamstring Stretch', 'Hamstrings'),
  ('World''s Greatest Stretch', 'Full Body'),
  ('Farmer''s Carry', 'Full Body')
)
INSERT INTO `exercise_muscles` (`exercise_id`, `muscle_id`)
SELECT
  (SELECT `id` FROM `exercises` WHERE `exercises`.`name` = `seed`.`exercise`),
  (SELECT `id` FROM `muscles` WHERE `muscles`.`name` = `seed`.`muscle`)
FROM `seed`;
--> statement-breakpoint
INSERT INTO `workouts` (`name`, `created_at`, `updated_at`) VALUES
  ('Push Day', CAST(strftime('%s', 'now') AS integer) * 1000, CAST(strftime('%s', 'now') AS integer) * 1000),
  ('Pull Day', CAST(strftime('%s', 'now') AS integer) * 1000, CAST(strftime('%s', 'now') AS integer) * 1000),
  ('Leg Day', CAST(strftime('%s', 'now') AS integer) * 1000, CAST(strftime('%s', 'now') AS integer) * 1000);
--> statement-breakpoint
WITH `seed` (`workout`, `order`, `exercise`) AS (VALUES
  ('Push Day', 0, 'Barbell Bench Press'),
  ('Push Day', 1, 'Incline Dumbbell Press'),
  ('Push Day', 2, 'Overhead Press'),
  ('Push Day', 3, 'Dumbbell Lateral Raise'),
  ('Push Day', 4, 'Tricep Rope Pushdown'),
  ('Pull Day', 0, 'Pull-Up'),
  ('Pull Day', 1, 'Barbell Row'),
  ('Pull Day', 2, 'Lat Pulldown'),
  ('Pull Day', 3, 'Cable Face Pull'),
  ('Pull Day', 4, 'Barbell Bicep Curl'),
  ('Leg Day', 0, 'Barbell Back Squat'),
  ('Leg Day', 1, 'Romanian Deadlift'),
  ('Leg Day', 2, 'Leg Press'),
  ('Leg Day', 3, 'Leg Curl')
)
INSERT INTO `workout_exercises` (`order`, `exercise_id`, `workout_id`)
SELECT `order`,
  (SELECT `id` FROM `exercises` WHERE `exercises`.`name` = `seed`.`exercise`),
  (SELECT `id` FROM `workouts` WHERE `workouts`.`name` = `seed`.`workout`)
FROM `seed`;
--> statement-breakpoint
-- Three sets per exercise. Weight is in kilograms (NULL = bodyweight), rest time in seconds.
WITH `weights` (`exercise`, `weight`) AS (VALUES
  ('Barbell Bench Press', 40),
  ('Incline Dumbbell Press', 14),
  ('Overhead Press', 25),
  ('Dumbbell Lateral Raise', 6),
  ('Tricep Rope Pushdown', 15),
  ('Pull-Up', NULL),
  ('Barbell Row', 40),
  ('Lat Pulldown', 40),
  ('Cable Face Pull', 15),
  ('Barbell Bicep Curl', 20),
  ('Barbell Back Squat', 50),
  ('Romanian Deadlift', 50),
  ('Leg Press', 80),
  ('Leg Curl', 25)
),
`sets` (`order`, `rest_time`) AS (VALUES (0, 90), (1, 90), (2, 180))
INSERT INTO `workout_exercise_sets` (`order`, `rest_time`, `weight`, `workout_exercise_id`)
SELECT `sets`.`order`, `sets`.`rest_time`, `weights`.`weight`, `workout_exercises`.`id`
FROM `workout_exercises`
JOIN `exercises` ON `exercises`.`id` = `workout_exercises`.`exercise_id`
JOIN `weights` ON `weights`.`exercise` = `exercises`.`name`
CROSS JOIN `sets`
ORDER BY `workout_exercises`.`id`, `sets`.`order`;
