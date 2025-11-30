-- MySQL dump 10.13  Distrib 9.5.0, for Linux (x86_64)
--
-- Host: localhost    Database: service_marketplace
-- ------------------------------------------------------
-- Server version	9.5.0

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
SET @MYSQLDUMP_TEMP_LOG_BIN = @@SESSION.SQL_LOG_BIN;
SET @@SESSION.SQL_LOG_BIN= 0;

--
-- GTID state at the beginning of the backup 
--

SET @@GLOBAL.GTID_PURGED=/*!80000 '+'*/ '2e782ee2-c096-11f0-8a68-1efae07f4802:1-99';

--
-- Table structure for table `admin_activity_log`
--

DROP TABLE IF EXISTS `admin_activity_log`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `admin_activity_log` (
  `id` int NOT NULL AUTO_INCREMENT,
  `admin_id` int NOT NULL,
  `action` varchar(255) NOT NULL,
  `target_type` varchar(50) DEFAULT NULL,
  `target_id` int DEFAULT NULL,
  `details` text,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_admin_id` (`admin_id`),
  KEY `idx_created_at` (`created_at`),
  CONSTRAINT `admin_activity_log_ibfk_1` FOREIGN KEY (`admin_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `admin_activity_log`
--

LOCK TABLES `admin_activity_log` WRITE;
/*!40000 ALTER TABLE `admin_activity_log` DISABLE KEYS */;
/*!40000 ALTER TABLE `admin_activity_log` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `analytics_daily`
--

DROP TABLE IF EXISTS `analytics_daily`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `analytics_daily` (
  `id` int NOT NULL AUTO_INCREMENT,
  `date` date NOT NULL,
  `bookings_count` int DEFAULT '0',
  `completed_bookings` int DEFAULT '0',
  `active_providers` int DEFAULT '0',
  `revenue` decimal(10,2) DEFAULT '0.00',
  `new_users` int DEFAULT '0',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `date` (`date`),
  KEY `idx_date` (`date`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `analytics_daily`
--

LOCK TABLES `analytics_daily` WRITE;
/*!40000 ALTER TABLE `analytics_daily` DISABLE KEYS */;
INSERT INTO `analytics_daily` VALUES (1,'2025-11-21',5,3,8,1500.00,2,'2025-11-27 21:37:04'),(2,'2025-11-22',7,5,9,2100.00,3,'2025-11-27 21:37:04'),(3,'2025-11-23',4,2,8,1200.00,1,'2025-11-27 21:37:04'),(4,'2025-11-24',9,6,10,2800.00,4,'2025-11-27 21:37:04'),(5,'2025-11-25',6,4,9,1800.00,2,'2025-11-27 21:37:04'),(6,'2025-11-26',8,5,11,2400.00,3,'2025-11-27 21:37:04'),(7,'2025-11-27',3,1,10,900.00,1,'2025-11-27 21:37:04');
/*!40000 ALTER TABLE `analytics_daily` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `bookings`
--

DROP TABLE IF EXISTS `bookings`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `bookings` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `provider_id` int NOT NULL,
  `service_id` int NOT NULL,
  `date` date NOT NULL,
  `hours` int NOT NULL,
  `tasks` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `customer_mobile` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `service_area` varchar(200) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `customer_address` text COLLATE utf8mb4_unicode_ci,
  `total_amount` decimal(10,2) NOT NULL,
  `status` enum('requested','accepted','in_progress','completed','cancelled','disputed') COLLATE utf8mb4_unicode_ci DEFAULT 'requested',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `service_id` (`service_id`),
  KEY `idx_bookings_status` (`status`),
  KEY `idx_bookings_date` (`date`),
  KEY `idx_bookings_provider_id` (`provider_id`),
  KEY `idx_bookings_user_id` (`user_id`),
  KEY `idx_bookings_mobile` (`customer_mobile`),
  KEY `idx_bookings_area` (`service_area`),
  CONSTRAINT `bookings_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `bookings_ibfk_2` FOREIGN KEY (`provider_id`) REFERENCES `providers` (`id`) ON DELETE CASCADE,
  CONSTRAINT `bookings_ibfk_3` FOREIGN KEY (`service_id`) REFERENCES `services` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `bookings`
--

LOCK TABLES `bookings` WRITE;
/*!40000 ALTER TABLE `bookings` DISABLE KEYS */;
INSERT INTO `bookings` VALUES (2,12,2,2,'2025-11-29',1,'ফ্রিজে বরফ কম হচ্ছে \n','01815551516','Rawzan','panchkhain,, rawzan',500.00,'in_progress','2025-11-29 13:52:30','2025-11-29 13:54:12');
/*!40000 ALTER TABLE `bookings` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `completed_customer`
--

DROP TABLE IF EXISTS `completed_customer`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `completed_customer` (
  `id` int NOT NULL AUTO_INCREMENT,
  `booking_id` int NOT NULL,
  `user_id` int NOT NULL,
  `provider_id` int NOT NULL,
  `service_id` int NOT NULL,
  `service_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `customer_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `customer_mobile` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  `customer_address` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `service_area` varchar(200) COLLATE utf8mb4_unicode_ci NOT NULL,
  `service_date` date NOT NULL,
  `hours` int NOT NULL,
  `total_amount` decimal(10,2) NOT NULL,
  `completed_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `provider_rating` int DEFAULT NULL,
  `notes` text COLLATE utf8mb4_unicode_ci,
  PRIMARY KEY (`id`),
  UNIQUE KEY `booking_id` (`booking_id`),
  KEY `idx_completed_user` (`user_id`),
  KEY `idx_completed_provider` (`provider_id`),
  KEY `idx_completed_service` (`service_id`),
  KEY `idx_completed_date` (`completed_at`),
  KEY `idx_completed_area` (`service_area`),
  CONSTRAINT `completed_customer_ibfk_1` FOREIGN KEY (`booking_id`) REFERENCES `bookings` (`id`) ON DELETE CASCADE,
  CONSTRAINT `completed_customer_ibfk_2` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `completed_customer_ibfk_3` FOREIGN KEY (`provider_id`) REFERENCES `providers` (`id`) ON DELETE CASCADE,
  CONSTRAINT `completed_customer_ibfk_4` FOREIGN KEY (`service_id`) REFERENCES `services` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `completed_customer`
--

LOCK TABLES `completed_customer` WRITE;
/*!40000 ALTER TABLE `completed_customer` DISABLE KEYS */;
/*!40000 ALTER TABLE `completed_customer` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `provider_services`
--

DROP TABLE IF EXISTS `provider_services`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `provider_services` (
  `id` int NOT NULL AUTO_INCREMENT,
  `provider_id` int NOT NULL,
  `service_id` int NOT NULL,
  `price_per_hour` decimal(10,2) NOT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `min_hours` int DEFAULT '1',
  `is_active` tinyint(1) DEFAULT '1',
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_provider_service` (`provider_id`,`service_id`),
  KEY `idx_provider_services_service_id` (`service_id`),
  KEY `idx_provider_services_provider_id` (`provider_id`),
  CONSTRAINT `provider_services_ibfk_1` FOREIGN KEY (`provider_id`) REFERENCES `providers` (`id`) ON DELETE CASCADE,
  CONSTRAINT `provider_services_ibfk_2` FOREIGN KEY (`service_id`) REFERENCES `services` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `provider_services`
--

LOCK TABLES `provider_services` WRITE;
/*!40000 ALTER TABLE `provider_services` DISABLE KEYS */;
INSERT INTO `provider_services` VALUES (2,2,2,500.00,'i do electrical work',1,1),(3,2,3,2.00,'i do cleaning',500,0),(4,3,1,500.00,'i do plumbing',2,0),(5,3,5,1.00,'i do painting',500,1),(6,2,5,700.00,'i also do painting',1,0),(7,3,9,500.00,'iam a flooring',1,1),(8,4,6,600.00,'i am a expert ac repair worker, i have 4 year experience in this field, feel free to book me.',1,1);
/*!40000 ALTER TABLE `provider_services` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `providers`
--

DROP TABLE IF EXISTS `providers`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `providers` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `rating` decimal(3,2) DEFAULT '0.00',
  `jobs_done` int DEFAULT '0',
  `lat` decimal(10,8) DEFAULT NULL,
  `lng` decimal(11,8) DEFAULT NULL,
  `location` point DEFAULT NULL,
  `division` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `district` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `address` text COLLATE utf8mb4_unicode_ci,
  `profile_picture` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `is_verified` tinyint(1) DEFAULT '0',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `cover_image` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `user_id` (`user_id`),
  KEY `idx_providers_user_id` (`user_id`),
  KEY `idx_providers_lat_lng` (`lat`,`lng`),
  KEY `idx_providers_division` (`division`),
  KEY `idx_providers_district` (`district`),
  KEY `idx_providers_profile_picture` (`profile_picture`),
  CONSTRAINT `providers_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `providers`
--

LOCK TABLES `providers` WRITE;
/*!40000 ALTER TABLE `providers` DISABLE KEYS */;
INSERT INTO `providers` VALUES (2,4,'Iam a Electrician and house cleaner\n5year experience  ',0.00,0,22.33400000,91.83460000,NULL,'Chittagong','Chittagong','নিউ মার্কেট, নিউ মার্কেট, আগ্রাবাদ, আগ্রাবাদ, main townNear Agrabad Circle',NULL,0,'2025-11-22 22:06:36',NULL),(3,5,'iam a plumber',0.00,0,22.32800000,91.81000000,NULL,'Chittagong','Chittagong','আগ্রাবাদ, আগ্রাবাদ, জামালখান, jamalkhan','/uploads/providers/3_1764330328802.png',0,'2025-11-23 20:39:40','/uploads/providers/cover_3_1764357036540.png'),(4,11,'HI!, iam mosa😊 \nvery dedicated and hard working person \ni will do my job carefully with affection ',0.00,0,22.34500000,91.82500000,NULL,'Chittagong','Chittagong','জামালখান, জামালখান, jamalkhan','/uploads/providers/4_1764357419827.jpg',0,'2025-11-28 19:13:34',NULL);
/*!40000 ALTER TABLE `providers` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `reviews`
--

DROP TABLE IF EXISTS `reviews`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `reviews` (
  `id` int NOT NULL AUTO_INCREMENT,
  `booking_id` int NOT NULL,
  `rating` int NOT NULL,
  `comment` text COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `booking_id` (`booking_id`),
  KEY `idx_reviews_booking_id` (`booking_id`),
  CONSTRAINT `reviews_ibfk_1` FOREIGN KEY (`booking_id`) REFERENCES `bookings` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `reviews`
--

LOCK TABLES `reviews` WRITE;
/*!40000 ALTER TABLE `reviews` DISABLE KEYS */;
/*!40000 ALTER TABLE `reviews` ENABLE KEYS */;
UNLOCK TABLES;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_unicode_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'IGNORE_SPACE,ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
/*!50003 CREATE*/ /*!50017 DEFINER=`root`@`%`*/ /*!50003 TRIGGER `update_provider_rating_on_review` AFTER INSERT ON `reviews` FOR EACH ROW BEGIN
    UPDATE providers p
    SET 
        rating = (
            SELECT COALESCE(AVG(r.rating), 0)
            FROM reviews r
            JOIN bookings b ON r.booking_id = b.id
            WHERE b.provider_id = (
                SELECT provider_id FROM bookings WHERE id = NEW.booking_id
            )
        ),
        jobs_done = (
            SELECT COUNT(*)
            FROM bookings
            WHERE provider_id = (
                SELECT provider_id FROM bookings WHERE id = NEW.booking_id
            )
            AND status = 'completed'
        )
    WHERE id = (
        SELECT provider_id FROM bookings WHERE id = NEW.booking_id
    );
END */;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;

--
-- Table structure for table `services`
--

DROP TABLE IF EXISTS `services`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `services` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `category` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `name` (`name`)
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `services`
--

LOCK TABLES `services` WRITE;
/*!40000 ALTER TABLE `services` DISABLE KEYS */;
INSERT INTO `services` VALUES (1,'Plumbing','Home Repair','2025-11-22 18:57:42'),(2,'Electrical Work','Home Repair','2025-11-22 18:57:42'),(3,'Cleaning','Home Maintenance','2025-11-22 18:57:42'),(4,'Carpentry','Home Repair','2025-11-22 18:57:42'),(5,'Painting','Home Improvement','2025-11-22 18:57:42'),(6,'AC Repair','Appliance Repair','2025-11-22 18:57:42'),(7,'Appliance Installation','Home Improvement','2025-11-22 18:57:42'),(8,'Roofing','Home Repair','2025-11-22 18:57:42'),(9,'Flooring','Home Improvement','2025-11-22 18:57:42'),(10,'Landscaping','Outdoor','2025-11-22 18:57:42');
/*!40000 ALTER TABLE `services` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `transactions`
--

DROP TABLE IF EXISTS `transactions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `transactions` (
  `id` int NOT NULL AUTO_INCREMENT,
  `booking_id` int NOT NULL,
  `amount` decimal(10,2) NOT NULL,
  `status` enum('holding','released','refunded','failed') COLLATE utf8mb4_unicode_ci DEFAULT 'holding',
  `external_tx_id` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `provider_payout_amount` decimal(10,2) DEFAULT NULL,
  `platform_fee` decimal(10,2) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_transactions_status` (`status`),
  KEY `idx_transactions_booking_id` (`booking_id`),
  CONSTRAINT `transactions_ibfk_1` FOREIGN KEY (`booking_id`) REFERENCES `bookings` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `transactions`
--

LOCK TABLES `transactions` WRITE;
/*!40000 ALTER TABLE `transactions` DISABLE KEYS */;
INSERT INTO `transactions` VALUES (2,2,500.00,'holding',NULL,NULL,NULL,'2025-11-29 13:52:30','2025-11-29 13:52:30');
/*!40000 ALTER TABLE `transactions` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `unsuccessful_customer`
--

DROP TABLE IF EXISTS `unsuccessful_customer`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `unsuccessful_customer` (
  `id` int NOT NULL AUTO_INCREMENT,
  `booking_id` int NOT NULL,
  `user_id` int NOT NULL,
  `provider_id` int NOT NULL,
  `service_id` int NOT NULL,
  `service_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `customer_name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `customer_mobile` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  `customer_address` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `service_area` varchar(200) COLLATE utf8mb4_unicode_ci NOT NULL,
  `service_date` date NOT NULL,
  `hours` int NOT NULL,
  `total_amount` decimal(10,2) NOT NULL,
  `cancellation_reason` enum('customer_cancelled','provider_cancelled','no_show','disputed','other') COLLATE utf8mb4_unicode_ci NOT NULL,
  `cancelled_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `notes` text COLLATE utf8mb4_unicode_ci,
  PRIMARY KEY (`id`),
  UNIQUE KEY `booking_id` (`booking_id`),
  KEY `idx_unsuccessful_user` (`user_id`),
  KEY `idx_unsuccessful_provider` (`provider_id`),
  KEY `idx_unsuccessful_service` (`service_id`),
  KEY `idx_unsuccessful_reason` (`cancellation_reason`),
  KEY `idx_unsuccessful_date` (`cancelled_at`),
  KEY `idx_unsuccessful_area` (`service_area`),
  CONSTRAINT `unsuccessful_customer_ibfk_1` FOREIGN KEY (`booking_id`) REFERENCES `bookings` (`id`) ON DELETE CASCADE,
  CONSTRAINT `unsuccessful_customer_ibfk_2` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `unsuccessful_customer_ibfk_3` FOREIGN KEY (`provider_id`) REFERENCES `providers` (`id`) ON DELETE CASCADE,
  CONSTRAINT `unsuccessful_customer_ibfk_4` FOREIGN KEY (`service_id`) REFERENCES `services` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `unsuccessful_customer`
--

LOCK TABLES `unsuccessful_customer` WRITE;
/*!40000 ALTER TABLE `unsuccessful_customer` DISABLE KEYS */;
/*!40000 ALTER TABLE `unsuccessful_customer` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `id` int NOT NULL AUTO_INCREMENT,
  `role` enum('consumer','provider','admin') COLLATE utf8mb4_unicode_ci DEFAULT 'consumer',
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `phone` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  `password_hash` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `phone` (`phone`)
) ENGINE=InnoDB AUTO_INCREMENT=14 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (2,'consumer','emon','+8801884382431','$2a$10$DJaP5EotIXetc/Ztmr2UdeCRzjlHYN5gFj9J8h5tggEgYqXTh2Tcm','2025-11-22 19:21:15','2025-11-22 19:21:15'),(3,'consumer','Arif','12345678910','$2a$10$GbSBtoETHpvCCNhL4psqE.8Z5KVn7nE/PMcpARyP/EtefKp65pA4a','2025-11-22 20:18:58','2025-11-22 20:18:58'),(4,'provider','salman','+8801949707100','$2a$10$e00lYX9FHTBFX43ID5YB7eElWdPXagzT0DuoWbAjGi2Ak/qwkqH66','2025-11-22 22:06:35','2025-11-22 22:06:35'),(5,'provider','araf','+8801994842455','$2a$10$RiaddyqxqpacjO2vYzfHBuQEnDbrv9EWX.neymq9rU8l.4yUjDpzy','2025-11-23 20:39:40','2025-11-23 20:39:40'),(9,'admin','Admin User','01884382430','$2a$10$s1MD4.9ONTvRYanFHC/7L.T..cLYciS1gXPQuCp0R/NJ5NmGDiRCa','2025-11-27 22:13:39','2025-11-27 22:13:39'),(11,'provider','mosa','+8801817899264','$2a$10$BayIMPPZ/xZTvzoFRFZ2IOKOoOX7xdWnCr5fKmO3T1pR0RCu7WT4a','2025-11-28 19:13:34','2025-11-28 19:13:34'),(12,'consumer','jihad','+8801603915258','$2a$10$RMGrU0xUeu6ggcIF3b6Q9OP2zVhBP79OB227Nk/2L3wPVxLGcJEDW','2025-11-29 11:41:18','2025-11-29 11:41:18'),(13,'consumer','ariyan','+8801919777661','$2a$10$Img1UZD7vvRgYplBnCrPP.9ddXoHEF6eXk8vmqyVJnArjRk6dg2N6','2025-11-29 13:40:00','2025-11-29 13:40:00');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;
SET @@SESSION.SQL_LOG_BIN = @MYSQLDUMP_TEMP_LOG_BIN;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2025-11-30 10:20:31
