-- Drop the year segment from stored document numbers:
-- BK-2026-2628 -> BK-2628
-- INV-2026-2628 -> INV-2628
-- PAY-2026-2628-01 -> PAY-2628-01
-- RCP-2026-2628-01 -> RCP-2628-01

UPDATE `bookings`
SET `reference` = CONCAT('BK-', SUBSTRING_INDEX(`reference`, '-', -1))
WHERE `reference` REGEXP '^BK-[0-9]{4}-[0-9]+$';

UPDATE `invoices`
SET `invoice_number` = CONCAT('INV-', SUBSTRING_INDEX(`invoice_number`, '-', -1))
WHERE `invoice_number` REGEXP '^INV-[0-9]{4}-[0-9]+$';

UPDATE `payments`
SET `reference` = CONCAT('PAY-', SUBSTRING_INDEX(`reference`, '-', -2))
WHERE `reference` REGEXP '^PAY-[0-9]{4}-[0-9]+-[0-9]{2}$';

UPDATE `payments`
SET `receipt_number` = CONCAT('RCP-', SUBSTRING_INDEX(`receipt_number`, '-', -2))
WHERE `receipt_number` IS NOT NULL
  AND `receipt_number` REGEXP '^RCP-[0-9]{4}-[0-9]+-[0-9]{2}$';
