-- Link-only customer model: contact fields live on customers, not enquiries.

-- Backfill any missing customer links by email
UPDATE `enquiries` e
INNER JOIN `customers` c ON LOWER(c.`email`) = LOWER(e.`email`)
SET e.`customer_id` = c.`id`
WHERE e.`customer_id` IS NULL;

-- Drop FK so we can change nullability / recreate with RESTRICT
ALTER TABLE `enquiries` DROP FOREIGN KEY `enquiries_customer_id_fkey`;

DROP INDEX `enquiries_email_idx` ON `enquiries`;

ALTER TABLE `enquiries`
  DROP COLUMN `full_name`,
  DROP COLUMN `email`,
  DROP COLUMN `phone`,
  DROP COLUMN `alt_phone`,
  DROP COLUMN `address`;

ALTER TABLE `enquiries` MODIFY `customer_id` VARCHAR(191) NOT NULL;

ALTER TABLE `enquiries`
  ADD CONSTRAINT `enquiries_customer_id_fkey`
  FOREIGN KEY (`customer_id`) REFERENCES `customers`(`id`)
  ON DELETE RESTRICT ON UPDATE CASCADE;
