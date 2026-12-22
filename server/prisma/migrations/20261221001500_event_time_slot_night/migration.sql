-- Add NIGHT as a third venue slot alongside Morning and Evening.
ALTER TABLE `enquiries` MODIFY `event_time_slot` ENUM('MORNING', 'EVENING', 'NIGHT') NOT NULL DEFAULT 'EVENING';
ALTER TABLE `bookings` MODIFY `event_time_slot` ENUM('MORNING', 'EVENING', 'NIGHT') NOT NULL;
