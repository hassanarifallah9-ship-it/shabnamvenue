-- AlterTable
ALTER TABLE `customers` ADD COLUMN `alt_phone` VARCHAR(30) NULL;

-- CreateTable
CREATE TABLE `venue_packages` (
    `id` VARCHAR(191) NOT NULL,
    `code` VARCHAR(50) NOT NULL,
    `name` VARCHAR(100) NOT NULL,
    `slug` VARCHAR(100) NOT NULL,
    `tagline` VARCHAR(255) NULL,
    `description` TEXT NULL,
    `price_pence` INTEGER NOT NULL,
    `currency` VARCHAR(3) NOT NULL DEFAULT 'GBP',
    `capacity_min` INTEGER NOT NULL DEFAULT 1,
    `capacity_max` INTEGER NOT NULL,
    `sort_order` INTEGER NOT NULL DEFAULT 0,
    `is_active` BOOLEAN NOT NULL DEFAULT true,
    `is_featured` BOOLEAN NOT NULL DEFAULT false,
    `image_path` VARCHAR(500) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `venue_packages_code_key`(`code`),
    UNIQUE INDEX `venue_packages_slug_key`(`slug`),
    INDEX `venue_packages_is_active_sort_order_idx`(`is_active`, `sort_order`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `venue_package_inclusions` (
    `id` VARCHAR(191) NOT NULL,
    `package_id` VARCHAR(191) NOT NULL,
    `label` VARCHAR(255) NOT NULL,
    `is_included` BOOLEAN NOT NULL DEFAULT true,
    `sort_order` INTEGER NOT NULL DEFAULT 0,

    INDEX `venue_package_inclusions_package_id_sort_order_idx`(`package_id`, `sort_order`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `catering_packages` (
    `id` VARCHAR(191) NOT NULL,
    `code` VARCHAR(50) NOT NULL,
    `name` VARCHAR(100) NOT NULL,
    `slug` VARCHAR(100) NOT NULL,
    `description` TEXT NULL,
    `price_pence` INTEGER NOT NULL,
    `currency` VARCHAR(3) NOT NULL DEFAULT 'GBP',
    `sort_order` INTEGER NOT NULL DEFAULT 0,
    `is_active` BOOLEAN NOT NULL DEFAULT true,
    `image_path` VARCHAR(500) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `catering_packages_code_key`(`code`),
    UNIQUE INDEX `catering_packages_slug_key`(`slug`),
    INDEX `catering_packages_is_active_sort_order_idx`(`is_active`, `sort_order`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `menu_categories` (
    `id` VARCHAR(191) NOT NULL,
    `name` VARCHAR(100) NOT NULL,
    `slug` VARCHAR(100) NOT NULL,
    `description` TEXT NULL,
    `sort_order` INTEGER NOT NULL DEFAULT 0,
    `is_active` BOOLEAN NOT NULL DEFAULT true,
    `image_path` VARCHAR(500) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `menu_categories_slug_key`(`slug`),
    INDEX `menu_categories_is_active_sort_order_idx`(`is_active`, `sort_order`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `menu_items` (
    `id` VARCHAR(191) NOT NULL,
    `category_id` VARCHAR(191) NOT NULL,
    `name` VARCHAR(150) NOT NULL,
    `description` TEXT NULL,
    `is_vegetarian` BOOLEAN NOT NULL DEFAULT false,
    `is_vegan` BOOLEAN NOT NULL DEFAULT false,
    `sort_order` INTEGER NOT NULL DEFAULT 0,
    `is_active` BOOLEAN NOT NULL DEFAULT true,
    `image_path` VARCHAR(500) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `menu_items_category_id_sort_order_idx`(`category_id`, `sort_order`),
    INDEX `menu_items_is_active_idx`(`is_active`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `facility_services` (
    `id` VARCHAR(191) NOT NULL,
    `code` VARCHAR(50) NOT NULL,
    `name` VARCHAR(150) NOT NULL,
    `description` TEXT NULL,
    `allows_quantity` BOOLEAN NOT NULL DEFAULT false,
    `quantity_label` VARCHAR(100) NULL,
    `sort_order` INTEGER NOT NULL DEFAULT 0,
    `is_active` BOOLEAN NOT NULL DEFAULT true,
    `is_optional` BOOLEAN NOT NULL DEFAULT true,
    `price_pence` INTEGER NULL,
    `currency` VARCHAR(3) NOT NULL DEFAULT 'GBP',
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `facility_services_code_key`(`code`),
    INDEX `facility_services_is_active_sort_order_idx`(`is_active`, `sort_order`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `enquiries` (
    `id` VARCHAR(191) NOT NULL,
    `reference` VARCHAR(30) NOT NULL,
    `status` ENUM('NEW', 'IN_REVIEW', 'CONTACTED', 'QUOTED', 'CLOSED', 'CONVERTED') NOT NULL DEFAULT 'NEW',
    `customer_id` VARCHAR(191) NULL,
    `event_type` VARCHAR(50) NOT NULL,
    `event_date` DATE NOT NULL,
    `event_start_time` VARCHAR(10) NOT NULL,
    `event_end_time` VARCHAR(10) NOT NULL,
    `expected_guests` INTEGER NOT NULL,
    `event_duration_hours` DECIMAL(4, 1) NULL,
    `event_description` TEXT NULL,
    `full_name` VARCHAR(200) NOT NULL,
    `email` VARCHAR(255) NOT NULL,
    `phone` VARCHAR(30) NOT NULL,
    `alt_phone` VARCHAR(30) NULL,
    `address` VARCHAR(500) NULL,
    `preferred_contact_method` ENUM('PHONE', 'EMAIL', 'WHATSAPP') NOT NULL,
    `package_selection_type` ENUM('SILVER', 'GOLD', 'PLATINUM', 'NOT_SURE', 'CUSTOM') NOT NULL,
    `venue_package_id` VARCHAR(191) NULL,
    `capacity_warning_ack` BOOLEAN NOT NULL DEFAULT false,
    `custom_package_notes` TEXT NULL,
    `catering_package_id` VARCHAR(191) NULL,
    `estimated_adult_guests` INTEGER NULL,
    `estimated_child_guests` INTEGER NULL,
    `vegetarian_requirements` TEXT NULL,
    `vegan_requirements` TEXT NULL,
    `dietary_requirements` TEXT NULL,
    `allergy_notes` TEXT NULL,
    `facilities_notes` TEXT NULL,
    `seating_arrangement` VARCHAR(255) NULL,
    `stage_requirements` TEXT NULL,
    `decorations_preferences` TEXT NULL,
    `theme_colour_preferences` VARCHAR(255) NULL,
    `sound_lighting_notes` TEXT NULL,
    `separate_seating_notes` TEXT NULL,
    `special_requirements` TEXT NULL,
    `terms_accepted` BOOLEAN NOT NULL,
    `privacy_accepted` BOOLEAN NOT NULL,
    `non_booking_acknowledged` BOOLEAN NOT NULL,
    `notes_internal` TEXT NULL,
    `ip_address` VARCHAR(45) NULL,
    `user_agent` VARCHAR(500) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `enquiries_reference_key`(`reference`),
    INDEX `enquiries_status_idx`(`status`),
    INDEX `enquiries_event_date_idx`(`event_date`),
    INDEX `enquiries_email_idx`(`email`),
    INDEX `enquiries_created_at_idx`(`created_at`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `enquiry_facility_requests` (
    `id` VARCHAR(191) NOT NULL,
    `enquiry_id` VARCHAR(191) NOT NULL,
    `facility_id` VARCHAR(191) NOT NULL,
    `quantity` INTEGER NOT NULL DEFAULT 1,
    `notes` VARCHAR(500) NULL,

    INDEX `enquiry_facility_requests_facility_id_idx`(`facility_id`),
    UNIQUE INDEX `enquiry_facility_requests_enquiry_id_facility_id_key`(`enquiry_id`, `facility_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `enquiry_menu_selections` (
    `id` VARCHAR(191) NOT NULL,
    `enquiry_id` VARCHAR(191) NOT NULL,
    `menu_item_id` VARCHAR(191) NOT NULL,

    INDEX `enquiry_menu_selections_menu_item_id_idx`(`menu_item_id`),
    UNIQUE INDEX `enquiry_menu_selections_enquiry_id_menu_item_id_key`(`enquiry_id`, `menu_item_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `enquiry_menu_categories` (
    `id` VARCHAR(191) NOT NULL,
    `enquiry_id` VARCHAR(191) NOT NULL,
    `category_id` VARCHAR(191) NOT NULL,

    INDEX `enquiry_menu_categories_category_id_idx`(`category_id`),
    UNIQUE INDEX `enquiry_menu_categories_enquiry_id_category_id_key`(`enquiry_id`, `category_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `contact_messages` (
    `id` VARCHAR(191) NOT NULL,
    `name` VARCHAR(200) NOT NULL,
    `email` VARCHAR(255) NOT NULL,
    `phone` VARCHAR(30) NULL,
    `subject` VARCHAR(255) NULL,
    `message` TEXT NOT NULL,
    `is_read` BOOLEAN NOT NULL DEFAULT false,
    `ip_address` VARCHAR(45) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `contact_messages_is_read_created_at_idx`(`is_read`, `created_at`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `venue_package_inclusions` ADD CONSTRAINT `venue_package_inclusions_package_id_fkey` FOREIGN KEY (`package_id`) REFERENCES `venue_packages`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `menu_items` ADD CONSTRAINT `menu_items_category_id_fkey` FOREIGN KEY (`category_id`) REFERENCES `menu_categories`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `enquiries` ADD CONSTRAINT `enquiries_customer_id_fkey` FOREIGN KEY (`customer_id`) REFERENCES `customers`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `enquiries` ADD CONSTRAINT `enquiries_venue_package_id_fkey` FOREIGN KEY (`venue_package_id`) REFERENCES `venue_packages`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `enquiries` ADD CONSTRAINT `enquiries_catering_package_id_fkey` FOREIGN KEY (`catering_package_id`) REFERENCES `catering_packages`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `enquiry_facility_requests` ADD CONSTRAINT `enquiry_facility_requests_enquiry_id_fkey` FOREIGN KEY (`enquiry_id`) REFERENCES `enquiries`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `enquiry_facility_requests` ADD CONSTRAINT `enquiry_facility_requests_facility_id_fkey` FOREIGN KEY (`facility_id`) REFERENCES `facility_services`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `enquiry_menu_selections` ADD CONSTRAINT `enquiry_menu_selections_enquiry_id_fkey` FOREIGN KEY (`enquiry_id`) REFERENCES `enquiries`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `enquiry_menu_selections` ADD CONSTRAINT `enquiry_menu_selections_menu_item_id_fkey` FOREIGN KEY (`menu_item_id`) REFERENCES `menu_items`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `enquiry_menu_categories` ADD CONSTRAINT `enquiry_menu_categories_enquiry_id_fkey` FOREIGN KEY (`enquiry_id`) REFERENCES `enquiries`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `enquiry_menu_categories` ADD CONSTRAINT `enquiry_menu_categories_category_id_fkey` FOREIGN KEY (`category_id`) REFERENCES `menu_categories`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
