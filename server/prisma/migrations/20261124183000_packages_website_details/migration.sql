-- AlterEnum
ALTER TABLE `enquiries` MODIFY `package_selection_type` ENUM('SILVER', 'GOLD', 'PLATINUM', 'SMALL_HALL', 'NOT_SURE', 'CUSTOM') NOT NULL;

-- AlterTable
ALTER TABLE `venue_packages` MODIFY `price_pence` INTEGER NULL;
