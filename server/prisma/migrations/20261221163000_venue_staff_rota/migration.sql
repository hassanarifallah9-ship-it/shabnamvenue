-- CreateTable
CREATE TABLE `venue_staff` (
    `id` VARCHAR(191) NOT NULL,
    `name` VARCHAR(200) NOT NULL,
    `email` VARCHAR(255) NOT NULL,
    `phone` VARCHAR(30) NULL,
    `default_role` ENUM('WAITER', 'CHEF', 'KITCHEN_STAFF', 'SECURITY', 'EVENT_MANAGER') NOT NULL,
    `is_active` BOOLEAN NOT NULL DEFAULT true,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `venue_staff_email_key`(`email`),
    INDEX `venue_staff_is_active_idx`(`is_active`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `staff_rota_assignments` (
    `id` VARCHAR(191) NOT NULL,
    `staff_id` VARCHAR(191) NOT NULL,
    `booking_id` VARCHAR(191) NOT NULL,
    `duty_role` ENUM('WAITER', 'CHEF', 'KITCHEN_STAFF', 'SECURITY', 'EVENT_MANAGER') NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `staff_rota_assignments_staff_id_idx`(`staff_id`),
    INDEX `staff_rota_assignments_booking_id_idx`(`booking_id`),
    UNIQUE INDEX `staff_rota_assignments_staff_id_booking_id_key`(`staff_id`, `booking_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `staff_rota_assignments` ADD CONSTRAINT `staff_rota_assignments_staff_id_fkey` FOREIGN KEY (`staff_id`) REFERENCES `venue_staff`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `staff_rota_assignments` ADD CONSTRAINT `staff_rota_assignments_booking_id_fkey` FOREIGN KEY (`booking_id`) REFERENCES `bookings`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;