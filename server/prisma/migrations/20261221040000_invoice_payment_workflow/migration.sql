-- Invoice status: add PARTIALLY_PAID; track event paid on invoice; auto flag
ALTER TABLE `invoices`
  MODIFY `status` ENUM('DRAFT', 'ISSUED', 'PARTIALLY_PAID', 'PAID', 'CANCELLED') NOT NULL DEFAULT 'ISSUED';

ALTER TABLE `invoices`
  ADD COLUMN `paid_amount_pence` INT NOT NULL DEFAULT 0 AFTER `amount_pence`,
  ADD COLUMN `is_auto_generated` BOOLEAN NOT NULL DEFAULT false AFTER `notes`;

-- Link payments to invoices; receipt numbers for PDFs
ALTER TABLE `payments`
  ADD COLUMN `receipt_number` VARCHAR(30) NULL AFTER `reference`,
  ADD COLUMN `invoice_id` VARCHAR(191) NULL AFTER `booking_id`;

CREATE UNIQUE INDEX `payments_receipt_number_key` ON `payments`(`receipt_number`);
CREATE INDEX `payments_invoice_id_idx` ON `payments`(`invoice_id`);

ALTER TABLE `payments`
  ADD CONSTRAINT `payments_invoice_id_fkey`
  FOREIGN KEY (`invoice_id`) REFERENCES `invoices`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;