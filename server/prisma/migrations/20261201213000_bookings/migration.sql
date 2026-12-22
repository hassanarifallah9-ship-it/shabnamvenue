-- CreateTable
CREATE TABLE `bookings` (
    `id` VARCHAR(191) NOT NULL,
    `reference` VARCHAR(30) NOT NULL,
    `status` ENUM('PROVISIONAL', 'CONFIRMED', 'CANCELLED', 'COMPLETED') NOT NULL DEFAULT 'PROVISIONAL',
    `customer_id` VARCHAR(191) NOT NULL,
    `enquiry_id` VARCHAR(191) NULL,
    `venue_package_id` VARCHAR(191) NOT NULL,
    `catering_package_id` VARCHAR(191) NULL,
    `event_type` VARCHAR(50) NOT NULL,
    `event_date` DATE NOT NULL,
    `event_time_slot` ENUM('MORNING', 'EVENING') NOT NULL,
    `guest_count` INTEGER NOT NULL,
    `ethnicity` VARCHAR(100) NOT NULL,
    `music_required` BOOLEAN NOT NULL,
    `staff_preference` ENUM('MALE_AND_FEMALE', 'MALE_ONLY', 'FEMALE_ONLY') NOT NULL,
    `extra_rooms` INTEGER NOT NULL DEFAULT 0,
    `extra_security` INTEGER NOT NULL DEFAULT 0,
    `total_amount_pence` INTEGER NOT NULL,
    `deposit_amount_pence` INTEGER NOT NULL,
    `notes_internal` TEXT NULL,
    `created_by_user_id` VARCHAR(191) NULL,
    `provisional_expires_at` DATETIME(3) NULL,
    `confirmed_at` DATETIME(3) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `bookings_reference_key`(`reference`),
    INDEX `bookings_status_idx`(`status`),
    INDEX `bookings_event_date_idx`(`event_date`),
    INDEX `bookings_customer_id_idx`(`customer_id`),
    INDEX `bookings_created_at_idx`(`created_at`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `booking_food_selections` (
    `id` VARCHAR(191) NOT NULL,
    `booking_id` VARCHAR(191) NOT NULL,
    `menu_item_id` VARCHAR(191) NOT NULL,
    `course` ENUM('CANAPE', 'STARTER', 'PREMIUM_STARTER', 'MAIN', 'PREMIUM_MAIN', 'DESSERT') NOT NULL,

    INDEX `booking_food_selections_menu_item_id_idx`(`menu_item_id`),
    INDEX `booking_food_selections_booking_id_course_idx`(`booking_id`, `course`),
    UNIQUE INDEX `booking_food_selections_booking_id_menu_item_id_key`(`booking_id`, `menu_item_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `bookings` ADD CONSTRAINT `bookings_customer_id_fkey` FOREIGN KEY (`customer_id`) REFERENCES `customers`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `bookings` ADD CONSTRAINT `bookings_enquiry_id_fkey` FOREIGN KEY (`enquiry_id`) REFERENCES `enquiries`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `bookings` ADD CONSTRAINT `bookings_venue_package_id_fkey` FOREIGN KEY (`venue_package_id`) REFERENCES `venue_packages`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `bookings` ADD CONSTRAINT `bookings_catering_package_id_fkey` FOREIGN KEY (`catering_package_id`) REFERENCES `catering_packages`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `bookings` ADD CONSTRAINT `bookings_created_by_user_id_fkey` FOREIGN KEY (`created_by_user_id`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `booking_food_selections` ADD CONSTRAINT `booking_food_selections_booking_id_fkey` FOREIGN KEY (`booking_id`) REFERENCES `bookings`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `booking_food_selections` ADD CONSTRAINT `booking_food_selections_menu_item_id_fkey` FOREIGN KEY (`menu_item_id`) REFERENCES `menu_items`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
