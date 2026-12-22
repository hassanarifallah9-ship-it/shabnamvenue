ALTER TABLE `bookings`
  ADD COLUMN `payment_ledger_opened_at` DATETIME(3) NULL AFTER `confirmed_at`;