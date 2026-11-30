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
INSERT INTO `addchildrequestsqueue` (`FirstName`, `LastName`, `AddedAt`) VALUES ('Mia','Perez','2026-10-18 16:00:00.000000');
INSERT INTO `addchildrequestsqueue` (`FirstName`, `LastName`, `AddedAt`) VALUES ('Abby','Williams','2026-11-30 03:52:15.988358');
/*!40000 ALTER TABLE `addchildrequestsqueue` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `adduserrequestsqueue`
--

LOCK TABLES `adduserrequestsqueue` WRITE;
/*!40000 ALTER TABLE `adduserrequestsqueue` DISABLE KEYS */;
INSERT INTO `adduserrequestsqueue` (`FirstName`, `LastName`, `AddedAt`) VALUES ('Priya','Nair','2026-10-18 15:00:00.000000');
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
INSERT INTO `childrecords` (`FirstName`, `LastName`, `DateOfBirth`, `PrimaryCaretakerFirstName`, `PrimaryCaretakerLastName`, `Group`, `ArchivedStatus`) VALUES ('Emma','Doe','2021-03-14','Jane','Doe','Sunflowers','Active');
INSERT INTO `childrecords` (`FirstName`, `LastName`, `DateOfBirth`, `PrimaryCaretakerFirstName`, `PrimaryCaretakerLastName`, `Group`, `ArchivedStatus`) VALUES ('Lucas','Perez','2020-11-23','Mark','Perez','Bluebirds','Active');
INSERT INTO `childrecords` (`FirstName`, `LastName`, `DateOfBirth`, `PrimaryCaretakerFirstName`, `PrimaryCaretakerLastName`, `Group`, `ArchivedStatus`) VALUES ('Noah','Doe','2022-07-02','Jane','Doe','Sunflowers','Active');
/*!40000 ALTER TABLE `childrecords` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `childrequests`
--

LOCK TABLES `childrequests` WRITE;
/*!40000 ALTER TABLE `childrequests` DISABLE KEYS */;
INSERT INTO `childrequests` (`FirstName`, `LastName`, `DateOfBirth`, `PrimaryCaretakerFirstName`, `PrimaryCaretakerLastName`, `MedicationInfo`, `Group`, `RequestType`, `RemovalReason`) VALUES ('Abby','Williams','2022-02-09','Jane','Doe','[{\"name\":\"Epipen\",\"dosage\":\"1 Shot\",\"directions\":\"As needed for allergies\",\"notes\":\"Allergic to tylenol\"}]','Sunflowers','Add',NULL);
INSERT INTO `childrequests` (`FirstName`, `LastName`, `DateOfBirth`, `PrimaryCaretakerFirstName`, `PrimaryCaretakerLastName`, `MedicationInfo`, `Group`, `RequestType`, `RemovalReason`) VALUES ('Mia','Perez','2023-01-09','Mark','Perez',NULL,'Ladybugs','Add',NULL);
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
INSERT INTO `childtosecondarycaretaker` (`ChildFirstName`, `ChildLastName`, `SecondaryCaretakerFirstName`, `SecondaryCaretakerLastName`) VALUES ('Lucas','Perez','Robert','Perez');
/*!40000 ALTER TABLE `childtosecondarycaretaker` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `logincredentials`
--

LOCK TABLES `logincredentials` WRITE;
/*!40000 ALTER TABLE `logincredentials` DISABLE KEYS */;
INSERT INTO `logincredentials` (`Username`, `Email`, `Password`, `Role`) VALUES ('Admin12','smart.children.app@gmail.com','120000:Bic4P8pQuPazfMlRtFPsHg==:cpvF8teyyiKtKkMhQrdkWq6TmpZCo0BcM+rY5Dd10yc=','Admin');
INSERT INTO `logincredentials` (`Username`, `Email`, `Password`, `Role`) VALUES ('DaLo91','smart.children.app@gmail.com','120000:+EhUNG384Oi0aFCTr2QXug==:siMZDM7mwIySv2QQV1Ppx+JgLjc+PLLGyDg2D/QE1wo=','Staff');
INSERT INTO `logincredentials` (`Username`, `Email`, `Password`, `Role`) VALUES ('JaneD03','smart.children.app@gmail.com','120000:9IMynQdW6c6IS6urvEiK+w==:t9vzfhoq3YDDBG8oxxoi7ZTEF14rFROwJDc2KnPTXow=','Caretaker');
INSERT INTO `logincredentials` (`Username`, `Email`, `Password`, `Role`) VALUES ('JohnD03','smart.children.app@gmail.com','120000:XILn45LAk73RYxI0YrzulQ==:ASygjkAhSTLMzYMRzufX3ECEuf5G2v9o80E+2D/peAk=','Staff');
INSERT INTO `logincredentials` (`Username`, `Email`, `Password`, `Role`) VALUES ('MarkP01','smart.children.app@gmail.com','120000:0uc+L+oBV0dRug2NEf32RQ==:m2NkOyFRyKYWZQuRJek7RRaIoUDvrmBG0smM/amuB1w=','Caretaker');
INSERT INTO `logincredentials` (`Username`, `Email`, `Password`, `Role`) VALUES ('SaraK09','smart.children.app@gmail.com','120000:qqusZ9U23HnvRYbbi3EvBg==:LLTUAp492TFex48Gg98T3FVOL0SQ8Hb2GaxGW74I9h0=','Staff');
INSERT INTO `logincredentials` (`Username`, `Email`, `Password`, `Role`) VALUES ('Staff12','smart.children.app@gmail.com','120000:vsmIawJgx8RZ1VFySB0+iQ==:VXgjqpP9m2sIy/bhVpirrip/Q2zDF8FfBseQwtF5HFI=','Staff');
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
INSERT INTO `primarycaretakerrecord` (`FirstName`, `LastName`, `Email`, `PhoneNumber`, `AddressLine1`, `AddressLine2`, `City`, `State`, `ZipCode`, `Username`, `ArchivedStatus`) VALUES ('Jane','Doe','smart.children.app@gmail.com','3334546980','2520 PRESERVE TRL',NULL,'CEDAR PARK','TX','78613','JaneD03','Active');
INSERT INTO `primarycaretakerrecord` (`FirstName`, `LastName`, `Email`, `PhoneNumber`, `AddressLine1`, `AddressLine2`, `City`, `State`, `ZipCode`, `Username`, `ArchivedStatus`) VALUES ('Mark','Perez','smart.children.app@gmail.com','5125550142','118 Oak Meadow Dr','Apt 4','AUSTIN','TX','78701','MarkP01','Active');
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
INSERT INTO `removeuserrequestsqueue` (`FirstName`, `LastName`, `AddedAt`) VALUES ('Sara','Kim','2026-10-19 14:30:00.000000');
/*!40000 ALTER TABLE `removeuserrequestsqueue` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `secondarycaretakerrecord`
--

LOCK TABLES `secondarycaretakerrecord` WRITE;
/*!40000 ALTER TABLE `secondarycaretakerrecord` DISABLE KEYS */;
INSERT INTO `secondarycaretakerrecord` (`FirstName`, `LastName`, `Email`, `PhoneNumber`, `AddressLine1`, `AddressLine2`, `City`, `State`, `ZipCode`, `ArchivedStatus`) VALUES ('Alice','Smith','smart.children.app@gmail.com','3482248918','45 Applewood Ct','Apt 225','Dallas','TX','75201','Active');
INSERT INTO `secondarycaretakerrecord` (`FirstName`, `LastName`, `Email`, `PhoneNumber`, `AddressLine1`, `AddressLine2`, `City`, `State`, `ZipCode`, `ArchivedStatus`) VALUES ('Robert','Perez','smart.children.app@gmail.com','5125550177','900 Lamar Blvd',NULL,'AUSTIN','TX','78703','Active');
/*!40000 ALTER TABLE `secondarycaretakerrecord` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `staffrecords`
--

LOCK TABLES `staffrecords` WRITE;
/*!40000 ALTER TABLE `staffrecords` DISABLE KEYS */;
INSERT INTO `staffrecords` (`FirstName`, `LastName`, `Email`, `PhoneNumber`, `Username`, `ArchivedStatus`) VALUES ('David','Lopez','smart.children.app@gmail.com','9725550166','DaLo91','Active');
INSERT INTO `staffrecords` (`FirstName`, `LastName`, `Email`, `PhoneNumber`, `Username`, `ArchivedStatus`) VALUES ('John','Doe','smart.children.app@gmail.com','3451237890','JohnD03','Active');
INSERT INTO `staffrecords` (`FirstName`, `LastName`, `Email`, `PhoneNumber`, `Username`, `ArchivedStatus`) VALUES ('Sara','Kim','smart.children.app@gmail.com','2145550188','SaraK09','Active');
INSERT INTO `staffrecords` (`FirstName`, `LastName`, `Email`, `PhoneNumber`, `Username`, `ArchivedStatus`) VALUES ('Staff','Member','smart.children.app@gmail.com','4456345690','Staff12','Active');
/*!40000 ALTER TABLE `staffrecords` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `userrequests`
--

LOCK TABLES `userrequests` WRITE;
/*!40000 ALTER TABLE `userrequests` DISABLE KEYS */;
INSERT INTO `userrequests` (`FirstName`, `LastName`, `Email`, `PhoneNumber`, `AddressLine1`, `AddressLine2`, `City`, `State`, `ZipCode`, `AccountType`, `RequestType`, `RemovalReason`) VALUES ('Sara','Kim','smart.children.app@gmail.com','2145550188','1200 San Jacinto Blvd',NULL,'AUSTIN','TX','78701','Staff','Removal','Resigned from position');
INSERT INTO `userrequests` (`FirstName`, `LastName`, `Email`, `PhoneNumber`, `AddressLine1`, `AddressLine2`, `City`, `State`, `ZipCode`, `AccountType`, `RequestType`, `RemovalReason`) VALUES ('Priya','Nair','smart.children.app@gmail.com','4695550133','77 Willow Creek Ln',NULL,'PLANO','TX','75024','Caretaker','Add',NULL);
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
