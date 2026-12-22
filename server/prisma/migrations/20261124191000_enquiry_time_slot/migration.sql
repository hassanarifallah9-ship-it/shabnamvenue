-- CreateEnum
ALTER TABLE `enquiries` ADD COLUMN `event_time_slot` ENUM('MORNING', 'EVENING') NOT NULL DEFAULT 'EVENING';
