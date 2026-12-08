-- MySQL dump 10.13  Distrib 8.0.46, for Win64 (x86_64)
--
-- Host: localhost    Database: childcare_v3
-- ------------------------------------------------------
-- Server version	8.0.46

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Dumping data for table `addchildrequestsqueue`
--

LOCK TABLES `addchildrequestsqueue` WRITE;
/*!40000 ALTER TABLE `addchildrequestsqueue` DISABLE KEYS */;
/*!40000 ALTER TABLE `addchildrequestsqueue` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `adduserrequestsqueue`
--

LOCK TABLES `adduserrequestsqueue` WRITE;
/*!40000 ALTER TABLE `adduserrequestsqueue` DISABLE KEYS */;
/*!40000 ALTER TABLE `adduserrequestsqueue` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `attendancerecord`
--

LOCK TABLES `attendancerecord` WRITE;
/*!40000 ALTER TABLE `attendancerecord` DISABLE KEYS */;
INSERT INTO `attendancerecord` (`AttendanceID`, `ChildFirstName`, `ChildLastName`, `DropOffTime`, `PickUpTime`, `Status`, `DropOffPrimaryCaretakerFirstName`, `DropOffPrimaryCaretakerLastName`, `DropOffSecondaryCaretakerFirstName`, `DropOffSecondaryCaretakerLastName`, `PickUpPrimaryCaretakerFirstName`, `PickUpPrimaryCaretakerLastName`, `PickUpSecondaryCaretakerFirstName`, `PickUpSecondaryCaretakerLastName`, `StaffUsername`) VALUES (1,'Emma','Doe','2026-10-19 08:05:00','2026-10-19 17:10:00','Picked Up','Jane','Doe',NULL,NULL,'Jane','Doe',NULL,NULL,'Staff12');
INSERT INTO `attendancerecord` (`AttendanceID`, `ChildFirstName`, `ChildLastName`, `DropOffTime`, `PickUpTime`, `Status`, `DropOffPrimaryCaretakerFirstName`, `DropOffPrimaryCaretakerLastName`, `DropOffSecondaryCaretakerFirstName`, `DropOffSecondaryCaretakerLastName`, `PickUpPrimaryCaretakerFirstName`, `PickUpPrimaryCaretakerLastName`, `PickUpSecondaryCaretakerFirstName`, `PickUpSecondaryCaretakerLastName`, `StaffUsername`) VALUES (2,'Noah','Doe','2026-10-19 08:10:00','2026-10-19 16:45:00','Picked Up',NULL,NULL,'Alice','Smith',NULL,NULL,'Alice','Smith','JohnD03');
INSERT INTO `attendancerecord` (`AttendanceID`, `ChildFirstName`, `ChildLastName`, `DropOffTime`, `PickUpTime`, `Status`, `DropOffPrimaryCaretakerFirstName`, `DropOffPrimaryCaretakerLastName`, `DropOffSecondaryCaretakerFirstName`, `DropOffSecondaryCaretakerLastName`, `PickUpPrimaryCaretakerFirstName`, `PickUpPrimaryCaretakerLastName`, `PickUpSecondaryCaretakerFirstName`, `PickUpSecondaryCaretakerLastName`, `StaffUsername`) VALUES (3,'Emma','Doe','2026-10-20 08:00:00',NULL,'Present','Jane','Doe',NULL,NULL,NULL,NULL,NULL,NULL,'Staff12');
INSERT INTO `attendancerecord` (`AttendanceID`, `ChildFirstName`, `ChildLastName`, `DropOffTime`, `PickUpTime`, `Status`, `DropOffPrimaryCaretakerFirstName`, `DropOffPrimaryCaretakerLastName`, `DropOffSecondaryCaretakerFirstName`, `DropOffSecondaryCaretakerLastName`, `PickUpPrimaryCaretakerFirstName`, `PickUpPrimaryCaretakerLastName`, `PickUpSecondaryCaretakerFirstName`, `PickUpSecondaryCaretakerLastName`, `StaffUsername`) VALUES (4,'Lucas','Perez','2026-10-20 08:30:00',NULL,'Present','Mark','Perez',NULL,NULL,NULL,NULL,NULL,NULL,'JohnD03');
/*!40000 ALTER TABLE `attendancerecord` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `childrecords`
--

LOCK TABLES `childrecords` WRITE;
/*!40000 ALTER TABLE `childrecords` DISABLE KEYS */;
INSERT INTO `childrecords` (`FirstName`, `LastName`, `DateOfBirth`, `PrimaryCaretakerFirstName`, `PrimaryCaretakerLastName`, `Group`, `ArchivedStatus`) VALUES ('Akalya','Kapoor','2024-12-29','Urmila','Kapoor','Orange Lambs','Active');
INSERT INTO `childrecords` (`FirstName`, `LastName`, `DateOfBirth`, `PrimaryCaretakerFirstName`, `PrimaryCaretakerLastName`, `Group`, `ArchivedStatus`) VALUES ('Alex','Marcos','2024-12-17','Rafael','Marcos','Red Lambs','Active');
INSERT INTO `childrecords` (`FirstName`, `LastName`, `DateOfBirth`, `PrimaryCaretakerFirstName`, `PrimaryCaretakerLastName`, `Group`, `ArchivedStatus`) VALUES ('Alexander','Garcia','2024-03-15','Santiago','Garcia','Green Cubs','Active');
INSERT INTO `childrecords` (`FirstName`, `LastName`, `DateOfBirth`, `PrimaryCaretakerFirstName`, `PrimaryCaretakerLastName`, `Group`, `ArchivedStatus`) VALUES ('Amina','Khan','2024-11-30','Noor','Khan','Purple Cubs','Active');
INSERT INTO `childrecords` (`FirstName`, `LastName`, `DateOfBirth`, `PrimaryCaretakerFirstName`, `PrimaryCaretakerLastName`, `Group`, `ArchivedStatus`) VALUES ('Arthur','Yu','2022-02-01','David','Yu','Red Sunflowers','Active');
INSERT INTO `childrecords` (`FirstName`, `LastName`, `DateOfBirth`, `PrimaryCaretakerFirstName`, `PrimaryCaretakerLastName`, `Group`, `ArchivedStatus`) VALUES ('Ayan','Khan','2022-05-15','Ibrahim','Khan','Orange Sunflowers','Active');
INSERT INTO `childrecords` (`FirstName`, `LastName`, `DateOfBirth`, `PrimaryCaretakerFirstName`, `PrimaryCaretakerLastName`, `Group`, `ArchivedStatus`) VALUES ('Caleb','Johnson','2023-06-19','Sarah','Johnson','Yellow Cubs','Active');
INSERT INTO `childrecords` (`FirstName`, `LastName`, `DateOfBirth`, `PrimaryCaretakerFirstName`, `PrimaryCaretakerLastName`, `Group`, `ArchivedStatus`) VALUES ('Camila','Garcia','2023-04-12','Lucas','Garcia','Orange Cubs','Active');
INSERT INTO `childrecords` (`FirstName`, `LastName`, `DateOfBirth`, `PrimaryCaretakerFirstName`, `PrimaryCaretakerLastName`, `Group`, `ArchivedStatus`) VALUES ('Clara','Johnson','2022-10-02','Matthew','Johnson','Green Sunflowers','Active');
INSERT INTO `childrecords` (`FirstName`, `LastName`, `DateOfBirth`, `PrimaryCaretakerFirstName`, `PrimaryCaretakerLastName`, `Group`, `ArchivedStatus`) VALUES ('Cora','Davis','2022-05-31','Elisa','Davis','Yellow Sunflowers','Active');
INSERT INTO `childrecords` (`FirstName`, `LastName`, `DateOfBirth`, `PrimaryCaretakerFirstName`, `PrimaryCaretakerLastName`, `Group`, `ArchivedStatus`) VALUES ('Dante','Lorenzo','2022-04-12','Beatrice','Lorenzo','Orange Sunflowers','Active');
INSERT INTO `childrecords` (`FirstName`, `LastName`, `DateOfBirth`, `PrimaryCaretakerFirstName`, `PrimaryCaretakerLastName`, `Group`, `ArchivedStatus`) VALUES ('Eleanor','Davis','2022-09-15','Hannah','Davis','Yellow Sunflowers','Active');
INSERT INTO `childrecords` (`FirstName`, `LastName`, `DateOfBirth`, `PrimaryCaretakerFirstName`, `PrimaryCaretakerLastName`, `Group`, `ArchivedStatus`) VALUES ('Emma','Doe','2021-03-14','Jane','Doe','Red Sunflowers','Active');
INSERT INTO `childrecords` (`FirstName`, `LastName`, `DateOfBirth`, `PrimaryCaretakerFirstName`, `PrimaryCaretakerLastName`, `Group`, `ArchivedStatus`) VALUES ('Ethan','Davis','2023-11-15','Hannah','Davis','Green Cubs','Active');
INSERT INTO `childrecords` (`FirstName`, `LastName`, `DateOfBirth`, `PrimaryCaretakerFirstName`, `PrimaryCaretakerLastName`, `Group`, `ArchivedStatus`) VALUES ('Hamza','Khan','2023-07-01','Ibrahim','Khan','Yellow Cubs','Active');
INSERT INTO `childrecords` (`FirstName`, `LastName`, `DateOfBirth`, `PrimaryCaretakerFirstName`, `PrimaryCaretakerLastName`, `Group`, `ArchivedStatus`) VALUES ('Henry','Yu','2023-09-10','Wang','Yu','Green Cubs','Active');
INSERT INTO `childrecords` (`FirstName`, `LastName`, `DateOfBirth`, `PrimaryCaretakerFirstName`, `PrimaryCaretakerLastName`, `Group`, `ArchivedStatus`) VALUES ('Isabella','Garcia','2023-06-01','Gabriela','Garcia','Orange Cubs','Active');
INSERT INTO `childrecords` (`FirstName`, `LastName`, `DateOfBirth`, `PrimaryCaretakerFirstName`, `PrimaryCaretakerLastName`, `Group`, `ArchivedStatus`) VALUES ('Judy','Smithson','2024-11-15','Sarah','Smithson','Blue Cubs','Active');
INSERT INTO `childrecords` (`FirstName`, `LastName`, `DateOfBirth`, `PrimaryCaretakerFirstName`, `PrimaryCaretakerLastName`, `Group`, `ArchivedStatus`) VALUES ('Julian','Marcos','2023-01-18','Rafael','Marcos','Red Cubs','Active');
INSERT INTO `childrecords` (`FirstName`, `LastName`, `DateOfBirth`, `PrimaryCaretakerFirstName`, `PrimaryCaretakerLastName`, `Group`, `ArchivedStatus`) VALUES ('Julian','Yu','2023-07-09','David','Yu','Yellow Cubs','Active');
INSERT INTO `childrecords` (`FirstName`, `LastName`, `DateOfBirth`, `PrimaryCaretakerFirstName`, `PrimaryCaretakerLastName`, `Group`, `ArchivedStatus`) VALUES ('Juliana','Lorenzo','2024-12-09','Beatrice','Lorenzo','Red Lambs','Active');
INSERT INTO `childrecords` (`FirstName`, `LastName`, `DateOfBirth`, `PrimaryCaretakerFirstName`, `PrimaryCaretakerLastName`, `Group`, `ArchivedStatus`) VALUES ('Juliet','Johnson','2024-12-08','Daniel','Johnson','Purple Cubs','Active');
INSERT INTO `childrecords` (`FirstName`, `LastName`, `DateOfBirth`, `PrimaryCaretakerFirstName`, `PrimaryCaretakerLastName`, `Group`, `ArchivedStatus`) VALUES ('Leo','Lorenzo','2023-05-30','Beatrice','Lorenzo','Orange Cubs','Active');
INSERT INTO `childrecords` (`FirstName`, `LastName`, `DateOfBirth`, `PrimaryCaretakerFirstName`, `PrimaryCaretakerLastName`, `Group`, `ArchivedStatus`) VALUES ('Leo','Richardson','2022-03-29','Walker','Richardson','Orange Sunflowers','Active');
INSERT INTO `childrecords` (`FirstName`, `LastName`, `DateOfBirth`, `PrimaryCaretakerFirstName`, `PrimaryCaretakerLastName`, `Group`, `ArchivedStatus`) VALUES ('Liam','Johnson','2022-01-01','Matthew','Johnson','Red Sunflowers','Active');
INSERT INTO `childrecords` (`FirstName`, `LastName`, `DateOfBirth`, `PrimaryCaretakerFirstName`, `PrimaryCaretakerLastName`, `Group`, `ArchivedStatus`) VALUES ('Lucas','Perez','2020-11-23','Mark','Perez','Red Birds','Active');
INSERT INTO `childrecords` (`FirstName`, `LastName`, `DateOfBirth`, `PrimaryCaretakerFirstName`, `PrimaryCaretakerLastName`, `Group`, `ArchivedStatus`) VALUES ('Lucas','Yu','2023-03-15','Avon','Yu','Red Cubs','Active');
INSERT INTO `childrecords` (`FirstName`, `LastName`, `DateOfBirth`, `PrimaryCaretakerFirstName`, `PrimaryCaretakerLastName`, `Group`, `ArchivedStatus`) VALUES ('Mahima','Patel','2024-08-16','Ravi','Kapoor','Blue Cubs','Active');
INSERT INTO `childrecords` (`FirstName`, `LastName`, `DateOfBirth`, `PrimaryCaretakerFirstName`, `PrimaryCaretakerLastName`, `Group`, `ArchivedStatus`) VALUES ('Noah','Davis','2022-08-12','James','Davis','Yellow Sunflowers','Active');
INSERT INTO `childrecords` (`FirstName`, `LastName`, `DateOfBirth`, `PrimaryCaretakerFirstName`, `PrimaryCaretakerLastName`, `Group`, `ArchivedStatus`) VALUES ('Noah','Doe','2022-07-02','Jane','Doe','Yellow Sunflowers','Active');
INSERT INTO `childrecords` (`FirstName`, `LastName`, `DateOfBirth`, `PrimaryCaretakerFirstName`, `PrimaryCaretakerLastName`, `Group`, `ArchivedStatus`) VALUES ('Oliver','Smithson','2022-10-14','Joe','Smithson','Green Sunflowers','Active');
INSERT INTO `childrecords` (`FirstName`, `LastName`, `DateOfBirth`, `PrimaryCaretakerFirstName`, `PrimaryCaretakerLastName`, `Group`, `ArchivedStatus`) VALUES ('Rhett','Richardson','2024-12-06','Walker','Richardson','Purple Cubs','Active');
INSERT INTO `childrecords` (`FirstName`, `LastName`, `DateOfBirth`, `PrimaryCaretakerFirstName`, `PrimaryCaretakerLastName`, `Group`, `ArchivedStatus`) VALUES ('Shanti','Kapoor','2023-01-02','Urmila','Kapoor','Red Cubs','Active');
INSERT INTO `childrecords` (`FirstName`, `LastName`, `DateOfBirth`, `PrimaryCaretakerFirstName`, `PrimaryCaretakerLastName`, `Group`, `ArchivedStatus`) VALUES ('Sona','Khan','2024-05-24','Fatima','Khan','Blue Cubs','Active');
INSERT INTO `childrecords` (`FirstName`, `LastName`, `DateOfBirth`, `PrimaryCaretakerFirstName`, `PrimaryCaretakerLastName`, `Group`, `ArchivedStatus`) VALUES ('Violet','Garcia','2022-03-09','Mateo','Garcia','Red Sunflowers','Active');
INSERT INTO `childrecords` (`FirstName`, `LastName`, `DateOfBirth`, `PrimaryCaretakerFirstName`, `PrimaryCaretakerLastName`, `Group`, `ArchivedStatus`) VALUES ('Zara','Khan','2022-04-24','Fatima','Khan','Orange Sunflowers','Active');
/*!40000 ALTER TABLE `childrecords` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `childrequests`
--

LOCK TABLES `childrequests` WRITE;
/*!40000 ALTER TABLE `childrequests` DISABLE KEYS */;
INSERT INTO `childrequests` (`FirstName`, `LastName`, `DateOfBirth`, `PrimaryCaretakerFirstName`, `PrimaryCaretakerLastName`, `MedicationInfo`, `Group`, `RequestType`, `RemovalReason`) VALUES ('Noah','Doe','2022-07-02','Jane','Doe','Asthma inhaler as needed','Sunflowers','Removal','Family relocating');
/*!40000 ALTER TABLE `childrequests` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `childtosecondarycaretaker`
--

LOCK TABLES `childtosecondarycaretaker` WRITE;
/*!40000 ALTER TABLE `childtosecondarycaretaker` DISABLE KEYS */;
INSERT INTO `childtosecondarycaretaker` (`ChildFirstName`, `ChildLastName`, `SecondaryCaretakerFirstName`, `SecondaryCaretakerLastName`) VALUES ('Emma','Doe','Alice','Smith');
INSERT INTO `childtosecondarycaretaker` (`ChildFirstName`, `ChildLastName`, `SecondaryCaretakerFirstName`, `SecondaryCaretakerLastName`) VALUES ('Noah','Doe','Alice','Smith');
INSERT INTO `childtosecondarycaretaker` (`ChildFirstName`, `ChildLastName`, `SecondaryCaretakerFirstName`, `SecondaryCaretakerLastName`) VALUES ('Leo','Richardson','Amber','Richardson');
INSERT INTO `childtosecondarycaretaker` (`ChildFirstName`, `ChildLastName`, `SecondaryCaretakerFirstName`, `SecondaryCaretakerLastName`) VALUES ('Rhett','Richardson','Amber','Richardson');
INSERT INTO `childtosecondarycaretaker` (`ChildFirstName`, `ChildLastName`, `SecondaryCaretakerFirstName`, `SecondaryCaretakerLastName`) VALUES ('Leo','Richardson','Amilia','Richardson');
INSERT INTO `childtosecondarycaretaker` (`ChildFirstName`, `ChildLastName`, `SecondaryCaretakerFirstName`, `SecondaryCaretakerLastName`) VALUES ('Rhett','Richardson','Amilia','Richardson');
INSERT INTO `childtosecondarycaretaker` (`ChildFirstName`, `ChildLastName`, `SecondaryCaretakerFirstName`, `SecondaryCaretakerLastName`) VALUES ('Henry','Yu','Avon','Yu');
INSERT INTO `childtosecondarycaretaker` (`ChildFirstName`, `ChildLastName`, `SecondaryCaretakerFirstName`, `SecondaryCaretakerLastName`) VALUES ('Julian','Yu','Avon','Yu');
INSERT INTO `childtosecondarycaretaker` (`ChildFirstName`, `ChildLastName`, `SecondaryCaretakerFirstName`, `SecondaryCaretakerLastName`) VALUES ('Caleb','Johnson','Daniel','Johnson');
INSERT INTO `childtosecondarycaretaker` (`ChildFirstName`, `ChildLastName`, `SecondaryCaretakerFirstName`, `SecondaryCaretakerLastName`) VALUES ('Henry','Yu','David','Yu');
INSERT INTO `childtosecondarycaretaker` (`ChildFirstName`, `ChildLastName`, `SecondaryCaretakerFirstName`, `SecondaryCaretakerLastName`) VALUES ('Lucas','Yu','David','Yu');
INSERT INTO `childtosecondarycaretaker` (`ChildFirstName`, `ChildLastName`, `SecondaryCaretakerFirstName`, `SecondaryCaretakerLastName`) VALUES ('Amina','Khan','Fatima','Khan');
INSERT INTO `childtosecondarycaretaker` (`ChildFirstName`, `ChildLastName`, `SecondaryCaretakerFirstName`, `SecondaryCaretakerLastName`) VALUES ('Ayan','Khan','Fatima','Khan');
INSERT INTO `childtosecondarycaretaker` (`ChildFirstName`, `ChildLastName`, `SecondaryCaretakerFirstName`, `SecondaryCaretakerLastName`) VALUES ('Amina','Khan','Ibrahim','Khan');
INSERT INTO `childtosecondarycaretaker` (`ChildFirstName`, `ChildLastName`, `SecondaryCaretakerFirstName`, `SecondaryCaretakerLastName`) VALUES ('Zara','Khan','Ibrahim','Khan');
INSERT INTO `childtosecondarycaretaker` (`ChildFirstName`, `ChildLastName`, `SecondaryCaretakerFirstName`, `SecondaryCaretakerLastName`) VALUES ('Eleanor','Davis','James','Davis');
INSERT INTO `childtosecondarycaretaker` (`ChildFirstName`, `ChildLastName`, `SecondaryCaretakerFirstName`, `SecondaryCaretakerLastName`) VALUES ('Ethan','Davis','James','Davis');
INSERT INTO `childtosecondarycaretaker` (`ChildFirstName`, `ChildLastName`, `SecondaryCaretakerFirstName`, `SecondaryCaretakerLastName`) VALUES ('Judy','Smithson','Joe','Smithson');
INSERT INTO `childtosecondarycaretaker` (`ChildFirstName`, `ChildLastName`, `SecondaryCaretakerFirstName`, `SecondaryCaretakerLastName`) VALUES ('Alexander','Garcia','Lucas','Garcia');
INSERT INTO `childtosecondarycaretaker` (`ChildFirstName`, `ChildLastName`, `SecondaryCaretakerFirstName`, `SecondaryCaretakerLastName`) VALUES ('Isabella','Garcia','Lucas','Garcia');
INSERT INTO `childtosecondarycaretaker` (`ChildFirstName`, `ChildLastName`, `SecondaryCaretakerFirstName`, `SecondaryCaretakerLastName`) VALUES ('Alex','Marcos','Mary','Marcos');
INSERT INTO `childtosecondarycaretaker` (`ChildFirstName`, `ChildLastName`, `SecondaryCaretakerFirstName`, `SecondaryCaretakerLastName`) VALUES ('Julian','Marcos','Mary','Marcos');
INSERT INTO `childtosecondarycaretaker` (`ChildFirstName`, `ChildLastName`, `SecondaryCaretakerFirstName`, `SecondaryCaretakerLastName`) VALUES ('Alexander','Garcia','Mateo','Garcia');
INSERT INTO `childtosecondarycaretaker` (`ChildFirstName`, `ChildLastName`, `SecondaryCaretakerFirstName`, `SecondaryCaretakerLastName`) VALUES ('Camila','Garcia','Mateo','Garcia');
INSERT INTO `childtosecondarycaretaker` (`ChildFirstName`, `ChildLastName`, `SecondaryCaretakerFirstName`, `SecondaryCaretakerLastName`) VALUES ('Isabella','Garcia','Mateo','Garcia');
INSERT INTO `childtosecondarycaretaker` (`ChildFirstName`, `ChildLastName`, `SecondaryCaretakerFirstName`, `SecondaryCaretakerLastName`) VALUES ('Camila','Garcia','Miguel','Garcia');
INSERT INTO `childtosecondarycaretaker` (`ChildFirstName`, `ChildLastName`, `SecondaryCaretakerFirstName`, `SecondaryCaretakerLastName`) VALUES ('Isabella','Garcia','Miguel','Garcia');
INSERT INTO `childtosecondarycaretaker` (`ChildFirstName`, `ChildLastName`, `SecondaryCaretakerFirstName`, `SecondaryCaretakerLastName`) VALUES ('Violet','Garcia','Miguel','Garcia');
INSERT INTO `childtosecondarycaretaker` (`ChildFirstName`, `ChildLastName`, `SecondaryCaretakerFirstName`, `SecondaryCaretakerLastName`) VALUES ('Ayan','Khan','Noor','Khan');
INSERT INTO `childtosecondarycaretaker` (`ChildFirstName`, `ChildLastName`, `SecondaryCaretakerFirstName`, `SecondaryCaretakerLastName`) VALUES ('Hamza','Khan','Noor','Khan');
INSERT INTO `childtosecondarycaretaker` (`ChildFirstName`, `ChildLastName`, `SecondaryCaretakerFirstName`, `SecondaryCaretakerLastName`) VALUES ('Sona','Khan','Noor','Khan');
INSERT INTO `childtosecondarycaretaker` (`ChildFirstName`, `ChildLastName`, `SecondaryCaretakerFirstName`, `SecondaryCaretakerLastName`) VALUES ('Zara','Khan','Noor','Khan');
INSERT INTO `childtosecondarycaretaker` (`ChildFirstName`, `ChildLastName`, `SecondaryCaretakerFirstName`, `SecondaryCaretakerLastName`) VALUES ('Akalya','Kapoor','Rani','Kapoor');
INSERT INTO `childtosecondarycaretaker` (`ChildFirstName`, `ChildLastName`, `SecondaryCaretakerFirstName`, `SecondaryCaretakerLastName`) VALUES ('Shanti','Kapoor','Rani','Kapoor');
INSERT INTO `childtosecondarycaretaker` (`ChildFirstName`, `ChildLastName`, `SecondaryCaretakerFirstName`, `SecondaryCaretakerLastName`) VALUES ('Akalya','Kapoor','Ravi','Kapoor');
INSERT INTO `childtosecondarycaretaker` (`ChildFirstName`, `ChildLastName`, `SecondaryCaretakerFirstName`, `SecondaryCaretakerLastName`) VALUES ('Shanti','Kapoor','Ravi','Kapoor');
INSERT INTO `childtosecondarycaretaker` (`ChildFirstName`, `ChildLastName`, `SecondaryCaretakerFirstName`, `SecondaryCaretakerLastName`) VALUES ('Lucas','Perez','Robert','Perez');
INSERT INTO `childtosecondarycaretaker` (`ChildFirstName`, `ChildLastName`, `SecondaryCaretakerFirstName`, `SecondaryCaretakerLastName`) VALUES ('Eleanor','Davis','Ruth','Martin');
INSERT INTO `childtosecondarycaretaker` (`ChildFirstName`, `ChildLastName`, `SecondaryCaretakerFirstName`, `SecondaryCaretakerLastName`) VALUES ('Ethan','Davis','Ruth','Martin');
INSERT INTO `childtosecondarycaretaker` (`ChildFirstName`, `ChildLastName`, `SecondaryCaretakerFirstName`, `SecondaryCaretakerLastName`) VALUES ('Judy','Smithson','Ruth','Martin');
INSERT INTO `childtosecondarycaretaker` (`ChildFirstName`, `ChildLastName`, `SecondaryCaretakerFirstName`, `SecondaryCaretakerLastName`) VALUES ('Noah','Davis','Ruth','Martin');
INSERT INTO `childtosecondarycaretaker` (`ChildFirstName`, `ChildLastName`, `SecondaryCaretakerFirstName`, `SecondaryCaretakerLastName`) VALUES ('Camila','Garcia','Santiago','Garcia');
INSERT INTO `childtosecondarycaretaker` (`ChildFirstName`, `ChildLastName`, `SecondaryCaretakerFirstName`, `SecondaryCaretakerLastName`) VALUES ('Isabella','Garcia','Santiago','Garcia');
INSERT INTO `childtosecondarycaretaker` (`ChildFirstName`, `ChildLastName`, `SecondaryCaretakerFirstName`, `SecondaryCaretakerLastName`) VALUES ('Violet','Garcia','Santiago','Garcia');
INSERT INTO `childtosecondarycaretaker` (`ChildFirstName`, `ChildLastName`, `SecondaryCaretakerFirstName`, `SecondaryCaretakerLastName`) VALUES ('Clara','Johnson','Sarah','Johnson');
INSERT INTO `childtosecondarycaretaker` (`ChildFirstName`, `ChildLastName`, `SecondaryCaretakerFirstName`, `SecondaryCaretakerLastName`) VALUES ('Oliver','Smithson','Sarah','Smithson');
INSERT INTO `childtosecondarycaretaker` (`ChildFirstName`, `ChildLastName`, `SecondaryCaretakerFirstName`, `SecondaryCaretakerLastName`) VALUES ('Dante','Lorenzo','Sofia','Lorenzo');
INSERT INTO `childtosecondarycaretaker` (`ChildFirstName`, `ChildLastName`, `SecondaryCaretakerFirstName`, `SecondaryCaretakerLastName`) VALUES ('Leo','Lorenzo','Sofia','Lorenzo');
INSERT INTO `childtosecondarycaretaker` (`ChildFirstName`, `ChildLastName`, `SecondaryCaretakerFirstName`, `SecondaryCaretakerLastName`) VALUES ('Mahima','Patel','Urmila','Kapoor');
INSERT INTO `childtosecondarycaretaker` (`ChildFirstName`, `ChildLastName`, `SecondaryCaretakerFirstName`, `SecondaryCaretakerLastName`) VALUES ('Lucas','Yu','Wang','Yu');
INSERT INTO `childtosecondarycaretaker` (`ChildFirstName`, `ChildLastName`, `SecondaryCaretakerFirstName`, `SecondaryCaretakerLastName`) VALUES ('Arthur','Yu','Wenyung','Yu');
INSERT INTO `childtosecondarycaretaker` (`ChildFirstName`, `ChildLastName`, `SecondaryCaretakerFirstName`, `SecondaryCaretakerLastName`) VALUES ('Henry','Yu','Wenyung','Yu');
INSERT INTO `childtosecondarycaretaker` (`ChildFirstName`, `ChildLastName`, `SecondaryCaretakerFirstName`, `SecondaryCaretakerLastName`) VALUES ('Julian','Yu','Wenyung','Yu');
INSERT INTO `childtosecondarycaretaker` (`ChildFirstName`, `ChildLastName`, `SecondaryCaretakerFirstName`, `SecondaryCaretakerLastName`) VALUES ('Lucas','Yu','Wenyung','Yu');
/*!40000 ALTER TABLE `childtosecondarycaretaker` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `logincredentials`
--

LOCK TABLES `logincredentials` WRITE;
/*!40000 ALTER TABLE `logincredentials` DISABLE KEYS */;
INSERT INTO `logincredentials` (`Username`, `Email`, `Password`, `Role`) VALUES ('Admin12','smart.children.app@gmail.com','120000:Bic4P8pQuPazfMlRtFPsHg==:cpvF8teyyiKtKkMhQrdkWq6TmpZCo0BcM+rY5Dd10yc=','Admin');
INSERT INTO `logincredentials` (`Username`, `Email`, `Password`, `Role`) VALUES ('AlMu86','smart.children.app@gmail.com','120000:71bNz1Rhcevz8/9ei7Ss1Q==:6ahhRKLUCHlm9/w7pcF2YKyqVN9PkTWdiXNtg8HBDhI=','Staff');
INSERT INTO `logincredentials` (`Username`, `Email`, `Password`, `Role`) VALUES ('AlMu98','smart.children.app@gmail.com','120000:SYCINbzCHwkBZDAIK5tjGQ==:pQNH8JgsI1rJqomjeZ0FFhqUUCrfrLQpSkn3WC8qqgk=','Staff');
INSERT INTO `logincredentials` (`Username`, `Email`, `Password`, `Role`) VALUES ('AmRi22','smart.children.app@gmail.com','120000:n5igXsu2EFSErXd7hXQAYQ==:dulpFYjitYHF/q4RJVPOusRF7oqPU9nWNEPb5H7BRGk=','Caretaker');
INSERT INTO `logincredentials` (`Username`, `Email`, `Password`, `Role`) VALUES ('AmRi45','smart.children.app@gmail.com','120000:CGWQEfd0MrBkqQcYhsywMg==:ZndG7EH3HHkzcgImYtKTyNO0zWjG78KaIzAMa2kDGiU=','Staff');
INSERT INTO `logincredentials` (`Username`, `Email`, `Password`, `Role`) VALUES ('AvYu39','smart.children.app@gmail.com','120000:R7UWRuWV3CeffGpFysGVog==:PbbaZ/qbx1qQnHZf6JMnOkA8c+NYf73rZIiKAaoqLhQ=','Caretaker');
INSERT INTO `logincredentials` (`Username`, `Email`, `Password`, `Role`) VALUES ('BeLo97','smart.children.app@gmail.com','120000:Udcq1GSlLkV8TIoxZQex0A==:z9/F60+VP0GTz4PzRzV4AjOl5bgWSxD3HlircbIztKk=','Caretaker');
INSERT INTO `logincredentials` (`Username`, `Email`, `Password`, `Role`) VALUES ('DaJo92','smart.children.app@gmail.com','120000:5sGbsWB9rJFZTt+lWlllRQ==:ET8YPpxXJZdDPaJnVZ9uECs9tCNYzDvovP8bQAiJ570=','Caretaker');
INSERT INTO `logincredentials` (`Username`, `Email`, `Password`, `Role`) VALUES ('DaLo91','smart.children.app@gmail.com','120000:+EhUNG384Oi0aFCTr2QXug==:siMZDM7mwIySv2QQV1Ppx+JgLjc+PLLGyDg2D/QE1wo=','Staff');
INSERT INTO `logincredentials` (`Username`, `Email`, `Password`, `Role`) VALUES ('DaYu64','smart.children.app@gmail.com','120000:k23NWeCLo6UVFcLndJMauA==:x/3kPU4sVAMlTW1RwQAHDaGqXoJHjs8Hk7xX+hnUykU=','Caretaker');
INSERT INTO `logincredentials` (`Username`, `Email`, `Password`, `Role`) VALUES ('ElDa13','smart.children.app@gmail.com','120000:QDCdcSbNRBLMKmp+UDn3xA==:vm3vxseAXEvnmKf9bAxpzYTPDJMeMuW1+SPT7hLQ5qc=','Caretaker');
INSERT INTO `logincredentials` (`Username`, `Email`, `Password`, `Role`) VALUES ('EmSa80','smart.children.app@gmail.com','120000:GGLsqd70L8S1yU/kVDWjjw==:uGnKuA8EZYEUAuQA12Gh+blayT0/LplitFdatIewcWQ=','Staff');
INSERT INTO `logincredentials` (`Username`, `Email`, `Password`, `Role`) VALUES ('FaKh92','smart.children.app@gmail.com','120000:aYM5oX5aAfgLeJr7cFQFvg==:a9I9cqYuam8jch7RxYGVPG7e6f8nwU3H7uKn9jYLtpo=','Caretaker');
INSERT INTO `logincredentials` (`Username`, `Email`, `Password`, `Role`) VALUES ('GaGa32','smart.children.app@gmail.com','120000:Oo2qT7D3j0sJkIHgn7LNmw==:7A5/cIhgsHuobkPWqRoMY5c0pX+3xB0rVaIWw63RcuU=','Caretaker');
INSERT INTO `logincredentials` (`Username`, `Email`, `Password`, `Role`) VALUES ('HaDa72','smart.children.app@gmail.com','120000:cP9jZAXffn2fPjT46yVQew==:xQ+Oyrtkp/f44qAwqNaI8JgBwlH7gatsik6SgKuZe88=','Caretaker');
INSERT INTO `logincredentials` (`Username`, `Email`, `Password`, `Role`) VALUES ('IbKh35','smart.children.app@gmail.com','120000:lw2ka1ieUWA3xwR9KfZi8g==:Kg5qZoug3UAbFclCNFZ2b0MxE8cH511L1fAjWLjv2qk=','Caretaker');
INSERT INTO `logincredentials` (`Username`, `Email`, `Password`, `Role`) VALUES ('JaDa78','smart.children.app@gmail.com','120000:esEf8KH9+qQJzjZXGNCSbw==:8Z/b2GcESGBfLBDgMA71r2ol16s2ep55+rVgn3sOy10=','Caretaker');
INSERT INTO `logincredentials` (`Username`, `Email`, `Password`, `Role`) VALUES ('JaneD03','smart.children.app@gmail.com','120000:9IMynQdW6c6IS6urvEiK+w==:t9vzfhoq3YDDBG8oxxoi7ZTEF14rFROwJDc2KnPTXow=','Caretaker');
INSERT INTO `logincredentials` (`Username`, `Email`, `Password`, `Role`) VALUES ('JohnD03','smart.children.app@gmail.com','120000:XILn45LAk73RYxI0YrzulQ==:ASygjkAhSTLMzYMRzufX3ECEuf5G2v9o80E+2D/peAk=','Staff');
INSERT INTO `logincredentials` (`Username`, `Email`, `Password`, `Role`) VALUES ('JoSm57','smart.children.app@gmail.com','120000:dBe5ikD93QaZugesXCqUVw==:Nu2Mqc2ioX1l+vZyqy8p3hHK623Iz10ZFlKOK9a5kxQ=','Caretaker');
INSERT INTO `logincredentials` (`Username`, `Email`, `Password`, `Role`) VALUES ('LuGa48','smart.children.app@gmail.com','120000:zSyXSojGwv/qTvZRqjNYQQ==:4+h6Fpoa3QArC1DvlY4sg/zG1VdS8hcL2BKf85ntOag=','Caretaker');
INSERT INTO `logincredentials` (`Username`, `Email`, `Password`, `Role`) VALUES ('LuMi90','smart.children.app@gmail.com','120000:a68jgUn8Yh/dQRCjh59Zdw==:TOfPVW6xTpcXBVR7H9Oi7PhA+P6i3gia+POcR/0hCoA=','Staff');
INSERT INTO `logincredentials` (`Username`, `Email`, `Password`, `Role`) VALUES ('MaCl12','smart.children.app@gmail.com','120000:B4P6Q2BseReaBeA/CiGHog==:WT3E54NgaQWF71B8Ubjuj8Mp1aaGyveqzh5tMcPINJw=','Staff');
INSERT INTO `logincredentials` (`Username`, `Email`, `Password`, `Role`) VALUES ('MaGa64','smart.children.app@gmail.com','120000:ujr+L0hWuJyml7VuFdBA+A==:a6Hz5CoIwTdt+kTY+yIMClZ5C5rvV8kbR1dwFwtdseY=','Caretaker');
INSERT INTO `logincredentials` (`Username`, `Email`, `Password`, `Role`) VALUES ('MaJo77','smart.children.app@gmail.com','120000:yapopAyjMpmgOEFQatB2GQ==:KcBfrTZb1ZboDVaOa3+micheA69Wf5d1d2dVcwkrXMQ=','Caretaker');
INSERT INTO `logincredentials` (`Username`, `Email`, `Password`, `Role`) VALUES ('MaMa88','smart.children.app@gmail.com','120000:tS23Io94j+NkLA2TOQPIFg==:ItvbYIqIaHva0FDBcVRMl1xWQKGpSFsvceH5znDYiW0=','Caretaker');
INSERT INTO `logincredentials` (`Username`, `Email`, `Password`, `Role`) VALUES ('MarkP01','smart.children.app@gmail.com','120000:0uc+L+oBV0dRug2NEf32RQ==:m2NkOyFRyKYWZQuRJek7RRaIoUDvrmBG0smM/amuB1w=','Caretaker');
INSERT INTO `logincredentials` (`Username`, `Email`, `Password`, `Role`) VALUES ('NaJu43','smart.children.app@gmail.com','120000:Qw+IkFM+YEBgcLNwQzkZvA==:uiPpdu3D4x0PBXXXP4h21hrIDC3PLM9UQ5Ns/jjonUk=','Staff');
INSERT INTO `logincredentials` (`Username`, `Email`, `Password`, `Role`) VALUES ('NaRu82','smart.children.app@gmail.com','120000:oE42ZD1LYffp/nSysIcNdg==:LTwwUl8/lBwhYGaEIauvUOgMt63AEZOiC8owz7PbT10=','Staff');
INSERT INTO `logincredentials` (`Username`, `Email`, `Password`, `Role`) VALUES ('NoKh43','smart.children.app@gmail.com','120000:u0btJfza/sZah6SfHsM0EA==:H48a+Huh1QQ1OLb6lrN7t0wlqN7gcXohNi3/m19FdlQ=','Caretaker');
INSERT INTO `logincredentials` (`Username`, `Email`, `Password`, `Role`) VALUES ('PaWi51','smart.children.app@gmail.com','120000:3qrS/LfCu/4K/V8mXlavaw==:oR+O3gIdzFAqHbtu+G8YuIGX3z3hYcj51UTLRQMfWZo=','Staff');
INSERT INTO `logincredentials` (`Username`, `Email`, `Password`, `Role`) VALUES ('RaKa90','smart.children.app@gmail.com','120000:4huwrSPCjDezbrLzdTKrlQ==:pTHozDTuvUVxbB+N7ADtyvUKwv5B2QlLJv/HwQUTZEg=','Caretaker');
INSERT INTO `logincredentials` (`Username`, `Email`, `Password`, `Role`) VALUES ('RaMa80','smart.children.app@gmail.com','120000:8+jJCbAIxRozB0+TTOdnjQ==:omMxGJu8d64QKdbIOm1twGRltaZcNE9FnTM3+GMbNtY=','Caretaker');
INSERT INTO `logincredentials` (`Username`, `Email`, `Password`, `Role`) VALUES ('RaMo92','smart.children.app@gmail.com','120000:1PcMuARR1ofc7dgYGNAlOQ==:qmLmnXq2OD0AtAuk7EMl2FGNMWNDKlfYlVgGdH8ouTY=','Staff');
INSERT INTO `logincredentials` (`Username`, `Email`, `Password`, `Role`) VALUES ('SaGa88','smart.children.app@gmail.com','120000:pE+xgbR/T3adlNOnr1UIEw==:WXcg0WJhY2xtukzJIADmWPOrlnaWdKlB7WQFh+PlXOc=','Caretaker');
INSERT INTO `logincredentials` (`Username`, `Email`, `Password`, `Role`) VALUES ('SaJo68','smart.children.app@gmail.com','120000:ifzrCe6pHkCDdemW0qob/g==:9mGG+eWy2HaqBIvAgBU/bPTntxKTqRz35citzH/e77o=','Caretaker');
INSERT INTO `logincredentials` (`Username`, `Email`, `Password`, `Role`) VALUES ('SaraK09','smart.children.app@gmail.com','120000:qqusZ9U23HnvRYbbi3EvBg==:LLTUAp492TFex48Gg98T3FVOL0SQ8Hb2GaxGW74I9h0=','Staff');
INSERT INTO `logincredentials` (`Username`, `Email`, `Password`, `Role`) VALUES ('SaSm80','smart.children.app@gmail.com','120000:bCxnFhBJQKtgKJjWfpBLvg==:VSj5vILtxk6I9GbPpN8beBzkEeYrkSztapqwEkb39F0=','Caretaker');
INSERT INTO `logincredentials` (`Username`, `Email`, `Password`, `Role`) VALUES ('Staff12','smart.children.app@gmail.com','120000:vsmIawJgx8RZ1VFySB0+iQ==:VXgjqpP9m2sIy/bhVpirrip/Q2zDF8FfBseQwtF5HFI=','Staff');
INSERT INTO `logincredentials` (`Username`, `Email`, `Password`, `Role`) VALUES ('UrKa17','smart.children.app@gmail.com','120000:3nGUp/P3rS2bFTAWvXH+FQ==:UvNpP8FBHtCCkFWPO05WrFgylSFkRFw9o1zK2BAq2SY=','Caretaker');
INSERT INTO `logincredentials` (`Username`, `Email`, `Password`, `Role`) VALUES ('WaRi47','smart.children.app@gmail.com','120000:x1lSH6ZC5WwhDeJWWquOGg==:I4HpXT/A7ONy4a3s4zP6unv2nDD2HNe5U4vyYrcmu/M=','Caretaker');
INSERT INTO `logincredentials` (`Username`, `Email`, `Password`, `Role`) VALUES ('WaYu92','smart.children.app@gmail.com','120000:ojsbcUfQ+1kFGfxPh0RxdA==:IxCpXagj/fc8RftcLz90ZoRpAc+W16Nv6dr4crifVME=','Caretaker');
INSERT INTO `logincredentials` (`Username`, `Email`, `Password`, `Role`) VALUES ('YaZh45','smart.children.app@gmail.com','120000:TF+PJ5bx6HiwrGv4KN4mmg==:TWOdaho+ogZAYLb670JIPmvDblV415pKOoF+P0Zf7Mo=','Staff');
/*!40000 ALTER TABLE `logincredentials` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `medications`
--

LOCK TABLES `medications` WRITE;
/*!40000 ALTER TABLE `medications` DISABLE KEYS */;
INSERT INTO `medications` (`ChildFirstName`, `ChildLastName`, `Name`, `Directions`, `Dosage`, `Notes`) VALUES ('Emma','Doe','Tylenol','1x every 3 hours','50 ml',NULL);
/*!40000 ALTER TABLE `medications` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `paymentrecords`
--

LOCK TABLES `paymentrecords` WRITE;
/*!40000 ALTER TABLE `paymentrecords` DISABLE KEYS */;
INSERT INTO `paymentrecords` (`PaymentID`, `ChildFirstName`, `ChildLastName`, `AmountDue`, `AmountPaid`, `Status`, `RecordedAt`, `PaidAt`, `DueDate`) VALUES (1,'Emma','Doe',250.00,250.00,'Paid','2026-10-01 09:00:00','2026-10-03 12:30:00','2026-12-14 11:59:00');
INSERT INTO `paymentrecords` (`PaymentID`, `ChildFirstName`, `ChildLastName`, `AmountDue`, `AmountPaid`, `Status`, `RecordedAt`, `PaidAt`, `DueDate`) VALUES (2,'Noah','Doe',250.00,100.00,'Partial','2026-10-01 09:00:00','2026-10-05 10:15:00','2026-10-14 11:59:00');
INSERT INTO `paymentrecords` (`PaymentID`, `ChildFirstName`, `ChildLastName`, `AmountDue`, `AmountPaid`, `Status`, `RecordedAt`, `PaidAt`, `DueDate`) VALUES (3,'Lucas','Perez',275.00,0.00,'Pending','2026-10-01 09:00:00',NULL,NULL);
INSERT INTO `paymentrecords` (`PaymentID`, `ChildFirstName`, `ChildLastName`, `AmountDue`, `AmountPaid`, `Status`, `RecordedAt`, `PaidAt`, `DueDate`) VALUES (4,'Noah','Doe',300.00,2.00,'Partial','2026-10-01 09:00:00','2026-10-05 10:15:00','2026-10-14 11:59:00');
/*!40000 ALTER TABLE `paymentrecords` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `primarycaretakerrecord`
--

LOCK TABLES `primarycaretakerrecord` WRITE;
/*!40000 ALTER TABLE `primarycaretakerrecord` DISABLE KEYS */;
INSERT INTO `primarycaretakerrecord` (`FirstName`, `LastName`, `Email`, `PhoneNumber`, `AddressLine1`, `AddressLine2`, `City`, `State`, `ZipCode`, `Username`, `ArchivedStatus`) VALUES ('Amber','Richardson','smart.children.app@gmail.com','5643896622','7721 57th Ave',NULL,'Seattle','NE','98115','AmRi22','Active');
INSERT INTO `primarycaretakerrecord` (`FirstName`, `LastName`, `Email`, `PhoneNumber`, `AddressLine1`, `AddressLine2`, `City`, `State`, `ZipCode`, `Username`, `ArchivedStatus`) VALUES ('Avon','Yu','smart.children.app@gmail.com','2063219966','1721 Ferry Ave SW',NULL,'Seattle','WA','98116','AvYu39','Active');
INSERT INTO `primarycaretakerrecord` (`FirstName`, `LastName`, `Email`, `PhoneNumber`, `AddressLine1`, `AddressLine2`, `City`, `State`, `ZipCode`, `Username`, `ArchivedStatus`) VALUES ('Beatrice','Lorenzo','smart.children.app@gmail.com','5642341762','1990 Magnolia Blvd',NULL,'Seattle','WA','98199','BeLo97','Active');
INSERT INTO `primarycaretakerrecord` (`FirstName`, `LastName`, `Email`, `PhoneNumber`, `AddressLine1`, `AddressLine2`, `City`, `State`, `ZipCode`, `Username`, `ArchivedStatus`) VALUES ('Daniel','Johnson','smart.children.app@gmail.com','2066120221','1637 33rd Ave',NULL,'Seattle','WA','98122','DaJo92','Active');
INSERT INTO `primarycaretakerrecord` (`FirstName`, `LastName`, `Email`, `PhoneNumber`, `AddressLine1`, `AddressLine2`, `City`, `State`, `ZipCode`, `Username`, `ArchivedStatus`) VALUES ('David','Yu','smart.children.app@gmail.com','2062225555','1721 Ferry Ave SW',NULL,'Seattle','WA','98116','DaYu64','Active');
INSERT INTO `primarycaretakerrecord` (`FirstName`, `LastName`, `Email`, `PhoneNumber`, `AddressLine1`, `AddressLine2`, `City`, `State`, `ZipCode`, `Username`, `ArchivedStatus`) VALUES ('Elisa','Davis','smart.children.app@gmail.com','5642658882','1920 4th Ave',NULL,'Seattle','WA','98101','ElDa13','Active');
INSERT INTO `primarycaretakerrecord` (`FirstName`, `LastName`, `Email`, `PhoneNumber`, `AddressLine1`, `AddressLine2`, `City`, `State`, `ZipCode`, `Username`, `ArchivedStatus`) VALUES ('Fatima','Khan','smart.children.app@gmail.com','5641231212','5031 39th Ave NE',NULL,'Seattle','WA','98105','FaKh92','Active');
INSERT INTO `primarycaretakerrecord` (`FirstName`, `LastName`, `Email`, `PhoneNumber`, `AddressLine1`, `AddressLine2`, `City`, `State`, `ZipCode`, `Username`, `ArchivedStatus`) VALUES ('Gabriela','Garcia','smart.children.app@gmail.com','2065333355','700 McGill Blvd E',NULL,'Seattle','WA','98112','GaGa32','Active');
INSERT INTO `primarycaretakerrecord` (`FirstName`, `LastName`, `Email`, `PhoneNumber`, `AddressLine1`, `AddressLine2`, `City`, `State`, `ZipCode`, `Username`, `ArchivedStatus`) VALUES ('Hannah','Davis','smart.children.app@gmail.com','5642096419','1920 4th Ave, Seattle, WA',NULL,'Seattle','WA','98101','HaDa72','Active');
INSERT INTO `primarycaretakerrecord` (`FirstName`, `LastName`, `Email`, `PhoneNumber`, `AddressLine1`, `AddressLine2`, `City`, `State`, `ZipCode`, `Username`, `ArchivedStatus`) VALUES ('Ibrahim','Khan','smart.children.app@gmail.com','5647261029','5031 39th Ave NE',NULL,'Seattle','WA','98105','IbKh35','Active');
INSERT INTO `primarycaretakerrecord` (`FirstName`, `LastName`, `Email`, `PhoneNumber`, `AddressLine1`, `AddressLine2`, `City`, `State`, `ZipCode`, `Username`, `ArchivedStatus`) VALUES ('James','Davis','smart.children.app@gmail.com','2068784232','1920 4th Ave',NULL,'Seattle','WA','98101','JaDa78','Active');
INSERT INTO `primarycaretakerrecord` (`FirstName`, `LastName`, `Email`, `PhoneNumber`, `AddressLine1`, `AddressLine2`, `City`, `State`, `ZipCode`, `Username`, `ArchivedStatus`) VALUES ('Jane','Doe','smart.children.app@gmail.com','3334546980','2520 PRESERVE TRL',NULL,'CEDAR PARK','TX','78613','JaneD03','Active');
INSERT INTO `primarycaretakerrecord` (`FirstName`, `LastName`, `Email`, `PhoneNumber`, `AddressLine1`, `AddressLine2`, `City`, `State`, `ZipCode`, `Username`, `ArchivedStatus`) VALUES ('Joe','Smithson','smart.children.app@gmail.com','2068723901','8555 16th Ave NW',NULL,'Seattle','WA','98117','JoSm57','Active');
INSERT INTO `primarycaretakerrecord` (`FirstName`, `LastName`, `Email`, `PhoneNumber`, `AddressLine1`, `AddressLine2`, `City`, `State`, `ZipCode`, `Username`, `ArchivedStatus`) VALUES ('Lucas','Garcia','smart.children.app@gmail.com','2062062061','700 McGill Blvd E',NULL,'Seattle','WA','98112','LuGa48','Active');
INSERT INTO `primarycaretakerrecord` (`FirstName`, `LastName`, `Email`, `PhoneNumber`, `AddressLine1`, `AddressLine2`, `City`, `State`, `ZipCode`, `Username`, `ArchivedStatus`) VALUES ('Mark','Perez','smart.children.app@gmail.com','5125550142','118 Oak Meadow Dr','Apt 4','AUSTIN','TX','78701','MarkP01','Active');
INSERT INTO `primarycaretakerrecord` (`FirstName`, `LastName`, `Email`, `PhoneNumber`, `AddressLine1`, `AddressLine2`, `City`, `State`, `ZipCode`, `Username`, `ArchivedStatus`) VALUES ('Mary','Marcos','smart.children.app@gmail.com','5647751267','4464 Whitman Ave',NULL,'Seattle','WA','98103','MaMa88','Active');
INSERT INTO `primarycaretakerrecord` (`FirstName`, `LastName`, `Email`, `PhoneNumber`, `AddressLine1`, `AddressLine2`, `City`, `State`, `ZipCode`, `Username`, `ArchivedStatus`) VALUES ('Mateo','Garcia','smart.children.app@gmail.com','2063003001','700 McGill Blvd E',NULL,'Seattle','WA','98112','MaGa64','Active');
INSERT INTO `primarycaretakerrecord` (`FirstName`, `LastName`, `Email`, `PhoneNumber`, `AddressLine1`, `AddressLine2`, `City`, `State`, `ZipCode`, `Username`, `ArchivedStatus`) VALUES ('Matthew','Johnson','smart.children.app@gmail.com','2060129345','1637 33rd Ave',NULL,'Seattle','WA','98122','MaJo77','Active');
INSERT INTO `primarycaretakerrecord` (`FirstName`, `LastName`, `Email`, `PhoneNumber`, `AddressLine1`, `AddressLine2`, `City`, `State`, `ZipCode`, `Username`, `ArchivedStatus`) VALUES ('Noor','Khan','smart.children.app@gmail.com','5644544545','5031 39th Ave NE',NULL,'Seattle','WA','98105','NoKh43','Active');
INSERT INTO `primarycaretakerrecord` (`FirstName`, `LastName`, `Email`, `PhoneNumber`, `AddressLine1`, `AddressLine2`, `City`, `State`, `ZipCode`, `Username`, `ArchivedStatus`) VALUES ('Rafael','Marcos','smart.children.app@gmail.com','5647758889','4464 Whitman Ave',NULL,'Seattle','WA','98103','RaMa80','Active');
INSERT INTO `primarycaretakerrecord` (`FirstName`, `LastName`, `Email`, `PhoneNumber`, `AddressLine1`, `AddressLine2`, `City`, `State`, `ZipCode`, `Username`, `ArchivedStatus`) VALUES ('Ravi','Kapoor','smart.children.app@gmail.com','2069029911','3611 30th Ave West',NULL,'Seattle','WA','98199','RaKa90','Active');
INSERT INTO `primarycaretakerrecord` (`FirstName`, `LastName`, `Email`, `PhoneNumber`, `AddressLine1`, `AddressLine2`, `City`, `State`, `ZipCode`, `Username`, `ArchivedStatus`) VALUES ('Santiago','Garcia','smart.children.app@gmail.com','2069879876','700 McGill Blvd E',NULL,'Seattle','WA','98122','SaGa88','Active');
INSERT INTO `primarycaretakerrecord` (`FirstName`, `LastName`, `Email`, `PhoneNumber`, `AddressLine1`, `AddressLine2`, `City`, `State`, `ZipCode`, `Username`, `ArchivedStatus`) VALUES ('Sarah','Johnson','smart.children.app@gmail.com','2068375463','1637 33rd Ave',NULL,'Seattle','WA','98122','SaJo68','Active');
INSERT INTO `primarycaretakerrecord` (`FirstName`, `LastName`, `Email`, `PhoneNumber`, `AddressLine1`, `AddressLine2`, `City`, `State`, `ZipCode`, `Username`, `ArchivedStatus`) VALUES ('Sarah','Smithson','smart.children.app@gmail.com','2061116104','8555 16th Ave NW',NULL,'Seattle','WA','98117','SaSm80','Active');
INSERT INTO `primarycaretakerrecord` (`FirstName`, `LastName`, `Email`, `PhoneNumber`, `AddressLine1`, `AddressLine2`, `City`, `State`, `ZipCode`, `Username`, `ArchivedStatus`) VALUES ('Urmila','Kapoor','smart.children.app@gmail.com','2060128734','3611 30th Ave West',NULL,'Seattle','WA','98116','UrKa17','Active');
INSERT INTO `primarycaretakerrecord` (`FirstName`, `LastName`, `Email`, `PhoneNumber`, `AddressLine1`, `AddressLine2`, `City`, `State`, `ZipCode`, `Username`, `ArchivedStatus`) VALUES ('Walker','Richardson','smart.children.app@gmail.com','5640127543','7721 57th Ave',NULL,'Seattle','NE','7721','WaRi47','Active');
INSERT INTO `primarycaretakerrecord` (`FirstName`, `LastName`, `Email`, `PhoneNumber`, `AddressLine1`, `AddressLine2`, `City`, `State`, `ZipCode`, `Username`, `ArchivedStatus`) VALUES ('Wang','Yu','smart.children.app@gmail.com','2063983030','1721 Ferry Ave SW',NULL,'Seattle','WA','98116','WaYu92','Active');
/*!40000 ALTER TABLE `primarycaretakerrecord` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `removechildrequestsqueue`
--

LOCK TABLES `removechildrequestsqueue` WRITE;
/*!40000 ALTER TABLE `removechildrequestsqueue` DISABLE KEYS */;
INSERT INTO `removechildrequestsqueue` (`FirstName`, `LastName`, `AddedAt`) VALUES ('Noah','Doe','2026-10-19 19:00:00.000000');
/*!40000 ALTER TABLE `removechildrequestsqueue` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `removeuserrequestsqueue`
--

LOCK TABLES `removeuserrequestsqueue` WRITE;
/*!40000 ALTER TABLE `removeuserrequestsqueue` DISABLE KEYS */;
/*!40000 ALTER TABLE `removeuserrequestsqueue` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `secondarycaretakerrecord`
--

LOCK TABLES `secondarycaretakerrecord` WRITE;
/*!40000 ALTER TABLE `secondarycaretakerrecord` DISABLE KEYS */;
INSERT INTO `secondarycaretakerrecord` (`FirstName`, `LastName`, `Email`, `PhoneNumber`, `AddressLine1`, `AddressLine2`, `City`, `State`, `ZipCode`, `ArchivedStatus`) VALUES ('Alice','Smith','smart.children.app@gmail.com','3482248918','45 Applewood Ct','Apt 225','Dallas','TX','75201','Active');
INSERT INTO `secondarycaretakerrecord` (`FirstName`, `LastName`, `Email`, `PhoneNumber`, `AddressLine1`, `AddressLine2`, `City`, `State`, `ZipCode`, `ArchivedStatus`) VALUES ('Amber','Richardson','smart.children.app@gmail.com','5647120081','7721 57th Ave',NULL,'Seattle','NE','98115','Active');
INSERT INTO `secondarycaretakerrecord` (`FirstName`, `LastName`, `Email`, `PhoneNumber`, `AddressLine1`, `AddressLine2`, `City`, `State`, `ZipCode`, `ArchivedStatus`) VALUES ('Amilia','Richardson','smart.children.app@gmail.com','564712081','7721 57th Ave',NULL,'Seattle','NE','98115','Active');
INSERT INTO `secondarycaretakerrecord` (`FirstName`, `LastName`, `Email`, `PhoneNumber`, `AddressLine1`, `AddressLine2`, `City`, `State`, `ZipCode`, `ArchivedStatus`) VALUES ('Avon','Yu','smart.children.app@gmail.com','2063219966','1721 Ferry Ave SW',NULL,'Seattle','WA','98116','Active');
INSERT INTO `secondarycaretakerrecord` (`FirstName`, `LastName`, `Email`, `PhoneNumber`, `AddressLine1`, `AddressLine2`, `City`, `State`, `ZipCode`, `ArchivedStatus`) VALUES ('Daniel','Johnson','smart.children.app@gmail.com','2066120221','1637 33rd Ave',NULL,'Seattle','WA','98122','Active');
INSERT INTO `secondarycaretakerrecord` (`FirstName`, `LastName`, `Email`, `PhoneNumber`, `AddressLine1`, `AddressLine2`, `City`, `State`, `ZipCode`, `ArchivedStatus`) VALUES ('David','Yu','smart.children.app@gmail.com','2062225555','1721 Ferry Ave SW',NULL,'Seattle','WA','98116','Active');
INSERT INTO `secondarycaretakerrecord` (`FirstName`, `LastName`, `Email`, `PhoneNumber`, `AddressLine1`, `AddressLine2`, `City`, `State`, `ZipCode`, `ArchivedStatus`) VALUES ('Fatima','Khan','smart.children.app@gmail.com','5641231212','5031 39th Ave NE',NULL,'Seattle','WA','98105','Active');
INSERT INTO `secondarycaretakerrecord` (`FirstName`, `LastName`, `Email`, `PhoneNumber`, `AddressLine1`, `AddressLine2`, `City`, `State`, `ZipCode`, `ArchivedStatus`) VALUES ('Ibrahim','Khan','smart.children.app@gmail.com','5647261029','5031 39th Ave NE',NULL,'Seattle','WA','98105','Active');
INSERT INTO `secondarycaretakerrecord` (`FirstName`, `LastName`, `Email`, `PhoneNumber`, `AddressLine1`, `AddressLine2`, `City`, `State`, `ZipCode`, `ArchivedStatus`) VALUES ('James','Davis','smart.children.app@gmail.com','2068784232','1920 4th Ave',NULL,'Seattle','WA','98101','Active');
INSERT INTO `secondarycaretakerrecord` (`FirstName`, `LastName`, `Email`, `PhoneNumber`, `AddressLine1`, `AddressLine2`, `City`, `State`, `ZipCode`, `ArchivedStatus`) VALUES ('Joe','Smithson','smart.children.app@gmail.com','2068723901','8555 16th Ave NW',NULL,'Seattle','WA','98117','Active');
INSERT INTO `secondarycaretakerrecord` (`FirstName`, `LastName`, `Email`, `PhoneNumber`, `AddressLine1`, `AddressLine2`, `City`, `State`, `ZipCode`, `ArchivedStatus`) VALUES ('Lucas','Garcia','smart.children.app@gmail.com','2062062061','700 McGill Blvd E',NULL,'Seattle','WA','98112','Active');
INSERT INTO `secondarycaretakerrecord` (`FirstName`, `LastName`, `Email`, `PhoneNumber`, `AddressLine1`, `AddressLine2`, `City`, `State`, `ZipCode`, `ArchivedStatus`) VALUES ('Mary','Marcos','smart.children.app@gmail.com','5647751267','4464 Whitman Ave',NULL,'Seattle','WA','98103','Active');
INSERT INTO `secondarycaretakerrecord` (`FirstName`, `LastName`, `Email`, `PhoneNumber`, `AddressLine1`, `AddressLine2`, `City`, `State`, `ZipCode`, `ArchivedStatus`) VALUES ('Mateo','Garcia','smart.children.app@gmail.com','2063003001','700 McGill Blvd E',NULL,'Seattle','WA','98112','Active');
INSERT INTO `secondarycaretakerrecord` (`FirstName`, `LastName`, `Email`, `PhoneNumber`, `AddressLine1`, `AddressLine2`, `City`, `State`, `ZipCode`, `ArchivedStatus`) VALUES ('Miguel','Garcia','smart.children.app@gmail.com','2067127901','700 McGill Blvd E',NULL,'Seattle','WA','98112','Active');
INSERT INTO `secondarycaretakerrecord` (`FirstName`, `LastName`, `Email`, `PhoneNumber`, `AddressLine1`, `AddressLine2`, `City`, `State`, `ZipCode`, `ArchivedStatus`) VALUES ('Noor','Khan','smart.children.app@gmail.com','5644544545','5031 39th Ave NE',NULL,'Seattle','WA','98105','Active');
INSERT INTO `secondarycaretakerrecord` (`FirstName`, `LastName`, `Email`, `PhoneNumber`, `AddressLine1`, `AddressLine2`, `City`, `State`, `ZipCode`, `ArchivedStatus`) VALUES ('Rani','Kapoor','smart.children.app@gmail.com','2065544444','3611 30th Ave West',NULL,'Seattle','WA','98199','Active');
INSERT INTO `secondarycaretakerrecord` (`FirstName`, `LastName`, `Email`, `PhoneNumber`, `AddressLine1`, `AddressLine2`, `City`, `State`, `ZipCode`, `ArchivedStatus`) VALUES ('Ravi','Kapoor','smart.children.app@gmail.com','2069029911','3611 30th Ave Wes',NULL,'Seattle','WA','98199','Active');
INSERT INTO `secondarycaretakerrecord` (`FirstName`, `LastName`, `Email`, `PhoneNumber`, `AddressLine1`, `AddressLine2`, `City`, `State`, `ZipCode`, `ArchivedStatus`) VALUES ('Robert','Perez','smart.children.app@gmail.com','5125550177','900 Lamar Blvd',NULL,'AUSTIN','TX','78703','Active');
INSERT INTO `secondarycaretakerrecord` (`FirstName`, `LastName`, `Email`, `PhoneNumber`, `AddressLine1`, `AddressLine2`, `City`, `State`, `ZipCode`, `ArchivedStatus`) VALUES ('Ruth','Martin','smart.children.app@gmail.com','5649012345','2960 Raymond St SW',NULL,'Seattle','WA','98126','Active');
INSERT INTO `secondarycaretakerrecord` (`FirstName`, `LastName`, `Email`, `PhoneNumber`, `AddressLine1`, `AddressLine2`, `City`, `State`, `ZipCode`, `ArchivedStatus`) VALUES ('Santiago','Garcia','smart.children.app@gmail.com','2069879876','700 McGill Blvd E',NULL,'Seattle','WA','98122','Active');
INSERT INTO `secondarycaretakerrecord` (`FirstName`, `LastName`, `Email`, `PhoneNumber`, `AddressLine1`, `AddressLine2`, `City`, `State`, `ZipCode`, `ArchivedStatus`) VALUES ('Sarah','Johnson','smart.children.app@gmail.com','2068375463','1637 33rd Ave',NULL,'Seattle','WA','98122','Active');
INSERT INTO `secondarycaretakerrecord` (`FirstName`, `LastName`, `Email`, `PhoneNumber`, `AddressLine1`, `AddressLine2`, `City`, `State`, `ZipCode`, `ArchivedStatus`) VALUES ('Sarah','Smithson','smart.children.app@gmail.com','2061116104','8555 16th Ave NW',NULL,'Seattle','WA','98117','Active');
INSERT INTO `secondarycaretakerrecord` (`FirstName`, `LastName`, `Email`, `PhoneNumber`, `AddressLine1`, `AddressLine2`, `City`, `State`, `ZipCode`, `ArchivedStatus`) VALUES ('Sofia','Lorenzo','smart.children.app@gmail.com','5647163682','1990 Magnolia Blvd',NULL,'Seattle','WA','98199','Active');
INSERT INTO `secondarycaretakerrecord` (`FirstName`, `LastName`, `Email`, `PhoneNumber`, `AddressLine1`, `AddressLine2`, `City`, `State`, `ZipCode`, `ArchivedStatus`) VALUES ('Urmila','Kapoor','smart.children.app@gmail.com','2060128734','3611 30th Ave West',NULL,'Seattle','WA','98199','Active');
INSERT INTO `secondarycaretakerrecord` (`FirstName`, `LastName`, `Email`, `PhoneNumber`, `AddressLine1`, `AddressLine2`, `City`, `State`, `ZipCode`, `ArchivedStatus`) VALUES ('Wang','Yu','smart.children.app@gmail.com','2063983030','1721 Ferry Ave SW',NULL,'Seattle','WA','98116','Active');
INSERT INTO `secondarycaretakerrecord` (`FirstName`, `LastName`, `Email`, `PhoneNumber`, `AddressLine1`, `AddressLine2`, `City`, `State`, `ZipCode`, `ArchivedStatus`) VALUES ('Wenyung','Yu','smart.children.app@gmail.com','2063223313','1721 Ferry Ave SW',NULL,'Seattle','WA','98116','Active');
/*!40000 ALTER TABLE `secondarycaretakerrecord` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `staffrecords`
--

LOCK TABLES `staffrecords` WRITE;
/*!40000 ALTER TABLE `staffrecords` DISABLE KEYS */;
INSERT INTO `staffrecords` (`FirstName`, `LastName`, `Email`, `PhoneNumber`, `Username`, `ArchivedStatus`) VALUES ('Alicia','Murphy','smart.children.app@gmail.com','2064694784','AlMu98','Active');
INSERT INTO `staffrecords` (`FirstName`, `LastName`, `Email`, `PhoneNumber`, `Username`, `ArchivedStatus`) VALUES ('David','Lopez','smart.children.app@gmail.com','9725550166','DaLo91','Active');
INSERT INTO `staffrecords` (`FirstName`, `LastName`, `Email`, `PhoneNumber`, `Username`, `ArchivedStatus`) VALUES ('John','Doe','smart.children.app@gmail.com','3451237890','JohnD03','Active');
INSERT INTO `staffrecords` (`FirstName`, `LastName`, `Email`, `PhoneNumber`, `Username`, `ArchivedStatus`) VALUES ('Sara','Kim','smart.children.app@gmail.com','2145550188','SaraK09','Archived');
INSERT INTO `staffrecords` (`FirstName`, `LastName`, `Email`, `PhoneNumber`, `Username`, `ArchivedStatus`) VALUES ('Staff','Member','smart.children.app@gmail.com','4456345690','Staff12','Active');
/*!40000 ALTER TABLE `staffrecords` ENABLE KEYS */;
UNLOCK TABLES;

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

-- Dump completed
