-- Enquiry is complete information (including contact snapshot).
-- Real linked Customer is for booking time — customer_id stays optional.

ALTER TABLE `enquiries` DROP FOREIGN KEY `enquiries_customer_id_fkey`;

ALTER TABLE `enquiries` MODIFY `customer_id` VARCHAR(191) NULL;

ALTER TABLE `enquiries`
  ADD COLUMN `full_name` VARCHAR(200) NOT NULL DEFAULT '',
  ADD COLUMN `email` VARCHAR(255) NOT NULL DEFAULT '',
  ADD COLUMN `phone` VARCHAR(30) NOT NULL DEFAULT '',
  ADD COLUMN `alt_phone` VARCHAR(30) NULL,
  ADD COLUMN `address` VARCHAR(500) NULL;

-- Backfill snapshot from linked customer where possible
UPDATE `enquiries` e
INNER JOIN `customers` c ON c.`id` = e.`customer_id`
SET
  e.`full_name` = TRIM(CONCAT(c.`first_name`, ' ', c.`last_name`)),
  e.`email` = c.`email`,
  e.`phone` = COALESCE(c.`phone`, ''),
  e.`alt_phone` = c.`alt_phone`,
  e.`address` = c.`address_line1`;

ALTER TABLE `enquiries` ALTER COLUMN `full_name` DROP DEFAULT;
ALTER TABLE `enquiries` ALTER COLUMN `email` DROP DEFAULT;
ALTER TABLE `enquiries` ALTER COLUMN `phone` DROP DEFAULT;

CREATE INDEX `enquiries_email_idx` ON `enquiries`(`email`);

ALTER TABLE `enquiries`
  ADD CONSTRAINT `enquiries_customer_id_fkey`
  FOREIGN KEY (`customer_id`) REFERENCES `customers`(`id`)
  ON DELETE SET NULL ON UPDATE CASCADE;
