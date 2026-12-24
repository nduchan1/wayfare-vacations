-- MySQL dump 10.13  Distrib 8.4.13, for Linux (x86_64)
--
-- Host: localhost    Database: wayfare
-- ------------------------------------------------------
-- Server version	8.4.13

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
-- Current Database: `wayfare`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `wayfare` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `wayfare`;

--
-- Table structure for table `likes`
--

DROP TABLE IF EXISTS `likes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `likes` (
  `user_id` int unsigned NOT NULL,
  `vacation_id` int unsigned NOT NULL,
  PRIMARY KEY (`user_id`,`vacation_id`),
  KEY `ix_likes_vacation` (`vacation_id`),
  CONSTRAINT `fk_likes_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE CASCADE,
  CONSTRAINT `fk_likes_vacation` FOREIGN KEY (`vacation_id`) REFERENCES `vacations` (`vacation_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `likes`
--

LOCK TABLES `likes` WRITE;
/*!40000 ALTER TABLE `likes` DISABLE KEYS */;
INSERT INTO `likes` VALUES (2,1),(4,1),(6,1),(3,2),(5,2),(2,3),(3,3),(7,3),(8,3),(2,4),(3,4),(4,4),(5,4),(6,4),(8,4),(4,5),(6,5),(7,5),(2,6),(5,6),(7,6),(8,6),(3,7),(4,7),(5,7),(6,7),(8,7),(2,8),(3,8),(6,8),(7,8),(2,9),(3,9),(4,9),(5,9),(6,9),(7,9),(8,9),(3,10),(4,10),(7,10),(2,11),(5,11),(8,11),(4,12),(6,12),(2,13),(7,13),(3,14),(5,14),(8,14),(2,15),(3,15),(4,15),(5,15),(8,15);
/*!40000 ALTER TABLE `likes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Temporary view structure for view `user_statistics`
--

DROP TABLE IF EXISTS `user_statistics`;
/*!50001 DROP VIEW IF EXISTS `user_statistics`*/;
SET @saved_cs_client     = @@character_set_client;
/*!50503 SET character_set_client = utf8mb4 */;
/*!50001 CREATE VIEW `user_statistics` AS SELECT 
 1 AS `total_users`,
 1 AS `regular_users`,
 1 AS `administrators`,
 1 AS `users_with_likes`,
 1 AS `total_likes`,
 1 AS `average_likes_per_regular_user`*/;
SET character_set_client = @saved_cs_client;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `user_id` int unsigned NOT NULL AUTO_INCREMENT,
  `first_name` varchar(50) NOT NULL,
  `last_name` varchar(50) NOT NULL,
  `email` varchar(254) NOT NULL,
  `password_hash` char(60) NOT NULL,
  `role` enum('user','admin') NOT NULL DEFAULT 'user',
  PRIMARY KEY (`user_id`),
  UNIQUE KEY `uq_users_email` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,'Nitai','Duchan','admin@wayfare.test','$2b$10$PG09NyZ2TqjUc5IuEOResueN19abFtLt4Yf1Cy7AI0TUX3v6xvGuy','admin'),(2,'Maya','Levi','user@wayfare.test','$2b$10$5ZWPni0ffi/avEFq20uAXuJlDvIa.IfDbhsL2rppzmpWFZ1WU3ehW','user'),(3,'Daniel','Cohen','daniel@wayfare.test','$2b$10$e69hKcD8BnQKaCixi7UPPOXr5PG9YOf9ZAyuUqUNpYu5AB.sMZ6fy','user'),(4,'Noa','Friedman','noa@wayfare.test','$2b$10$HL9z1atOVa2Yhw/N7jyksONN.4U6UksR6uzawQGQmn/H6Jz5Zry4y','user'),(5,'Omer','Katz','omer@wayfare.test','$2b$10$/u/He8Y37ONIl6fSx0RaQu8PGZSs24V0i5ygMLKLFd.FAcnAP91kq','user'),(6,'Emma','Wilson','emma@wayfare.test','$2b$10$/DGdmJEIg2g2Boe3Yxut7uWxJwn4xvvegnSo3CH6taFSxdNaMM84W','user'),(7,'Lucas','Martin','lucas@wayfare.test','$2b$10$6Z4Ev2wr9qE7HwcdG1ZFJeKxeMv3Hq6LUkNttD2w1Fs1hn5amjYta','user'),(8,'Sofia','Rossi','sofia@wayfare.test','$2b$10$E5Xl99w2ZvgLeyxbyWgnVe2LamW2tY.yNwoiNQNG.7tAL9prxzd.2','user');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Temporary view structure for view `vacation_overview`
--

DROP TABLE IF EXISTS `vacation_overview`;
/*!50001 DROP VIEW IF EXISTS `vacation_overview`*/;
SET @saved_cs_client     = @@character_set_client;
/*!50503 SET character_set_client = utf8mb4 */;
/*!50001 CREATE VIEW `vacation_overview` AS SELECT 
 1 AS `vacation_id`,
 1 AS `destination`,
 1 AS `country`,
 1 AS `description`,
 1 AS `start_date`,
 1 AS `end_date`,
 1 AS `duration_days`,
 1 AS `price`,
 1 AS `status`,
 1 AS `likes_count`*/;
SET character_set_client = @saved_cs_client;

--
-- Table structure for table `vacations`
--

DROP TABLE IF EXISTS `vacations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `vacations` (
  `vacation_id` int unsigned NOT NULL AUTO_INCREMENT,
  `destination` varchar(100) NOT NULL,
  `country` varchar(60) NOT NULL,
  `description` varchar(2000) NOT NULL,
  `start_date` date NOT NULL,
  `end_date` date NOT NULL,
  `price` decimal(8,2) NOT NULL,
  `image_name` varchar(255) NOT NULL,
  PRIMARY KEY (`vacation_id`),
  KEY `ix_vacations_dates` (`start_date`,`end_date`),
  CONSTRAINT `ck_vacations_dates` CHECK ((`end_date` >= `start_date`)),
  CONSTRAINT `ck_vacations_price` CHECK ((`price` between 0 and 10000))
) ENGINE=InnoDB AUTO_INCREMENT=16 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `vacations`
--

LOCK TABLES `vacations` WRITE;
/*!40000 ALTER TABLE `vacations` DISABLE KEYS */;
INSERT INTO `vacations` VALUES (1,'Prague','Czechia','Advent in the Bohemian capital. Wander the Christmas markets on the Old Town Square, warm your hands around a cup of svařák and watch the medieval Astronomical Clock strike the hour. Cross Charles Bridge at dawn, before the crowds, then climb to Prague Castle and St. Vitus Cathedral for a view over snow-dusted red roofs. Evenings are for classical concerts and cosy cellar pubs.','2026-12-01','2026-12-20',890.00,'prague.jpg'),(2,'Marrakesh','Morocco','Lose yourself in the red city. Bargain for lanterns, leather and spices in the souks, then climb to a rooftop as Jemaa el-Fnaa fills with storytellers, musicians and smoking food stalls. Visit the tiled courtyards of the Bahia Palace and the cobalt-blue Majorelle Garden, sleep in a traditional riad and take a day trip to the Berber villages of the Atlas Mountains.','2026-12-05','2026-12-16',1040.00,'marrakesh.jpg'),(3,'Zermatt','Switzerland','Ski in the shadow of the Matterhorn. This car-free Alpine village has some of the highest slopes in Europe, with runs that cross the border into Italy in time for lunch. Ride the Gornergrat railway to a panorama of glaciers and peaks above 4,000 metres, try a night sledging run, and finish the day with fondue by the fire in a timber chalet.','2026-12-18','2027-01-10',3450.00,'zermatt.jpg'),(4,'Reykjavik','Iceland','Chase the northern lights through the long Arctic nights. Use Reykjavik\'s colourful streets as your base and drive the Golden Circle to see the Geysir hot springs, the Gullfoss waterfall and the rift valley at Thingvellir. Walk the black sand beach at Reynisfjara, photograph Kirkjufell mountain, and soak in a steaming geothermal lagoon while snow falls around you.','2026-12-20','2027-02-28',2680.00,'reykjavik.jpg'),(5,'New York','United States','Ring in the new year in the city that never sleeps. Skate under the tree at Rockefeller Center, walk across Brooklyn Bridge as the skyline lights up and spend an afternoon among the masterpieces of the Met. Catch a Broadway show, share a slice of real New York pizza and see the whole city from the top of the Empire State Building.','2026-12-22','2027-01-03',2990.00,'newyork.jpg'),(6,'Cape Town','South Africa','Swap winter for a southern summer. Take the cable car up Table Mountain, meet the penguins of Boulders Beach and follow the dramatic Chapman\'s Peak Drive to the Cape of Good Hope. Taste award-winning wines in Stellenbosch and Franschhoek, visit Robben Island, and end the day on the white sand of Camps Bay beneath the Twelve Apostles.','2027-01-10','2027-01-24',2150.00,'capetown.jpg'),(7,'Phuket','Thailand','Island life on the Andaman Sea. Board a long-tail boat to the limestone towers of Phang Nga Bay, snorkel in the clear water around the Phi Phi Islands and find a quiet cove for the afternoon. Back on land, explore the Sino-Portuguese houses of Phuket Old Town, visit the Big Buddha at sunset and eat your way through the night markets.','2027-01-25','2027-02-08',1580.00,'phuket.jpg'),(8,'Bali','Indonesia','Rice terraces, temples and surf. Start among the green steps of Tegallalang near Ubud, where mornings begin with yoga and the sound of water. See the sea temple of Tanah Lot at sunset, hike Mount Batur in the dark to catch the sunrise, and spend your last days on the beaches and reefs of the island\'s south and east.','2027-02-14','2027-02-28',1720.00,'bali.jpg'),(9,'Kyoto','Japan','Cherry blossom season in Japan\'s old capital. Walk through thousands of vermilion gates at Fushimi Inari, see the Golden Pavilion reflected in its pond and stroll the Philosopher\'s Path under a canopy of pink. Join a tea ceremony, stay a night in a ryokan with a hot spring bath, and take the train to Nara to meet its famously polite deer.','2027-03-24','2027-04-06',3890.00,'kyoto.jpg'),(10,'Rome','Italy','Three thousand years of history in one long weekend and a bit. Stand in the arena of the Colosseum, walk the Roman Forum and look up at Michelangelo\'s ceiling in the Sistine Chapel. Toss a coin into the Trevi Fountain, then get pleasantly lost in Trastevere, where dinner means cacio e pepe, a carafe of house wine and gelato on the way home.','2027-04-12','2027-04-19',1290.00,'rome.jpg'),(11,'Paris','France','Spring by the Seine. Begin with a warm croissant, spend the morning with the Impressionists at the Musée d\'Orsay and the afternoon in the cafés of Saint-Germain. Climb to Sacré-Cœur in Montmartre for the view, take a day trip to the gardens of Versailles and save an evening for a river cruise as the Eiffel Tower begins to sparkle.','2027-05-02','2027-05-09',1640.00,'paris.jpg'),(12,'Lisbon','Portugal','A sunny city of seven hills. Ride the rattling tram 28 through the lanes of Alfama, listen to fado in a tiny tavern and eat pastéis de nata still warm from the oven in Belém. Watch the sunset from the Miradouro da Senhora do Monte, spend a day among the fairy-tale palaces of Sintra and another on the Atlantic beaches of Cascais.','2027-05-20','2027-05-27',980.00,'lisbon.jpg'),(13,'Rhodes','Greece','Knights, beaches and long lunches. Walk the cobbled Street of the Knights in one of Europe\'s best preserved medieval towns, then climb to the ancient acropolis above the white houses and turquoise bays of Lindos. Swim at Anthony Quinn Bay, hike the shaded Valley of the Butterflies and take a slow boat along the coast to the island of Symi.','2027-06-10','2027-06-20',870.00,'rhodes.jpg'),(14,'Dubrovnik','Croatia','The pearl of the Adriatic. Circle the old town on its great stone walls, with terracotta roofs on one side and the open sea on the other. Ride the cable car up Mount Srđ for sunset, kayak to a hidden beach cave and hop on a ferry to the pine-covered island of Lokrum. Fans of Game of Thrones will recognise King\'s Landing on every corner.','2027-07-04','2027-07-14',1350.00,'dubrovnik.jpg'),(15,'Santorini','Greece','Whitewashed villages on the edge of a volcano. Follow the cliff-top path from Fira to Oia, stay in a cave house above the caldera and watch the most famous sunset in Greece. Sail to the hot springs of Nea Kameni, swim at the Red Beach, explore the buried Bronze Age town of Akrotiri and taste crisp Assyrtiko wine where it is grown.','2027-09-05','2027-09-14',2240.00,'santorini.jpg');
/*!40000 ALTER TABLE `vacations` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Current Database: `wayfare`
--

USE `wayfare`;

--
-- Final view structure for view `user_statistics`
--

/*!50001 DROP VIEW IF EXISTS `user_statistics`*/;
/*!50001 SET @saved_cs_client          = @@character_set_client */;
/*!50001 SET @saved_cs_results         = @@character_set_results */;
/*!50001 SET @saved_col_connection     = @@collation_connection */;
/*!50001 SET character_set_client      = utf8mb4 */;
/*!50001 SET character_set_results     = utf8mb4 */;
/*!50001 SET collation_connection      = utf8mb4_0900_ai_ci */;
/*!50001 CREATE ALGORITHM=UNDEFINED */
/*!50013 SQL SECURITY DEFINER */
/*!50001 VIEW `user_statistics` AS select count(0) AS `total_users`,coalesce(sum((`users`.`role` = 'user')),0) AS `regular_users`,coalesce(sum((`users`.`role` = 'admin')),0) AS `administrators`,(select count(distinct `likes`.`user_id`) from `likes`) AS `users_with_likes`,(select count(0) from `likes`) AS `total_likes`,round(((select count(0) from `likes`) / nullif(sum((`users`.`role` = 'user')),0)),2) AS `average_likes_per_regular_user` from `users` */;
/*!50001 SET character_set_client      = @saved_cs_client */;
/*!50001 SET character_set_results     = @saved_cs_results */;
/*!50001 SET collation_connection      = @saved_col_connection */;

--
-- Final view structure for view `vacation_overview`
--

/*!50001 DROP VIEW IF EXISTS `vacation_overview`*/;
/*!50001 SET @saved_cs_client          = @@character_set_client */;
/*!50001 SET @saved_cs_results         = @@character_set_results */;
/*!50001 SET @saved_col_connection     = @@collation_connection */;
/*!50001 SET character_set_client      = utf8mb4 */;
/*!50001 SET character_set_results     = utf8mb4 */;
/*!50001 SET collation_connection      = utf8mb4_0900_ai_ci */;
/*!50001 CREATE ALGORITHM=UNDEFINED */
/*!50013 SQL SECURITY DEFINER */
/*!50001 VIEW `vacation_overview` AS select `v`.`vacation_id` AS `vacation_id`,`v`.`destination` AS `destination`,`v`.`country` AS `country`,`v`.`description` AS `description`,`v`.`start_date` AS `start_date`,`v`.`end_date` AS `end_date`,((to_days(`v`.`end_date`) - to_days(`v`.`start_date`)) + 1) AS `duration_days`,`v`.`price` AS `price`,(case when (`v`.`start_date` > curdate()) then 'upcoming' when (`v`.`end_date` < curdate()) then 'ended' else 'active' end) AS `status`,(select count(0) from `likes` `l` where (`l`.`vacation_id` = `v`.`vacation_id`)) AS `likes_count` from `vacations` `v` */;
/*!50001 SET character_set_client      = @saved_cs_client */;
/*!50001 SET character_set_results     = @saved_cs_results */;
/*!50001 SET collation_connection      = @saved_col_connection */;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed
