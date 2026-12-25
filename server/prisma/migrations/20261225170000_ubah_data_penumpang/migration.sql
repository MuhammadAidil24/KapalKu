-- AlterTable
ALTER TABLE `Passenger` DROP COLUMN `idNumber`,
    ADD COLUMN `gender` ENUM('LAKI_LAKI', 'PEREMPUAN') NOT NULL;