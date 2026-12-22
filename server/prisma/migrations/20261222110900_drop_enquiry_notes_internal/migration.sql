-- Remove admin-only internal notes from enquiries (no longer used).
ALTER TABLE `enquiries` DROP COLUMN `notes_internal`;