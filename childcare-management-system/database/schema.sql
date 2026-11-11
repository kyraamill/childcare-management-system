-- MySQL dump 10.13  Distrib 8.0.46, for Win64 (x86_64)
--
-- Host: localhost    Database: childcare_v3
-- ------------------------------------------------------
-- Server version	8.0.46

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `addchildrequestsqueue`
--

DROP TABLE IF EXISTS `addchildrequestsqueue`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `addchildrequestsqueue` (
  `FirstName` varchar(50) NOT NULL,
  `LastName` varchar(50) NOT NULL,
  `AddedAt` timestamp(6) NULL DEFAULT NULL,
  PRIMARY KEY (`LastName`,`FirstName`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `adduserrequestsqueue`
--

DROP TABLE IF EXISTS `adduserrequestsqueue`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `adduserrequestsqueue` (
  `FirstName` varchar(50) NOT NULL,
  `LastName` varchar(50) NOT NULL,
  `AddedAt` timestamp(6) NULL DEFAULT NULL,
  PRIMARY KEY (`LastName`,`FirstName`),
  CONSTRAINT `fk_userqueue_userrequests` FOREIGN KEY (`LastName`, `FirstName`) REFERENCES `userrequests` (`LastName`, `FirstName`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `attendancerecord`
--

DROP TABLE IF EXISTS `attendancerecord`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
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
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `childrecords`
--

DROP TABLE IF EXISTS `childrecords`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `childrecords` (
  `FirstName` varchar(50) NOT NULL,
  `LastName` varchar(50) NOT NULL,
  `DateOfBirth` date NOT NULL,
  `PrimaryCaretakerFirstName` varchar(50) NOT NULL,
  `PrimaryCaretakerLastName` varchar(50) NOT NULL,
  `Group` varchar(50) DEFAULT NULL,
  `ArchivedStatus` varchar(50) NOT NULL DEFAULT 'Active',
  PRIMARY KEY (`FirstName`,`LastName`),
  KEY `PrimaryCaretakerFirstNam_idx` (`PrimaryCaretakerFirstName`,`PrimaryCaretakerLastName`),
  CONSTRAINT `fk_child_primary` FOREIGN KEY (`PrimaryCaretakerFirstName`, `PrimaryCaretakerLastName`) REFERENCES `primarycaretakerrecord` (`FirstName`, `LastName`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `childrequests`
--

DROP TABLE IF EXISTS `childrequests`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `childrequests` (
  `FirstName` varchar(50) NOT NULL,
  `LastName` varchar(50) NOT NULL,
  `DateOfBirth` date NOT NULL,
  `PrimaryCaretakerFirstName` varchar(50) NOT NULL,
  `PrimaryCaretakerLastName` varchar(50) NOT NULL,
  `MedicationInfo` text,
  `Group` varchar(50) DEFAULT NULL,
  `RequestType` enum('Add','Removal') NOT NULL,
  `RemovalReason` varchar(10000) DEFAULT NULL,
  PRIMARY KEY (`FirstName`,`LastName`),
  KEY `LastName_idx` (`LastName`),
  KEY `fk_childrequest_primarycaretaker_idx` (`PrimaryCaretakerFirstName`,`PrimaryCaretakerLastName`),
  CONSTRAINT `fk_childrequest_primarycaretaker` FOREIGN KEY (`PrimaryCaretakerFirstName`, `PrimaryCaretakerLastName`) REFERENCES `primarycaretakerrecord` (`FirstName`, `LastName`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `childtosecondarycaretaker`
--

DROP TABLE IF EXISTS `childtosecondarycaretaker`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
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
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `logincredentials`
--

DROP TABLE IF EXISTS `logincredentials`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `logincredentials` (
  `Username` varchar(50) NOT NULL,
  `Email` varchar(254) NOT NULL,
  `Password` varchar(255) NOT NULL,
  `Role` enum('Admin','Staff','Caretaker') NOT NULL,
  PRIMARY KEY (`Username`),
  UNIQUE KEY `Email_UNIQUE` (`Email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `medications`
--

DROP TABLE IF EXISTS `medications`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `medications` (
  `ChildFirstName` varchar(50) NOT NULL,
  `ChildLastName` varchar(50) NOT NULL,
  `Name` varchar(50) NOT NULL,
  `Directions` text NOT NULL,
  `Dosage` varchar(100) NOT NULL,
  `Notes` text,
  PRIMARY KEY (`ChildFirstName`,`ChildLastName`,`Name`),
  CONSTRAINT `fk_medication_child` FOREIGN KEY (`ChildFirstName`, `ChildLastName`) REFERENCES `childrecords` (`FirstName`, `LastName`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `paymentrecords`
--

DROP TABLE IF EXISTS `paymentrecords`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `paymentrecords` (
  `PaymentID` int NOT NULL AUTO_INCREMENT,
  `ChildFirstName` varchar(50) NOT NULL,
  `ChildLastName` varchar(50) NOT NULL,
  `AmountDue` decimal(8,2) NOT NULL,
  `AmountPaid` decimal(8,2) NOT NULL DEFAULT '0.00',
  `Status` varchar(20) NOT NULL DEFAULT 'Pending',
  `RecordedAt` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `PaidAt` datetime DEFAULT NULL,
  PRIMARY KEY (`PaymentID`),
  KEY `idx_payment_child` (`ChildFirstName`,`ChildLastName`),
  CONSTRAINT `fk_payment_child` FOREIGN KEY (`ChildFirstName`, `ChildLastName`) REFERENCES `childrecords` (`FirstName`, `LastName`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `primarycaretakerrecord`
--

DROP TABLE IF EXISTS `primarycaretakerrecord`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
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
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `removechildrequestsqueue`
--

DROP TABLE IF EXISTS `removechildrequestsqueue`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `removechildrequestsqueue` (
  `FirstName` varchar(50) NOT NULL,
  `LastName` varchar(50) NOT NULL,
  `AddedAt` timestamp(6) NOT NULL,
  PRIMARY KEY (`LastName`,`FirstName`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `removeuserrequestsqueue`
--

DROP TABLE IF EXISTS `removeuserrequestsqueue`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `removeuserrequestsqueue` (
  `FirstName` varchar(50) NOT NULL,
  `LastName` varchar(50) NOT NULL,
  `AddedAt` timestamp(6) NULL DEFAULT NULL,
  PRIMARY KEY (`LastName`,`FirstName`),
  CONSTRAINT `fk_removequeue_userrequests` FOREIGN KEY (`LastName`, `FirstName`) REFERENCES `userrequests` (`LastName`, `FirstName`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `secondarycaretakerrecord`
--

DROP TABLE IF EXISTS `secondarycaretakerrecord`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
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
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `staffrecords`
--

DROP TABLE IF EXISTS `staffrecords`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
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
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `twofactorcodes`
--

DROP TABLE IF EXISTS `twofactorcodes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `twofactorcodes` (
  `Username` varchar(50) NOT NULL,
  `VerificationCode` varchar(10) NOT NULL,
  `ExpiresAt` datetime NOT NULL,
  `IsUsed` tinyint(1) NOT NULL DEFAULT '0',
  PRIMARY KEY (`Username`,`VerificationCode`),
  CONSTRAINT `fk_2fa_login` FOREIGN KEY (`Username`) REFERENCES `logincredentials` (`Username`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `userrequests`
--

DROP TABLE IF EXISTS `userrequests`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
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
  `RequestType` enum('Add','Removal') NOT NULL,
  `RemovalReason` text,
  PRIMARY KEY (`LastName`,`FirstName`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-11-10 16:10:03
