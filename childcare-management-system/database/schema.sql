-- ============================================================
-- Child Care Management System - schema.sql (Assignment 5)
-- Safe to re-run: every table is dropped and recreated.
-- Run this FIRST, then seed.sql.
-- ============================================================

CREATE DATABASE IF NOT EXISTS childcare_test;
USE childcare_test;

SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS `addchildrequestsqueue`;
DROP TABLE IF EXISTS `adduserrequestsqueue`;
DROP TABLE IF EXISTS `attendancerecord`;
DROP TABLE IF EXISTS `childrecords`;
DROP TABLE IF EXISTS `childrequests`;
DROP TABLE IF EXISTS `childtosecondarycaretaker`;
DROP TABLE IF EXISTS `logincredentials`;
DROP TABLE IF EXISTS `paymentrecords`;
DROP TABLE IF EXISTS `primarycaretakerrecord`;
DROP TABLE IF EXISTS `removechildrequestsqueue`;
DROP TABLE IF EXISTS `removeuserrequestsqueue`;
DROP TABLE IF EXISTS `secondarycaretakerrecord`;
DROP TABLE IF EXISTS `staffrecords`;
DROP TABLE IF EXISTS `twofactorcodes`;
DROP TABLE IF EXISTS `userrequests`;

SET FOREIGN_KEY_CHECKS = 1;

-- ------------------------------------------------------------
-- Login accounts (staff, caretakers, admin)
-- CHANGE: Password widened to VARCHAR(255) for password hashing
-- ------------------------------------------------------------
CREATE TABLE `logincredentials` (
  `Username` varchar(50) NOT NULL,
  `Email` varchar(254) NOT NULL,
  `Password` varchar(255) NOT NULL,
  `Role` ENUM('Admin', 'Staff', 'Caretaker') NOT NULL,
  PRIMARY KEY (`Username`),
  UNIQUE KEY `Email_UNIQUE` (`Email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- ------------------------------------------------------------
-- Two-Factor Authentication Codes
-- Store verification codes and expiry times for user logins
-- ------------------------------------------------------------
CREATE TABLE `twofactorcodes` (
  `Username` varchar(50) NOT NULL,
  `VerificationCode` varchar(10) NOT NULL,
  `ExpiresAt` datetime NOT NULL,
  `IsUsed` boolean NOT NULL DEFAULT FALSE,
  PRIMARY KEY (`Username`,`VerificationCode`),
  CONSTRAINT `fk_2fa_login` FOREIGN KEY (`Username`) REFERENCES `logincredentials` (`Username`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- ------------------------------------------------------------
-- Staff
-- ------------------------------------------------------------
CREATE TABLE `staffrecords` (
  `FirstName` varchar(50) NOT NULL,
  `LastName` varchar(50) NOT NULL,
  `Email` varchar(254) NOT NULL,
  `PhoneNumber` varchar(15) NOT NULL,
  `Username` varchar(50) NOT NULL,
  `ArchivedStatus` varchar(45) NOT NULL DEFAULT 'Active',
  PRIMARY KEY (`Username`),
  KEY `fk_staff_userrequest_idx` (`FirstName`,`LastName`),
  CONSTRAINT `fk_staff_login` FOREIGN KEY (`Username`) REFERENCES `logincredentials` (`Username`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- ------------------------------------------------------------
-- Primary caretakers
-- ------------------------------------------------------------
CREATE TABLE `primarycaretakerrecord` (
  `FirstName` varchar(50) NOT NULL,
  `LastName` varchar(50) NOT NULL,
  `Email` varchar(254) NOT NULL,
  `PhoneNumber` varchar(15) NOT NULL,
  `AddressLine1` varchar(50) NOT NULL,
  `AddressLine2` varchar(50) DEFAULT NULL,
  `City` varchar(50) NOT NULL,
  `State` varchar(50) NOT NULL,
  `ZipCode` varchar(45) NOT NULL,
  `Username` varchar(50) NOT NULL,
  `ArchivedStatus` varchar(45) NOT NULL DEFAULT 'Active',
  PRIMARY KEY (`FirstName`,`LastName`),
  KEY `fk_primarycaretaker_login_idx` (`Username`),
  CONSTRAINT `fk_primarycaretaker_login` FOREIGN KEY (`Username`) REFERENCES `logincredentials` (`Username`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- ------------------------------------------------------------
-- Secondary caretakers
-- ------------------------------------------------------------
CREATE TABLE `secondarycaretakerrecord` (
  `FirstName` varchar(50) NOT NULL,
  `LastName` varchar(50) NOT NULL,
  `Email` varchar(254) NOT NULL,
  `PhoneNumber` varchar(15) NOT NULL,
  `AddressLine1` varchar(50) NOT NULL,
  `AddressLine2` varchar(50) DEFAULT NULL,
  `City` varchar(50) NOT NULL,
  `State` varchar(50) NOT NULL,
  `ZipCode` varchar(45) NOT NULL,
  `ArchivedStatus` varchar(45) NOT NULL DEFAULT 'Active',
  PRIMARY KEY (`FirstName`,`LastName`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- ------------------------------------------------------------
-- Children
-- ------------------------------------------------------------
CREATE TABLE `childrecords` (
  `FirstName` varchar(50) NOT NULL,
  `LastName` varchar(50) NOT NULL,
  `DateOfBirth` date NOT NULL,
  `PrimaryCaretakerFirstName` varchar(50) NOT NULL,
  `PrimaryCaretakerLastName` varchar(50) NOT NULL,
  `MedicationInfo` text,
  `Group` varchar(50) DEFAULT NULL,
  `ArchivedStatus` varchar(50) NOT NULL DEFAULT 'Active',
  PRIMARY KEY (`FirstName`,`LastName`),
  KEY `PrimaryCaretakerFirstNam_idx` (`PrimaryCaretakerFirstName`,`PrimaryCaretakerLastName`),
  CONSTRAINT `fk_child_primary` FOREIGN KEY (`PrimaryCaretakerFirstName`, `PrimaryCaretakerLastName`) REFERENCES `primarycaretakerrecord` (`FirstName`, `LastName`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- ------------------------------------------------------------
-- Child <-> secondary caretaker link
-- ------------------------------------------------------------
CREATE TABLE `childtosecondarycaretaker` (
  `ChildFirstName` varchar(50) NOT NULL,
  `ChildLastName` varchar(50) NOT NULL,
  `SecondaryCaretakerFirstName` varchar(50) NOT NULL,
  `SecondaryCaretakerLastName` varchar(50) NOT NULL,
  PRIMARY KEY (`ChildFirstName`,`ChildLastName`,`SecondaryCaretakerFirstName`,`SecondaryCaretakerLastName`),
  KEY `ChildToCaretaker_idx` (`SecondaryCaretakerFirstName`,`SecondaryCaretakerLastName`),
  CONSTRAINT `fk_caretaker_child` FOREIGN KEY (`SecondaryCaretakerFirstName`, `SecondaryCaretakerLastName`) REFERENCES `secondarycaretakerrecord` (`FirstName`, `LastName`),
  CONSTRAINT `fk_child_caretaker` FOREIGN KEY (`ChildFirstName`, `ChildLastName`) REFERENCES `childrecords` (`FirstName`, `LastName`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- ------------------------------------------------------------
-- Attendance
-- ------------------------------------------------------------
CREATE TABLE `attendancerecord` (
  `AttendanceID` int NOT NULL AUTO_INCREMENT,
  `ChildFirstName` varchar(50) NOT NULL,
  `ChildLastName` varchar(50) NOT NULL,
  `DropOffTime` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `PickUpTime` datetime DEFAULT NULL,
  `Status` varchar(45) NOT NULL DEFAULT 'Present',
  `DropOffPrimaryCaretakerFirstName` varchar(50) DEFAULT NULL,
  `DropOffPrimaryCaretakerLastName` varchar(50) DEFAULT NULL,
  `DropOffSecondaryCaretakerFirstName` varchar(50) DEFAULT NULL,
  `DropOffSecondaryCaretakerLastName` varchar(50) DEFAULT NULL,
  `PickUpPrimaryCaretakerFirstName` varchar(50) DEFAULT NULL,
  `PickUpPrimaryCaretakerLastName` varchar(50) DEFAULT NULL,
  `PickUpSecondaryCaretakerFirstName` varchar(50) DEFAULT NULL,
  `PickUpSecondaryCaretakerLastName` varchar(50) DEFAULT NULL,
  `StaffUsername` varchar(50) NOT NULL,
  PRIMARY KEY (`AttendanceID`),
  KEY `idx_attendance_child` (`ChildFirstName`,`ChildLastName`),
  KEY `idx_attendance_dropoff` (`DropOffTime`),
  KEY `fk_attendance_dropoff_primary_idx` (`DropOffPrimaryCaretakerFirstName`,`DropOffPrimaryCaretakerLastName`),
  KEY `fk_attendance_dropoff_secondary_idx` (`DropOffSecondaryCaretakerFirstName`,`DropOffSecondaryCaretakerLastName`),
  KEY `fk_attendance_pickup_primary_idx` (`PickUpPrimaryCaretakerFirstName`,`PickUpPrimaryCaretakerLastName`),
  KEY `fk_attendance_pickup_secondary_idx` (`PickUpSecondaryCaretakerFirstName`,`PickUpSecondaryCaretakerLastName`),
  KEY `fk_attendance_staff_idx` (`StaffUsername`),
  CONSTRAINT `fk_attendance_child` FOREIGN KEY (`ChildFirstName`, `ChildLastName`) REFERENCES `childrecords` (`FirstName`, `LastName`),
  CONSTRAINT `fk_attendance_dropoff_primary` FOREIGN KEY (`DropOffPrimaryCaretakerFirstName`, `DropOffPrimaryCaretakerLastName`) REFERENCES `primarycaretakerrecord` (`FirstName`, `LastName`),
  CONSTRAINT `fk_attendance_dropoff_secondary` FOREIGN KEY (`DropOffSecondaryCaretakerFirstName`, `DropOffSecondaryCaretakerLastName`) REFERENCES `secondarycaretakerrecord` (`FirstName`, `LastName`),
  CONSTRAINT `fk_attendance_pickup_primary` FOREIGN KEY (`PickUpPrimaryCaretakerFirstName`, `PickUpPrimaryCaretakerLastName`) REFERENCES `primarycaretakerrecord` (`FirstName`, `LastName`),
  CONSTRAINT `fk_attendance_pickup_secondary` FOREIGN KEY (`PickUpSecondaryCaretakerFirstName`, `PickUpSecondaryCaretakerLastName`) REFERENCES `secondarycaretakerrecord` (`FirstName`, `LastName`),
  CONSTRAINT `fk_attendance_staff` FOREIGN KEY (`StaffUsername`) REFERENCES `staffrecords` (`Username`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- ------------------------------------------------------------
-- Payments
-- ------------------------------------------------------------
CREATE TABLE `paymentrecords` (
  `PaymentID` int NOT NULL AUTO_INCREMENT,
  `ChildFirstName` varchar(50) NOT NULL,
  `ChildLastName` varchar(50) NOT NULL,
  `AmountDue` decimal(8,2) NOT NULL,
  `AmountPaid` decimal(8,2) NOT NULL DEFAULT 0.00,
  `Status` varchar(20) NOT NULL DEFAULT 'Pending',
  `RecordedAt` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `PaidAt` datetime DEFAULT NULL,
  PRIMARY KEY (`PaymentID`),
  KEY `idx_payment_child` (`ChildFirstName`,`ChildLastName`),
  CONSTRAINT `fk_payment_child` FOREIGN KEY (`ChildFirstName`, `ChildLastName`) REFERENCES `childrecords` (`FirstName`, `LastName`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- ------------------------------------------------------------
-- Pending user requests and their queues
-- ------------------------------------------------------------
CREATE TABLE `userrequests` (
  `FirstName` varchar(50) NOT NULL,
  `LastName` varchar(50) NOT NULL,
  `Email` varchar(254) NOT NULL,
  `PhoneNumber` varchar(15) NOT NULL,
  `AddressLine1` varchar(50) DEFAULT NULL,
  `AddressLine2` varchar(50) DEFAULT NULL,
  `City` varchar(50) DEFAULT NULL,
  `State` varchar(50) DEFAULT NULL,
  `ZipCode` varchar(45) DEFAULT NULL,
  `AccountType` varchar(50) NOT NULL,
  `RequestType` ENUM('Add', 'Removal') NOT NULL,
  `RemovalReason` text,
  PRIMARY KEY (`LastName`,`FirstName`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `adduserrequestsqueue` (
  `FirstName` varchar(50) NOT NULL,
  `LastName` varchar(50) NOT NULL,
  `AddedAt` timestamp(6) NULL DEFAULT NULL,
  PRIMARY KEY (`LastName`,`FirstName`),
  CONSTRAINT `fk_userqueue_userrequests` FOREIGN KEY (`LastName`, `FirstName`) REFERENCES `userrequests` (`LastName`, `FirstName`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `removeuserrequestsqueue` (
  `FirstName` varchar(50) NOT NULL,
  `LastName` varchar(50) NOT NULL,
  `AddedAt` timestamp(6) NULL DEFAULT NULL,
  PRIMARY KEY (`LastName`,`FirstName`),
  CONSTRAINT `fk_removequeue_userrequests` FOREIGN KEY (`LastName`, `FirstName`) REFERENCES `userrequests` (`LastName`, `FirstName`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- ------------------------------------------------------------
-- Pending child requests and their queues
-- ------------------------------------------------------------
CREATE TABLE `childrequests` (
  `FirstName` varchar(50) NOT NULL,
  `LastName` varchar(50) NOT NULL,
  `DateOfBirth` date NOT NULL,
  `PrimaryCaretakerFirstName` varchar(50) NOT NULL,
  `PrimaryCaretakerLastName` varchar(50) NOT NULL,
  `MedicationInfo` text,
  `Group` varchar(50) DEFAULT NULL,
  `RequestType` ENUM('Add', 'Removal') NOT NULL,
  `RemovalReason` varchar(10000) DEFAULT NULL,
  PRIMARY KEY (`FirstName`,`LastName`),
  KEY `LastName_idx` (`LastName`),
  KEY `fk_childrequest_primarycaretaker_idx` (`PrimaryCaretakerFirstName`,`PrimaryCaretakerLastName`),
  CONSTRAINT `fk_childrequest_primarycaretaker` FOREIGN KEY (`PrimaryCaretakerFirstName`, `PrimaryCaretakerLastName`) REFERENCES `primarycaretakerrecord` (`FirstName`, `LastName`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `addchildrequestsqueue` (
  `FirstName` varchar(50) NOT NULL,
  `LastName` varchar(50) NOT NULL,
  `AddedAt` timestamp(6) NULL DEFAULT NULL,
  PRIMARY KEY (`LastName`,`FirstName`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE `removechildrequestsqueue` (
  `FirstName` varchar(50) NOT NULL,
  `LastName` varchar(50) NOT NULL,
  `AddedAt` timestamp(6) NOT NULL,
  PRIMARY KEY (`LastName`,`FirstName`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;