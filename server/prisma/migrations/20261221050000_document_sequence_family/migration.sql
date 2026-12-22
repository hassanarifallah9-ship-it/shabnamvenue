CREATE TABLE `document_sequence_counters` (
  `id` VARCHAR(191) NOT NULL,
  `next_value` INTEGER NOT NULL,
  PRIMARY KEY (`id`)
);

INSERT INTO `document_sequence_counters` (`id`, `next_value`) VALUES ('booking', 2626);

ALTER TABLE `bookings`
  ADD COLUMN `document_seq` INTEGER NULL AFTER `reference`;

CREATE INDEX `bookings_document_seq_idx` ON `bookings`(`document_seq`);