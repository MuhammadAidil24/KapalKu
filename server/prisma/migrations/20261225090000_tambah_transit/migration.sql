-- AlterTable
ALTER TABLE `Route` ADD COLUMN `transitFrom` VARCHAR(191) NULL,
    ADD COLUMN `transitTo` VARCHAR(191) NULL,
    ADD COLUMN `transitVehicle` ENUM('BUS', 'MOBIL') NULL;

-- AlterTable
ALTER TABLE `Schedule` ADD COLUMN `transitAt` DATETIME(3) NULL;