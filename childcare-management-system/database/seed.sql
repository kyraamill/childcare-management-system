-- MySQL dump 10.13  Distrib 8.0.46, for Win64 (x86_64)
--
-- Host: 127.0.0.1    Database: childcare_v3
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
-- Dumping data for table `addchildrequestsqueue`
--

LOCK TABLES `addchildrequestsqueue` WRITE;
/*!40000 ALTER TABLE `addchildrequestsqueue` DISABLE KEYS */;
INSERT INTO `addchildrequestsqueue` VALUES ('Mia','Perez','2026-10-18 16:00:00.000000');
/*!40000 ALTER TABLE `addchildrequestsqueue` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `adduserrequestsqueue`
--

LOCK TABLES `adduserrequestsqueue` WRITE;
/*!40000 ALTER TABLE `adduserrequestsqueue` DISABLE KEYS */;
INSERT INTO `adduserrequestsqueue` VALUES ('David','Lopez','2026-10-18 15:05:00.000000'),('Priya','Nair','2026-10-18 15:00:00.000000');
/*!40000 ALTER TABLE `adduserrequestsqueue` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `attendancerecord`
--

LOCK TABLES `attendancerecord` WRITE;
/*!40000 ALTER TABLE `attendancerecord` DISABLE KEYS */;
INSERT INTO `attendancerecord` VALUES (1,'Emma','Doe','2026-10-19 08:05:00','2026-10-19 17:10:00','Picked Up','Jane','Doe',NULL,NULL,'Jane','Doe',NULL,NULL,'Staff12'),(2,'Noah','Doe','2026-10-19 08:10:00','2026-10-19 16:45:00','Picked Up',NULL,NULL,'Alice','Smith',NULL,NULL,'Alice','Smith','JohnD03'),(3,'Emma','Doe','2026-10-20 08:00:00',NULL,'Present','Jane','Doe',NULL,NULL,NULL,NULL,NULL,NULL,'Staff12'),(4,'Lucas','Perez','2026-10-20 08:30:00',NULL,'Present','Mark','Perez',NULL,NULL,NULL,NULL,NULL,NULL,'JohnD03');
/*!40000 ALTER TABLE `attendancerecord` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `childrecords`
--

LOCK TABLES `childrecords` WRITE;
/*!40000 ALTER TABLE `childrecords` DISABLE KEYS */;
INSERT INTO `childrecords` VALUES ('Emma','Doe','2021-03-14','Jane','Doe','Sunflowers','Active'),('Lucas','Perez','2020-11-23','Mark','Perez','Bluebirds','Active'),('Noah','Doe','2022-07-02','Jane','Doe','Sunflowers','Active');
/*!40000 ALTER TABLE `childrecords` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `childrequests`
--

LOCK TABLES `childrequests` WRITE;
/*!40000 ALTER TABLE `childrequests` DISABLE KEYS */;
INSERT INTO `childrequests` VALUES ('Mia','Perez','2023-01-09','Mark','Perez',NULL,'Ladybugs','Add',NULL),('Noah','Doe','2022-07-02','Jane','Doe','Asthma inhaler as needed','Sunflowers','Removal','Family relocating');
/*!40000 ALTER TABLE `childrequests` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `childtosecondarycaretaker`
--

LOCK TABLES `childtosecondarycaretaker` WRITE;
/*!40000 ALTER TABLE `childtosecondarycaretaker` DISABLE KEYS */;
INSERT INTO `childtosecondarycaretaker` VALUES ('Emma','Doe','Alice','Smith'),('Noah','Doe','Alice','Smith'),('Lucas','Perez','Robert','Perez');
/*!40000 ALTER TABLE `childtosecondarycaretaker` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `logincredentials`
--

LOCK TABLES `logincredentials` WRITE;
/*!40000 ALTER TABLE `logincredentials` DISABLE KEYS */;
INSERT INTO `logincredentials` VALUES ('Admin12','Admin@gmail.com','Admin1234','Admin'),('JaneD03','Jane.Doe@gmail.com','Care1234','Caretaker'),('JohnD03','John.Doe@yahoo.com','Staff1234','Staff'),('MarkP01','Mark.Perez@gmail.com','Care5678','Caretaker'),('SaraK09','Sara.Kim@gmail.com','Staff5678','Staff'),('Staff12','Staff@gmail.com','Staff1234','Staff');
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
INSERT INTO `paymentrecords` VALUES (1,'Emma','Doe',250.00,250.00,'Paid','2026-10-01 09:00:00','2026-10-03 12:30:00'),(2,'Noah','Doe',250.00,100.00,'Partial','2026-10-01 09:00:00','2026-10-05 10:15:00'),(3,'Lucas','Perez',275.00,0.00,'Pending','2026-10-01 09:00:00',NULL);
/*!40000 ALTER TABLE `paymentrecords` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `primarycaretakerrecord`
--

LOCK TABLES `primarycaretakerrecord` WRITE;
/*!40000 ALTER TABLE `primarycaretakerrecord` DISABLE KEYS */;
INSERT INTO `primarycaretakerrecord` VALUES ('Jane','Doe','Jane.Doe@gmail.com','3334546980','2520 PRESERVE TRL',NULL,'CEDAR PARK','TX','78613','JaneD03','Active'),('Mark','Perez','Mark.Perez@gmail.com','5125550142','118 Oak Meadow Dr','Apt 4','AUSTIN','TX','78701','MarkP01','Active');
/*!40000 ALTER TABLE `primarycaretakerrecord` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `removechildrequestsqueue`
--

LOCK TABLES `removechildrequestsqueue` WRITE;
/*!40000 ALTER TABLE `removechildrequestsqueue` DISABLE KEYS */;
INSERT INTO `removechildrequestsqueue` VALUES ('Noah','Doe','2026-10-19 19:00:00.000000');
/*!40000 ALTER TABLE `removechildrequestsqueue` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `removeuserrequestsqueue`
--

LOCK TABLES `removeuserrequestsqueue` WRITE;
/*!40000 ALTER TABLE `removeuserrequestsqueue` DISABLE KEYS */;
INSERT INTO `removeuserrequestsqueue` VALUES ('Sara','Kim','2026-10-19 14:30:00.000000');
/*!40000 ALTER TABLE `removeuserrequestsqueue` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `secondarycaretakerrecord`
--

LOCK TABLES `secondarycaretakerrecord` WRITE;
/*!40000 ALTER TABLE `secondarycaretakerrecord` DISABLE KEYS */;
INSERT INTO `secondarycaretakerrecord` VALUES ('Alice','Smith','Alice.Smith2@gmail.com','3482248918','45 Applewood Ct','Apt 225','Dallas','TX','75201','Active'),('Robert','Perez','Robert.Perez@gmail.com','5125550177','900 Lamar Blvd',NULL,'AUSTIN','TX','78703','Active');
/*!40000 ALTER TABLE `secondarycaretakerrecord` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `staffrecords`
--

LOCK TABLES `staffrecords` WRITE;
/*!40000 ALTER TABLE `staffrecords` DISABLE KEYS */;
INSERT INTO `staffrecords` VALUES ('John','Doe','John.Doe@yahoo.com','3451237890','JohnD03','Active'),('Sara','Kim','Sara.Kim@gmail.com','2145550188','SaraK09','Active'),('Staff','Member','Staff@gmail.com','4456345690','Staff12','Active');
/*!40000 ALTER TABLE `staffrecords` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping data for table `userrequests`
--

LOCK TABLES `userrequests` WRITE;
/*!40000 ALTER TABLE `userrequests` DISABLE KEYS */;
INSERT INTO `userrequests` VALUES ('Sara','Kim','Sara.Kim@gmail.com','2145550188','1200 San Jacinto Blvd',NULL,'AUSTIN','TX','78701','Staff','Removal','Resigned from position'),('David','Lopez','David.Lopez@gmail.com','9725550166','500 Maple Park Dr','Suite 200','DALLAS','TX','75201','Staff','Add',NULL),('Priya','Nair','Priya.Nair@gmail.com','4695550133','77 Willow Creek Ln',NULL,'PLANO','TX','75024','Caretaker','Add',NULL);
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

-- Dump completed on 2026-11-19 15:44:22
