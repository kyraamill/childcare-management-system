-- MySQL dump 10.13  Distrib 8.0.46, for Win64 (x86_64)
--
-- Host: 127.0.0.1    Database: childcare-management-system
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
-- Dumping data for table `addchildrequestsqueue`
--

LOCK TABLES `addchildrequestsqueue` WRITE;
/*!40000 ALTER TABLE `addchildrequestsqueue` DISABLE KEYS */;
/*!40000 ALTER TABLE `addchildrequestsqueue` ENABLE KEYS */;
UNLOCK TABLES;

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
-- Dumping data for table `adduserrequestsqueue`
--

LOCK TABLES `adduserrequestsqueue` WRITE;
/*!40000 ALTER TABLE `adduserrequestsqueue` DISABLE KEYS */;
/*!40000 ALTER TABLE `adduserrequestsqueue` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `attendancerecord`
--

DROP TABLE IF EXISTS `attendancerecord`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `attendancerecord` (
  `ChildFirstName` varchar(50) NOT NULL,
  `ChildLastName` varchar(50) NOT NULL,
  `RecordType` varchar(45) NOT NULL,
  `PrimaryCaretakerFirstName` varchar(50) DEFAULT NULL,
  `PrimaryCaretakerLastName` varchar(50) DEFAULT NULL,
  `Timestamp` timestamp(6) NOT NULL,
  `SecondaryCaretakerFirstName` varchar(50) DEFAULT NULL,
  `SecondaryCaretakerLastName` varchar(50) DEFAULT NULL,
  `StaffUsername` varchar(50) NOT NULL,
  PRIMARY KEY (`ChildLastName`,`ChildFirstName`),
  KEY `fk_attendance_child` (`ChildFirstName`,`ChildLastName`),
  KEY `fk_attendance_primary_idx` (`PrimaryCaretakerFirstName`,`PrimaryCaretakerLastName`),
  KEY `fk_attendance_secondary_idx` (`SecondaryCaretakerFirstName`,`SecondaryCaretakerLastName`),
  KEY `fk_attendance_staff_idx` (`StaffUsername`),
  CONSTRAINT `fk_attendance_child` FOREIGN KEY (`ChildFirstName`, `ChildLastName`) REFERENCES `childrecords` (`FirstName`, `LastName`),
  CONSTRAINT `fk_attendance_primary` FOREIGN KEY (`PrimaryCaretakerFirstName`, `PrimaryCaretakerLastName`) REFERENCES `primarycaretakerrecord` (`FirstName`, `LastName`),
  CONSTRAINT `fk_attendance_secondary` FOREIGN KEY (`SecondaryCaretakerFirstName`, `SecondaryCaretakerLastName`) REFERENCES `secondarycaretakerrecord` (`FirstName`, `LastName`),
  CONSTRAINT `fk_attendance_staff` FOREIGN KEY (`StaffUsername`) REFERENCES `staffrecords` (`Username`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `attendancerecord`
--

LOCK TABLES `attendancerecord` WRITE;
/*!40000 ALTER TABLE `attendancerecord` DISABLE KEYS */;
/*!40000 ALTER TABLE `attendancerecord` ENABLE KEYS */;
UNLOCK TABLES;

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
  `MedicationInfo` text,
  `Group` varchar(50) DEFAULT NULL,
  `ArchivedStatus` varchar(50) DEFAULT NULL,
  PRIMARY KEY (`FirstName`,`LastName`),
  KEY `PrimaryCaretakerFirstNam_idx` (`PrimaryCaretakerFirstName`,`PrimaryCaretakerLastName`),
  CONSTRAINT `fk_child_primary` FOREIGN KEY (`PrimaryCaretakerFirstName`, `PrimaryCaretakerLastName`) REFERENCES `primarycaretakerrecord` (`FirstName`, `LastName`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `childrecords`
--

LOCK TABLES `childrecords` WRITE;
/*!40000 ALTER TABLE `childrecords` DISABLE KEYS */;
/*!40000 ALTER TABLE `childrecords` ENABLE KEYS */;
UNLOCK TABLES;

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
  `RemovalReason` varchar(10000) DEFAULT NULL,
  PRIMARY KEY (`FirstName`,`LastName`),
  KEY `LastName_idx` (`LastName`),
  KEY `fk_childrequest_primarycaretaker_idx` (`PrimaryCaretakerFirstName`,`PrimaryCaretakerLastName`),
  CONSTRAINT `fk_childrequest_primarycaretaker` FOREIGN KEY (`PrimaryCaretakerFirstName`, `PrimaryCaretakerLastName`) REFERENCES `primarycaretakerrecord` (`FirstName`, `LastName`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `childrequests`
--

LOCK TABLES `childrequests` WRITE;
/*!40000 ALTER TABLE `childrequests` DISABLE KEYS */;
/*!40000 ALTER TABLE `childrequests` ENABLE KEYS */;
UNLOCK TABLES;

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
  PRIMARY KEY (`ChildFirstName`,`SecondaryCaretakerLastName`,`SecondaryCaretakerFirstName`,`ChildLastName`),
  KEY `ChildToCaretaker_idx` (`SecondaryCaretakerFirstName`,`SecondaryCaretakerLastName`),
  KEY `CaretakerToChild_idx` (`ChildFirstName`,`ChildLastName`),
  CONSTRAINT `fk_caretaker_child` FOREIGN KEY (`SecondaryCaretakerFirstName`, `SecondaryCaretakerLastName`) REFERENCES `secondarycaretakerrecord` (`FirstName`, `LastName`),
  CONSTRAINT `fk_child_caretaker` FOREIGN KEY (`ChildFirstName`, `ChildLastName`) REFERENCES `childrecords` (`FirstName`, `LastName`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `childtosecondarycaretaker`
--

LOCK TABLES `childtosecondarycaretaker` WRITE;
/*!40000 ALTER TABLE `childtosecondarycaretaker` DISABLE KEYS */;
/*!40000 ALTER TABLE `childtosecondarycaretaker` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `logincredentials`
--

DROP TABLE IF EXISTS `logincredentials`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `logincredentials` (
  `Username` varchar(50) NOT NULL,
  `Email` varchar(254) NOT NULL,
  `Password` varchar(45) NOT NULL,
  PRIMARY KEY (`Username`),
  UNIQUE KEY `Username_UNIQUE` (`Username`),
  UNIQUE KEY `Email_UNIQUE` (`Email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `logincredentials`
--

LOCK TABLES `logincredentials` WRITE;
/*!40000 ALTER TABLE `logincredentials` DISABLE KEYS */;
INSERT INTO `logincredentials` VALUES ('Admin12','Admin@gmail.com','Admin1234'),('JaneD03','Jane.Doe@gmail.com','Care1234'),('JohnD03','John.Doe@yahoo.com','Staff1234'),('Staff12','Staff@gmail.com','Staff1234');
/*!40000 ALTER TABLE `logincredentials` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `paymentrecords`
--

DROP TABLE IF EXISTS `paymentrecords`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `paymentrecords` (
  `ChildFirstName` varchar(50) NOT NULL,
  `ChildLastName` varchar(50) NOT NULL,
  `AmountPaid` float NOT NULL,
  `Timestamp` timestamp(6) NOT NULL,
  PRIMARY KEY (`ChildFirstName`,`ChildLastName`,`Timestamp`),
  CONSTRAINT `fk_payment_child` FOREIGN KEY (`ChildFirstName`, `ChildLastName`) REFERENCES `childrecords` (`FirstName`, `LastName`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `paymentrecords`
--

LOCK TABLES `paymentrecords` WRITE;
/*!40000 ALTER TABLE `paymentrecords` DISABLE KEYS */;
/*!40000 ALTER TABLE `paymentrecords` ENABLE KEYS */;
UNLOCK TABLES;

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
  PRIMARY KEY (`FirstName`,`LastName`),
  KEY `fk_primarycaretaker_login_idx` (`Username`),
  CONSTRAINT `fk_primarycaretaker_login` FOREIGN KEY (`Username`) REFERENCES `logincredentials` (`Username`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `primarycaretakerrecord`
--

LOCK TABLES `primarycaretakerrecord` WRITE;
/*!40000 ALTER TABLE `primarycaretakerrecord` DISABLE KEYS */;
INSERT INTO `primarycaretakerrecord` VALUES ('Jane','Doe','Jane.Doe@gmail.com','3334546980','2520 PRESERVE TRL',NULL,'CEDAR PARK','TX','78613','JaneD03');
/*!40000 ALTER TABLE `primarycaretakerrecord` ENABLE KEYS */;
UNLOCK TABLES;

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
-- Dumping data for table `removechildrequestsqueue`
--

LOCK TABLES `removechildrequestsqueue` WRITE;
/*!40000 ALTER TABLE `removechildrequestsqueue` DISABLE KEYS */;
/*!40000 ALTER TABLE `removechildrequestsqueue` ENABLE KEYS */;
UNLOCK TABLES;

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
-- Dumping data for table `removeuserrequestsqueue`
--

LOCK TABLES `removeuserrequestsqueue` WRITE;
/*!40000 ALTER TABLE `removeuserrequestsqueue` DISABLE KEYS */;
/*!40000 ALTER TABLE `removeuserrequestsqueue` ENABLE KEYS */;
UNLOCK TABLES;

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
  `ArchivedStatus` varchar(45) NOT NULL,
  PRIMARY KEY (`FirstName`,`LastName`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `secondarycaretakerrecord`
--

LOCK TABLES `secondarycaretakerrecord` WRITE;
/*!40000 ALTER TABLE `secondarycaretakerrecord` DISABLE KEYS */;
INSERT INTO `secondarycaretakerrecord` VALUES ('Alice','Smith','Alice.Smith2@gmail.com','3482248918','45 Applewood Ct','Apt 225','Dallas','TX','75201','Active');
/*!40000 ALTER TABLE `secondarycaretakerrecord` ENABLE KEYS */;
UNLOCK TABLES;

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
  PRIMARY KEY (`Username`),
  KEY `fk_staff_userrequest_idx` (`FirstName`,`LastName`),
  CONSTRAINT `fk_staff_login` FOREIGN KEY (`Username`) REFERENCES `logincredentials` (`Username`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `staffrecords`
--

LOCK TABLES `staffrecords` WRITE;
/*!40000 ALTER TABLE `staffrecords` DISABLE KEYS */;
INSERT INTO `staffrecords` VALUES ('John','Doe','John.Doe@yahoo.com','3451237890','JohnD03'),('Staff','Member','Staff@gmail.com','4456345690','Staff12');
/*!40000 ALTER TABLE `staffrecords` ENABLE KEYS */;
UNLOCK TABLES;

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
  `RemovalReason` text,
  PRIMARY KEY (`LastName`,`FirstName`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `userrequests`
--

LOCK TABLES `userrequests` WRITE;
/*!40000 ALTER TABLE `userrequests` DISABLE KEYS */;
/*!40000 ALTER TABLE `userrequests` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-10-17 17:02:20
