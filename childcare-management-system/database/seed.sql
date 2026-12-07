-- MySQL dump 10.13  Distrib 26.7.0, for Win64 (x86_64)
--
-- Host: localhost    Database: childcare_test
-- ------------------------------------------------------
-- Server version	26.7.0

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
/*!40000 ALTER TABLE `attendancerecord` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `childrecords`
--

LOCK TABLES `childrecords` WRITE;
/*!40000 ALTER TABLE `childrecords` DISABLE KEYS */;
INSERT INTO `childrecords` (`FirstName`, `LastName`, `DateOfBirth`, `PrimaryCaretakerFirstName`, `PrimaryCaretakerLastName`, `Group`, `ArchivedStatus`) VALUES ('Alex','Marcos','2024-12-17','Rafael','Marcos','Unassigned','Active');
INSERT INTO `childrecords` (`FirstName`, `LastName`, `DateOfBirth`, `PrimaryCaretakerFirstName`, `PrimaryCaretakerLastName`, `Group`, `ArchivedStatus`) VALUES ('Julian','Marcos','2023-01-18','Rafael','Marcos','Unassigned','Active');
/*!40000 ALTER TABLE `childrecords` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `childrequests`
--

LOCK TABLES `childrequests` WRITE;
/*!40000 ALTER TABLE `childrequests` DISABLE KEYS */;
/*!40000 ALTER TABLE `childrequests` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `childtosecondarycaretaker`
--

LOCK TABLES `childtosecondarycaretaker` WRITE;
/*!40000 ALTER TABLE `childtosecondarycaretaker` DISABLE KEYS */;
INSERT INTO `childtosecondarycaretaker` (`ChildFirstName`, `ChildLastName`, `SecondaryCaretakerFirstName`, `SecondaryCaretakerLastName`) VALUES ('Alex','Marcos','Mary','Marcos');
/*!40000 ALTER TABLE `childtosecondarycaretaker` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `logincredentials`
--

LOCK TABLES `logincredentials` WRITE;
/*!40000 ALTER TABLE `logincredentials` DISABLE KEYS */;
INSERT INTO `logincredentials` (`Username`, `Email`, `Password`, `Role`) VALUES ('admin12','smart.children.app@gmail.com','120000:Bic4P8pQuPazfMlRtFPsHg==:cpvF8teyyiKtKkMhQrdkWq6TmpZCo0BcM+rY5Dd10yc=','Admin');
INSERT INTO `logincredentials` (`Username`, `Email`, `Password`, `Role`) VALUES ('AlMu86','smart.children.app@gmail.com','120000:71bNz1Rhcevz8/9ei7Ss1Q==:6ahhRKLUCHlm9/w7pcF2YKyqVN9PkTWdiXNtg8HBDhI=','Staff');
INSERT INTO `logincredentials` (`Username`, `Email`, `Password`, `Role`) VALUES ('AmRi45','smart.children.app@gmail.com','120000:CGWQEfd0MrBkqQcYhsywMg==:ZndG7EH3HHkzcgImYtKTyNO0zWjG78KaIzAMa2kDGiU=','Staff');
INSERT INTO `logincredentials` (`Username`, `Email`, `Password`, `Role`) VALUES ('EmSa80','smart.children.app@gmail.com','120000:GGLsqd70L8S1yU/kVDWjjw==:uGnKuA8EZYEUAuQA12Gh+blayT0/LplitFdatIewcWQ=','Staff');
INSERT INTO `logincredentials` (`Username`, `Email`, `Password`, `Role`) VALUES ('LuMi90','smart.children.app@gmail.com','120000:a68jgUn8Yh/dQRCjh59Zdw==:TOfPVW6xTpcXBVR7H9Oi7PhA+P6i3gia+POcR/0hCoA=','Staff');
INSERT INTO `logincredentials` (`Username`, `Email`, `Password`, `Role`) VALUES ('MaCl12','smart.children.app@gmail.com','120000:B4P6Q2BseReaBeA/CiGHog==:WT3E54NgaQWF71B8Ubjuj8Mp1aaGyveqzh5tMcPINJw=','Staff');
INSERT INTO `logincredentials` (`Username`, `Email`, `Password`, `Role`) VALUES ('MaMa88','smart.children.app@gmail.com','120000:tS23Io94j+NkLA2TOQPIFg==:ItvbYIqIaHva0FDBcVRMl1xWQKGpSFsvceH5znDYiW0=','Caretaker');
INSERT INTO `logincredentials` (`Username`, `Email`, `Password`, `Role`) VALUES ('NaJu43','smart.children.app@gmail.com','120000:Qw+IkFM+YEBgcLNwQzkZvA==:uiPpdu3D4x0PBXXXP4h21hrIDC3PLM9UQ5Ns/jjonUk=','Staff');
INSERT INTO `logincredentials` (`Username`, `Email`, `Password`, `Role`) VALUES ('NaRu82','smart.children.app@gmail.com','120000:oE42ZD1LYffp/nSysIcNdg==:LTwwUl8/lBwhYGaEIauvUOgMt63AEZOiC8owz7PbT10=','Staff');
INSERT INTO `logincredentials` (`Username`, `Email`, `Password`, `Role`) VALUES ('PaWi51','smart.children.app@gmail.com','120000:3qrS/LfCu/4K/V8mXlavaw==:oR+O3gIdzFAqHbtu+G8YuIGX3z3hYcj51UTLRQMfWZo=','Staff');
INSERT INTO `logincredentials` (`Username`, `Email`, `Password`, `Role`) VALUES ('RaMa80','smart.children.app@gmail.com','120000:8+jJCbAIxRozB0+TTOdnjQ==:omMxGJu8d64QKdbIOm1twGRltaZcNE9FnTM3+GMbNtY=','Caretaker');
INSERT INTO `logincredentials` (`Username`, `Email`, `Password`, `Role`) VALUES ('RaMo92','smart.children.app@gmail.com','120000:1PcMuARR1ofc7dgYGNAlOQ==:qmLmnXq2OD0AtAuk7EMl2FGNMWNDKlfYlVgGdH8ouTY=','Staff');
INSERT INTO `logincredentials` (`Username`, `Email`, `Password`, `Role`) VALUES ('YaZh45','smart.children.app@gmail.com','120000:TF+PJ5bx6HiwrGv4KN4mmg==:TWOdaho+ogZAYLb670JIPmvDblV415pKOoF+P0Zf7Mo=','Staff');
/*!40000 ALTER TABLE `logincredentials` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `medications`
--

LOCK TABLES `medications` WRITE;
/*!40000 ALTER TABLE `medications` DISABLE KEYS */;
/*!40000 ALTER TABLE `medications` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `paymentrecords`
--

LOCK TABLES `paymentrecords` WRITE;
/*!40000 ALTER TABLE `paymentrecords` DISABLE KEYS */;
/*!40000 ALTER TABLE `paymentrecords` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `primarycaretakerrecord`
--

LOCK TABLES `primarycaretakerrecord` WRITE;
/*!40000 ALTER TABLE `primarycaretakerrecord` DISABLE KEYS */;
INSERT INTO `primarycaretakerrecord` (`FirstName`, `LastName`, `Email`, `PhoneNumber`, `AddressLine1`, `AddressLine2`, `City`, `State`, `ZipCode`, `Username`, `ArchivedStatus`) VALUES ('Mary','Marcos','smart.children.app@gmail.com','5647751267','4464 Whitman Ave',NULL,'Seattle','WA','98103','MaMa88','Active');
INSERT INTO `primarycaretakerrecord` (`FirstName`, `LastName`, `Email`, `PhoneNumber`, `AddressLine1`, `AddressLine2`, `City`, `State`, `ZipCode`, `Username`, `ArchivedStatus`) VALUES ('Rafael','Marcos','smart.children.app@gmail.com','5647758889','4464 Whitman Ave',NULL,'Seattle','WA','98103','RaMa80','Active');
/*!40000 ALTER TABLE `primarycaretakerrecord` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `removechildrequestsqueue`
--

LOCK TABLES `removechildrequestsqueue` WRITE;
/*!40000 ALTER TABLE `removechildrequestsqueue` DISABLE KEYS */;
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
INSERT INTO `secondarycaretakerrecord` (`FirstName`, `LastName`, `Email`, `PhoneNumber`, `AddressLine1`, `AddressLine2`, `City`, `State`, `ZipCode`, `ArchivedStatus`) VALUES ('Mary','Marcos','smart.children.app@gmail.com','5647751267','4464 Whitman Ave',NULL,'Seattle','WA','98103','Active');
/*!40000 ALTER TABLE `secondarycaretakerrecord` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `staffrecords`
--

LOCK TABLES `staffrecords` WRITE;
/*!40000 ALTER TABLE `staffrecords` DISABLE KEYS */;
INSERT INTO `staffrecords` (`FirstName`, `LastName`, `Email`, `PhoneNumber`, `Username`, `ArchivedStatus`) VALUES ('Alicia','Murphy','smart.children.app@gmail.com','2064694784','AlMu86','Active');
INSERT INTO `staffrecords` (`FirstName`, `LastName`, `Email`, `PhoneNumber`, `Username`, `ArchivedStatus`) VALUES ('Amber','Rithern','smart.children.app@gmail.com','2064686727','AmRi45','Active');
INSERT INTO `staffrecords` (`FirstName`, `LastName`, `Email`, `PhoneNumber`, `Username`, `ArchivedStatus`) VALUES ('Emily','Sargent','smart.children.app@gmail.com','5649924899','EmSa80','Active');
INSERT INTO `staffrecords` (`FirstName`, `LastName`, `Email`, `PhoneNumber`, `Username`, `ArchivedStatus`) VALUES ('Lucy','Mitchel','smart.children.app@gmail.com','2060721187','LuMi90','Active');
INSERT INTO `staffrecords` (`FirstName`, `LastName`, `Email`, `PhoneNumber`, `Username`, `ArchivedStatus`) VALUES ('Maria','Claude','smart.children.app@gmail.com','5649239102','MaCl12','Active');
INSERT INTO `staffrecords` (`FirstName`, `LastName`, `Email`, `PhoneNumber`, `Username`, `ArchivedStatus`) VALUES ('Namara','Juliet','smart.children.app@gmail.com','2062360174','NaJu43','Active');
INSERT INTO `staffrecords` (`FirstName`, `LastName`, `Email`, `PhoneNumber`, `Username`, `ArchivedStatus`) VALUES ('Nancy','Rubert','smart.children.app@gmail.com','5641187132','NaRu82','Active');
INSERT INTO `staffrecords` (`FirstName`, `LastName`, `Email`, `PhoneNumber`, `Username`, `ArchivedStatus`) VALUES ('Pamela','Widerman','smart.children.app@gmail.com','2065554438','PaWi51','Active');
INSERT INTO `staffrecords` (`FirstName`, `LastName`, `Email`, `PhoneNumber`, `Username`, `ArchivedStatus`) VALUES ('Rafia','Mohamad','smart.children.app@gmail.com','2065647767','RaMo92','Active');
INSERT INTO `staffrecords` (`FirstName`, `LastName`, `Email`, `PhoneNumber`, `Username`, `ArchivedStatus`) VALUES ('Yang','Zhang','smart.children.app@gmail.com','5642647997','YaZh45','Active');
/*!40000 ALTER TABLE `staffrecords` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `twofactorcodes`
--

LOCK TABLES `twofactorcodes` WRITE;
/*!40000 ALTER TABLE `twofactorcodes` DISABLE KEYS */;
INSERT INTO `twofactorcodes` (`Username`, `VerificationCode`, `ExpiresAt`, `IsUsed`) VALUES ('JaneD03','849201','2026-12-06 00:25:04',0);
INSERT INTO `twofactorcodes` (`Username`, `VerificationCode`, `ExpiresAt`, `IsUsed`) VALUES ('JohnD03','123456','2026-12-06 00:10:04',1);
/*!40000 ALTER TABLE `twofactorcodes` ENABLE KEYS */;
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
