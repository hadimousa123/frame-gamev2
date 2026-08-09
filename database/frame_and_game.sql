-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Aug 08, 2026 at 10:32 PM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `frame_and_game`
--

-- --------------------------------------------------------

--
-- Table structure for table `friends`
--

CREATE TABLE `friends` (
  `id` int(11) NOT NULL,
  `sender_id` int(11) NOT NULL,
  `receiver_id` int(11) NOT NULL,
  `status` enum('pending','accepted') NOT NULL DEFAULT 'pending',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `friends`
--

INSERT INTO `friends` (`id`, `sender_id`, `receiver_id`, `status`, `created_at`, `updated_at`) VALUES
(2, 5, 6, 'accepted', '2026-08-08 14:33:19', '2026-08-08 14:33:50'),
(7, 4, 6, 'pending', '2026-08-08 15:04:20', '2026-08-08 15:04:20'),
(11, 4, 8, 'accepted', '2026-08-08 17:03:15', '2026-08-08 17:03:32'),
(13, 9, 10, 'accepted', '2026-08-06 18:04:46', '2026-08-06 18:04:46'),
(14, 9, 12, 'accepted', '2026-08-03 17:04:46', '2026-08-03 17:04:46'),
(15, 10, 11, 'accepted', '2026-07-31 16:04:46', '2026-07-31 16:04:46'),
(16, 11, 12, 'accepted', '2026-07-28 15:04:46', '2026-07-28 15:04:46'),
(17, 11, 14, 'accepted', '2026-07-25 14:04:46', '2026-07-25 14:04:46'),
(18, 12, 13, 'accepted', '2026-07-22 13:04:46', '2026-07-22 13:04:46'),
(19, 13, 14, 'accepted', '2026-07-19 12:04:46', '2026-07-19 12:04:46'),
(20, 13, 16, 'accepted', '2026-07-16 11:04:46', '2026-07-16 11:04:46'),
(21, 14, 15, 'accepted', '2026-07-13 10:04:46', '2026-07-13 10:04:46'),
(22, 15, 16, 'accepted', '2026-07-10 09:04:46', '2026-07-10 09:04:46'),
(23, 15, 18, 'accepted', '2026-07-07 08:04:46', '2026-07-07 08:04:46'),
(24, 16, 17, 'accepted', '2026-07-04 07:04:46', '2026-07-04 07:04:46'),
(25, 17, 18, 'accepted', '2026-07-01 06:04:46', '2026-07-01 06:04:46'),
(26, 17, 20, 'accepted', '2026-06-28 05:04:46', '2026-06-28 05:04:46'),
(27, 18, 19, 'accepted', '2026-06-25 04:04:46', '2026-06-25 04:04:46'),
(28, 19, 20, 'accepted', '2026-06-22 03:04:46', '2026-06-22 03:04:46'),
(29, 19, 22, 'accepted', '2026-06-19 02:04:46', '2026-06-19 02:04:46'),
(30, 20, 21, 'accepted', '2026-06-16 01:04:46', '2026-06-16 01:04:46'),
(31, 21, 22, 'accepted', '2026-06-13 18:04:46', '2026-06-13 18:04:46'),
(32, 21, 9, 'accepted', '2026-08-06 17:04:46', '2026-08-06 17:04:46'),
(33, 22, 23, 'accepted', '2026-08-03 16:04:46', '2026-08-03 16:04:46'),
(34, 23, 9, 'accepted', '2026-07-31 15:04:46', '2026-07-31 15:04:46'),
(35, 23, 11, 'accepted', '2026-07-28 14:04:46', '2026-07-28 14:04:46'),
(36, 9, 16, 'pending', '2026-07-25 13:04:46', '2026-07-25 13:04:46'),
(37, 13, 20, 'pending', '2026-07-22 12:04:46', '2026-07-22 12:04:46'),
(38, 18, 11, 'pending', '2026-07-19 11:04:46', '2026-07-19 11:04:46'),
(39, 8, 12, 'pending', '2026-08-08 19:06:16', '2026-08-08 19:06:16');

-- --------------------------------------------------------

--
-- Table structure for table `history`
--

CREATE TABLE `history` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `media_id` int(11) NOT NULL,
  `logged_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `history`
--

INSERT INTO `history` (`id`, `user_id`, `media_id`, `logged_at`) VALUES
(1, 4, 1, '2026-08-08 16:04:09'),
(2, 4, 15, '2026-08-08 16:07:09'),
(3, 9, 8, '2026-07-31 18:04:46'),
(4, 9, 13, '2026-07-27 17:04:46'),
(5, 10, 15, '2026-07-25 18:04:46'),
(6, 10, 20, '2026-07-21 17:04:46'),
(7, 10, 1, '2026-07-17 16:04:46'),
(8, 11, 22, '2026-07-19 18:04:46'),
(9, 11, 3, '2026-07-15 17:04:46'),
(10, 11, 8, '2026-07-11 16:04:46'),
(11, 11, 13, '2026-07-07 15:04:46'),
(12, 12, 5, '2026-07-13 18:04:46'),
(13, 12, 10, '2026-07-09 17:04:46'),
(14, 12, 15, '2026-07-05 16:04:46'),
(15, 12, 20, '2026-07-01 15:04:46'),
(16, 12, 1, '2026-06-27 14:04:46'),
(17, 13, 12, '2026-07-07 18:04:46'),
(18, 13, 17, '2026-07-03 17:04:46'),
(19, 13, 22, '2026-06-29 16:04:46'),
(20, 13, 3, '2026-06-25 15:04:46'),
(21, 13, 8, '2026-06-21 14:04:46'),
(22, 13, 13, '2026-06-17 13:04:46'),
(23, 14, 19, '2026-07-01 18:04:46'),
(24, 14, 24, '2026-06-27 17:04:46'),
(25, 14, 5, '2026-06-23 16:04:46'),
(26, 14, 10, '2026-06-19 15:04:46'),
(27, 14, 15, '2026-06-15 14:04:46'),
(28, 14, 20, '2026-06-11 13:04:46'),
(29, 14, 1, '2026-08-05 12:04:46'),
(30, 15, 2, '2026-06-25 18:04:46'),
(31, 15, 7, '2026-06-21 17:04:46'),
(32, 15, 12, '2026-06-17 16:04:46'),
(33, 15, 17, '2026-06-13 15:04:46'),
(34, 15, 22, '2026-08-07 14:04:46'),
(35, 15, 3, '2026-08-03 13:04:46'),
(36, 15, 8, '2026-07-30 12:04:46'),
(37, 15, 13, '2026-07-26 11:04:46'),
(38, 16, 9, '2026-06-19 18:04:46'),
(39, 16, 14, '2026-06-15 17:04:46'),
(40, 16, 19, '2026-06-11 16:04:46'),
(41, 16, 24, '2026-08-05 15:04:46'),
(42, 16, 5, '2026-08-01 14:04:46'),
(43, 16, 10, '2026-07-28 13:04:46'),
(44, 16, 15, '2026-07-24 12:04:46'),
(45, 16, 20, '2026-07-20 11:04:46'),
(46, 16, 1, '2026-07-16 10:04:46'),
(47, 17, 16, '2026-06-13 18:04:46'),
(48, 17, 21, '2026-08-07 17:04:46'),
(49, 17, 2, '2026-08-03 16:04:46'),
(50, 17, 7, '2026-07-30 15:04:46'),
(51, 17, 12, '2026-07-26 14:04:46'),
(52, 17, 17, '2026-07-22 13:04:46'),
(53, 17, 22, '2026-07-18 12:04:46'),
(54, 17, 3, '2026-07-14 11:04:46'),
(55, 17, 8, '2026-07-10 10:04:46'),
(56, 17, 13, '2026-07-06 09:04:46'),
(57, 18, 23, '2026-08-05 18:04:46'),
(58, 18, 4, '2026-08-01 17:04:46'),
(59, 19, 6, '2026-07-30 18:04:46'),
(60, 19, 11, '2026-07-26 17:04:46'),
(61, 19, 16, '2026-07-22 16:04:46'),
(62, 20, 13, '2026-07-24 18:04:46'),
(63, 20, 18, '2026-07-20 17:04:46'),
(64, 20, 23, '2026-07-16 16:04:46'),
(65, 20, 4, '2026-07-12 15:04:46'),
(66, 21, 20, '2026-07-18 18:04:46'),
(67, 21, 1, '2026-07-14 17:04:46'),
(68, 21, 6, '2026-07-10 16:04:46'),
(69, 21, 11, '2026-07-06 15:04:46'),
(70, 21, 16, '2026-07-02 14:04:46'),
(71, 22, 3, '2026-07-12 18:04:46'),
(72, 22, 8, '2026-07-08 17:04:46'),
(73, 22, 13, '2026-07-04 16:04:46'),
(74, 22, 18, '2026-06-30 15:04:46'),
(75, 22, 23, '2026-06-26 14:04:46'),
(76, 22, 4, '2026-06-22 13:04:46'),
(77, 23, 10, '2026-07-06 18:04:46'),
(78, 23, 15, '2026-07-02 17:04:46'),
(79, 23, 20, '2026-06-28 16:04:46'),
(80, 23, 1, '2026-06-24 15:04:46'),
(81, 23, 6, '2026-06-20 14:04:46'),
(82, 23, 11, '2026-06-16 13:04:46'),
(83, 23, 16, '2026-06-12 12:04:46');

-- --------------------------------------------------------

--
-- Table structure for table `library`
--

CREATE TABLE `library` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `media_id` int(11) NOT NULL,
  `added_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `library`
--

INSERT INTO `library` (`id`, `user_id`, `media_id`, `added_at`) VALUES
(1, 4, 1, '2026-08-08 15:59:26'),
(2, 4, 15, '2026-08-08 16:06:50'),
(3, 4, 13, '2026-08-08 16:07:23'),
(4, 4, 14, '2026-08-08 16:07:31'),
(5, 9, 8, '2026-07-31 18:04:46'),
(6, 9, 13, '2026-07-27 17:04:46'),
(7, 9, 18, '2026-07-23 16:04:46'),
(8, 10, 15, '2026-07-25 18:04:46'),
(9, 10, 20, '2026-07-21 17:04:46'),
(10, 10, 1, '2026-07-17 16:04:46'),
(11, 10, 6, '2026-07-13 15:04:46'),
(12, 11, 22, '2026-07-19 18:04:46'),
(13, 11, 3, '2026-07-15 17:04:46'),
(14, 11, 8, '2026-07-11 16:04:46'),
(15, 11, 13, '2026-07-07 15:04:46'),
(16, 11, 18, '2026-07-03 14:04:46'),
(17, 12, 5, '2026-07-13 18:04:46'),
(18, 12, 10, '2026-07-09 17:04:46'),
(19, 12, 15, '2026-07-05 16:04:46'),
(20, 12, 20, '2026-07-01 15:04:46'),
(21, 12, 1, '2026-06-27 14:04:46'),
(22, 12, 6, '2026-06-23 13:04:46'),
(23, 13, 12, '2026-07-07 18:04:46'),
(24, 13, 17, '2026-07-03 17:04:46'),
(25, 13, 22, '2026-06-29 16:04:46'),
(26, 13, 3, '2026-06-25 15:04:46'),
(27, 13, 8, '2026-06-21 14:04:46'),
(28, 13, 13, '2026-06-17 13:04:46'),
(29, 13, 18, '2026-06-13 12:04:46'),
(30, 14, 19, '2026-07-01 18:04:46'),
(31, 14, 24, '2026-06-27 17:04:46'),
(32, 14, 5, '2026-06-23 16:04:46'),
(33, 14, 10, '2026-06-19 15:04:46'),
(34, 14, 15, '2026-06-15 14:04:46'),
(35, 14, 20, '2026-06-11 13:04:46'),
(36, 14, 1, '2026-08-05 12:04:46'),
(37, 14, 6, '2026-08-01 11:04:46'),
(38, 15, 2, '2026-06-25 18:04:46'),
(39, 15, 7, '2026-06-21 17:04:46'),
(40, 15, 12, '2026-06-17 16:04:46'),
(41, 15, 17, '2026-06-13 15:04:46'),
(42, 15, 22, '2026-08-07 14:04:46'),
(43, 15, 3, '2026-08-03 13:04:46'),
(44, 15, 8, '2026-07-30 12:04:46'),
(45, 15, 13, '2026-07-26 11:04:46'),
(46, 15, 18, '2026-07-22 10:04:46'),
(47, 16, 9, '2026-06-19 18:04:46'),
(48, 16, 14, '2026-06-15 17:04:46'),
(49, 16, 19, '2026-06-11 16:04:46'),
(50, 16, 24, '2026-08-05 15:04:46'),
(51, 16, 5, '2026-08-01 14:04:46'),
(52, 16, 10, '2026-07-28 13:04:46'),
(53, 16, 15, '2026-07-24 12:04:46'),
(54, 16, 20, '2026-07-20 11:04:46'),
(55, 16, 1, '2026-07-16 10:04:46'),
(56, 16, 6, '2026-07-12 09:04:46'),
(57, 17, 16, '2026-06-13 18:04:46'),
(58, 17, 21, '2026-08-07 17:04:46'),
(59, 17, 2, '2026-08-03 16:04:46'),
(60, 18, 23, '2026-08-05 18:04:46'),
(61, 18, 4, '2026-08-01 17:04:46'),
(62, 18, 9, '2026-07-28 16:04:46'),
(63, 18, 14, '2026-07-24 15:04:46'),
(64, 19, 6, '2026-07-30 18:04:46'),
(65, 19, 11, '2026-07-26 17:04:46'),
(66, 19, 16, '2026-07-22 16:04:46'),
(67, 19, 21, '2026-07-18 15:04:46'),
(68, 19, 2, '2026-07-14 14:04:46'),
(69, 20, 13, '2026-07-24 18:04:46'),
(70, 20, 18, '2026-07-20 17:04:46'),
(71, 20, 23, '2026-07-16 16:04:46'),
(72, 20, 4, '2026-07-12 15:04:46'),
(73, 20, 9, '2026-07-08 14:04:46'),
(74, 20, 14, '2026-07-04 13:04:46'),
(75, 21, 20, '2026-07-18 18:04:46'),
(76, 21, 1, '2026-07-14 17:04:46'),
(77, 21, 6, '2026-07-10 16:04:46'),
(78, 21, 11, '2026-07-06 15:04:46'),
(79, 21, 16, '2026-07-02 14:04:46'),
(80, 21, 21, '2026-06-28 13:04:46'),
(81, 21, 2, '2026-06-24 12:04:46'),
(82, 22, 3, '2026-07-12 18:04:46'),
(83, 22, 8, '2026-07-08 17:04:46'),
(84, 22, 13, '2026-07-04 16:04:46'),
(85, 22, 18, '2026-06-30 15:04:46'),
(86, 22, 23, '2026-06-26 14:04:46'),
(87, 22, 4, '2026-06-22 13:04:46'),
(88, 22, 9, '2026-06-18 12:04:46'),
(89, 22, 14, '2026-06-14 11:04:46'),
(90, 23, 10, '2026-07-06 18:04:46'),
(91, 23, 15, '2026-07-02 17:04:46'),
(92, 23, 20, '2026-06-28 16:04:46'),
(93, 23, 1, '2026-06-24 15:04:46'),
(94, 23, 6, '2026-06-20 14:04:46'),
(95, 23, 11, '2026-06-16 13:04:46'),
(96, 23, 16, '2026-06-12 12:04:46'),
(97, 23, 21, '2026-08-06 11:04:46'),
(98, 23, 2, '2026-08-02 10:04:46');

-- --------------------------------------------------------

--
-- Table structure for table `likes`
--

CREATE TABLE `likes` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `media_id` int(11) NOT NULL,
  `liked_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `likes`
--

INSERT INTO `likes` (`id`, `user_id`, `media_id`, `liked_at`) VALUES
(1, 4, 1, '2026-08-08 15:59:29'),
(2, 4, 14, '2026-08-08 16:08:05'),
(3, 4, 20, '2026-08-08 16:08:17'),
(4, 9, 6, '2026-08-02 18:04:46'),
(5, 9, 11, '2026-07-29 17:04:46'),
(6, 10, 13, '2026-07-27 18:04:46'),
(7, 10, 18, '2026-07-23 17:04:46'),
(8, 10, 23, '2026-07-19 16:04:46'),
(9, 11, 20, '2026-07-21 18:04:46'),
(10, 11, 1, '2026-07-17 17:04:46'),
(11, 11, 6, '2026-07-13 16:04:46'),
(12, 11, 11, '2026-07-09 15:04:46'),
(13, 12, 3, '2026-07-15 18:04:46'),
(14, 12, 8, '2026-07-11 17:04:46'),
(15, 12, 13, '2026-07-07 16:04:46'),
(16, 12, 18, '2026-07-03 15:04:46'),
(17, 12, 23, '2026-06-29 14:04:46'),
(18, 13, 10, '2026-07-09 18:04:46'),
(19, 13, 15, '2026-07-05 17:04:46'),
(20, 13, 20, '2026-07-01 16:04:46'),
(21, 13, 1, '2026-06-27 15:04:46'),
(22, 13, 6, '2026-06-23 14:04:46'),
(23, 13, 11, '2026-06-19 13:04:46'),
(24, 14, 17, '2026-07-03 18:04:46'),
(25, 14, 22, '2026-06-29 17:04:46'),
(26, 14, 3, '2026-06-25 16:04:46'),
(27, 14, 8, '2026-06-21 15:04:46'),
(28, 14, 13, '2026-06-17 14:04:46'),
(29, 14, 18, '2026-06-13 13:04:46'),
(30, 14, 23, '2026-08-07 12:04:46'),
(31, 15, 24, '2026-06-27 18:04:46'),
(32, 15, 5, '2026-06-23 17:04:46'),
(33, 15, 10, '2026-06-19 16:04:46'),
(34, 15, 15, '2026-06-15 15:04:46'),
(35, 15, 20, '2026-06-11 14:04:46'),
(36, 15, 1, '2026-08-05 13:04:46'),
(37, 15, 6, '2026-08-01 12:04:46'),
(38, 15, 11, '2026-07-28 11:04:46'),
(39, 16, 7, '2026-06-21 18:04:46'),
(40, 16, 12, '2026-06-17 17:04:46'),
(41, 17, 14, '2026-06-15 18:04:46'),
(42, 17, 19, '2026-06-11 17:04:46'),
(43, 17, 24, '2026-08-05 16:04:46'),
(44, 18, 21, '2026-08-07 18:04:46'),
(45, 18, 2, '2026-08-03 17:04:46'),
(46, 18, 7, '2026-07-30 16:04:46'),
(47, 18, 12, '2026-07-26 15:04:46'),
(48, 19, 4, '2026-08-01 18:04:46'),
(49, 19, 9, '2026-07-28 17:04:46'),
(50, 19, 14, '2026-07-24 16:04:46'),
(51, 19, 19, '2026-07-20 15:04:46'),
(52, 19, 24, '2026-07-16 14:04:46'),
(53, 20, 11, '2026-07-26 18:04:46'),
(54, 20, 16, '2026-07-22 17:04:46'),
(55, 20, 21, '2026-07-18 16:04:46'),
(56, 20, 2, '2026-07-14 15:04:46'),
(57, 20, 7, '2026-07-10 14:04:46'),
(58, 20, 12, '2026-07-06 13:04:46'),
(59, 21, 18, '2026-07-20 18:04:46'),
(60, 21, 23, '2026-07-16 17:04:46'),
(61, 21, 4, '2026-07-12 16:04:46'),
(62, 21, 9, '2026-07-08 15:04:46'),
(63, 21, 14, '2026-07-04 14:04:46'),
(64, 21, 19, '2026-06-30 13:04:46'),
(65, 21, 24, '2026-06-26 12:04:46'),
(66, 22, 1, '2026-07-14 18:04:46'),
(67, 22, 6, '2026-07-10 17:04:46'),
(68, 22, 11, '2026-07-06 16:04:46'),
(69, 22, 16, '2026-07-02 15:04:46'),
(70, 22, 21, '2026-06-28 14:04:46'),
(71, 22, 2, '2026-06-24 13:04:46'),
(72, 22, 7, '2026-06-20 12:04:46'),
(73, 22, 12, '2026-06-16 11:04:46'),
(74, 23, 8, '2026-07-08 18:04:46'),
(75, 23, 13, '2026-07-04 17:04:46');

-- --------------------------------------------------------

--
-- Table structure for table `lists`
--

CREATE TABLE `lists` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `description` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `lists`
--

INSERT INTO `lists` (`id`, `user_id`, `name`, `description`, `created_at`, `updated_at`) VALUES
(1, 4, '8aug', 'today s list', '2026-08-08 16:00:25', '2026-08-08 16:00:25'),
(2, 10, 'Favorite Sci-Fi', 'Stories and worlds worth revisiting.', '2026-07-24 18:04:46', '2026-07-24 18:04:46'),
(3, 11, 'Games to Finish', 'A personal queue for the next free evening.', '2026-07-21 18:04:46', '2026-07-21 18:04:46'),
(4, 11, 'Top Adventures', 'Atmospheric picks for late-night viewing.', '2026-07-13 17:04:46', '2026-07-13 17:04:46'),
(5, 12, 'Late Night Movies', 'Atmospheric picks for late-night viewing.', '2026-07-18 18:04:46', '2026-07-18 18:04:46'),
(6, 12, 'Hidden Gems', 'A rotating set of weekend favorites.', '2026-07-10 17:04:46', '2026-07-10 17:04:46'),
(7, 12, 'Cozy Weekend', 'Stories and worlds worth revisiting.', '2026-07-02 16:04:46', '2026-07-02 16:04:46'),
(8, 14, 'Hidden Gems', 'Stories and worlds worth revisiting.', '2026-07-12 18:04:46', '2026-07-12 18:04:46'),
(9, 15, 'Best Stories', 'A personal queue for the next free evening.', '2026-07-09 18:04:46', '2026-07-09 18:04:46'),
(10, 15, 'Weekend Picks', 'Atmospheric picks for late-night viewing.', '2026-07-01 17:04:46', '2026-07-01 17:04:46'),
(11, 16, 'Cozy Weekend', 'Atmospheric picks for late-night viewing.', '2026-07-06 18:04:46', '2026-07-06 18:04:46'),
(12, 16, 'Favorite Sci-Fi', 'A rotating set of weekend favorites.', '2026-06-28 17:04:46', '2026-06-28 17:04:46'),
(13, 16, 'Late Night Movies', 'Stories and worlds worth revisiting.', '2026-06-20 16:04:46', '2026-06-20 16:04:46'),
(14, 18, 'Favorite Sci-Fi', 'Stories and worlds worth revisiting.', '2026-06-30 18:04:46', '2026-06-30 18:04:46'),
(15, 19, 'Games to Finish', 'A personal queue for the next free evening.', '2026-06-27 18:04:46', '2026-06-27 18:04:46'),
(16, 19, 'Top Adventures', 'Atmospheric picks for late-night viewing.', '2026-06-19 17:04:46', '2026-06-19 17:04:46'),
(17, 20, 'Late Night Movies', 'Atmospheric picks for late-night viewing.', '2026-06-24 18:04:46', '2026-06-24 18:04:46'),
(18, 20, 'Hidden Gems', 'A rotating set of weekend favorites.', '2026-06-16 17:04:46', '2026-06-16 17:04:46'),
(19, 20, 'Cozy Weekend', 'Stories and worlds worth revisiting.', '2026-07-23 16:04:46', '2026-07-23 16:04:46'),
(20, 22, 'Hidden Gems', 'Stories and worlds worth revisiting.', '2026-06-18 18:04:46', '2026-06-18 18:04:46'),
(21, 23, 'Best Stories', 'A personal queue for the next free evening.', '2026-06-15 18:04:46', '2026-06-15 18:04:46'),
(22, 23, 'Weekend Picks', 'Atmospheric picks for late-night viewing.', '2026-07-22 17:04:46', '2026-07-22 17:04:46');

-- --------------------------------------------------------

--
-- Table structure for table `list_items`
--

CREATE TABLE `list_items` (
  `id` int(11) NOT NULL,
  `list_id` int(11) NOT NULL,
  `media_id` int(11) NOT NULL,
  `added_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `list_items`
--

INSERT INTO `list_items` (`id`, `list_id`, `media_id`, `added_at`) VALUES
(1, 1, 1, '2026-08-08 16:00:28'),
(2, 1, 15, '2026-08-08 16:07:07'),
(3, 2, 5, '2026-08-03 18:04:46'),
(4, 2, 8, '2026-07-29 17:04:46'),
(5, 2, 11, '2026-07-24 16:04:46'),
(6, 3, 9, '2026-08-02 18:04:46'),
(7, 3, 12, '2026-07-28 17:04:46'),
(8, 3, 15, '2026-07-23 16:04:46'),
(9, 4, 16, '2026-08-01 18:04:46'),
(10, 4, 19, '2026-07-27 17:04:46'),
(11, 4, 22, '2026-07-22 16:04:46'),
(12, 4, 1, '2026-07-17 15:04:46'),
(13, 5, 13, '2026-08-01 18:04:46'),
(14, 5, 16, '2026-07-27 17:04:46'),
(15, 5, 19, '2026-07-22 16:04:46'),
(16, 6, 20, '2026-07-31 18:04:46'),
(17, 6, 23, '2026-07-26 17:04:46'),
(18, 6, 2, '2026-07-21 16:04:46'),
(19, 6, 5, '2026-07-16 15:04:46'),
(20, 7, 3, '2026-07-30 18:04:46'),
(21, 7, 6, '2026-07-25 17:04:46'),
(22, 7, 9, '2026-07-20 16:04:46'),
(23, 7, 12, '2026-07-15 15:04:46'),
(24, 7, 15, '2026-07-10 14:04:46'),
(25, 8, 21, '2026-07-30 18:04:46'),
(26, 8, 24, '2026-07-25 17:04:46'),
(27, 8, 3, '2026-07-20 16:04:46'),
(28, 9, 1, '2026-07-29 18:04:46'),
(29, 9, 4, '2026-07-24 17:04:46'),
(30, 9, 7, '2026-07-19 16:04:46'),
(31, 10, 8, '2026-07-28 18:04:46'),
(32, 10, 11, '2026-07-23 17:04:46'),
(33, 10, 14, '2026-07-18 16:04:46'),
(34, 10, 17, '2026-07-13 15:04:46'),
(35, 11, 5, '2026-07-28 18:04:46'),
(36, 11, 8, '2026-07-23 17:04:46'),
(37, 11, 11, '2026-07-18 16:04:46'),
(38, 12, 12, '2026-07-27 18:04:46'),
(39, 12, 15, '2026-07-22 17:04:46'),
(40, 12, 18, '2026-07-17 16:04:46'),
(41, 12, 21, '2026-07-12 15:04:46'),
(42, 13, 19, '2026-07-26 18:04:46'),
(43, 13, 22, '2026-07-21 17:04:46'),
(44, 13, 1, '2026-07-16 16:04:46'),
(45, 13, 4, '2026-07-11 15:04:46'),
(46, 13, 7, '2026-07-06 14:04:46'),
(47, 14, 13, '2026-07-26 18:04:46'),
(48, 14, 16, '2026-07-21 17:04:46'),
(49, 14, 19, '2026-07-16 16:04:46'),
(50, 15, 17, '2026-07-25 18:04:46'),
(51, 15, 20, '2026-07-20 17:04:46'),
(52, 15, 23, '2026-07-15 16:04:46'),
(53, 16, 24, '2026-07-24 18:04:46'),
(54, 16, 3, '2026-07-19 17:04:46'),
(55, 16, 6, '2026-07-14 16:04:46'),
(56, 16, 9, '2026-07-09 15:04:46'),
(57, 17, 21, '2026-07-24 18:04:46'),
(58, 17, 24, '2026-07-19 17:04:46'),
(59, 17, 3, '2026-07-14 16:04:46'),
(60, 18, 4, '2026-07-23 18:04:46'),
(61, 18, 7, '2026-07-18 17:04:46'),
(62, 18, 10, '2026-07-13 16:04:46'),
(63, 18, 13, '2026-07-08 15:04:46'),
(64, 19, 11, '2026-07-22 18:04:46'),
(65, 19, 14, '2026-07-17 17:04:46'),
(66, 19, 17, '2026-07-12 16:04:46'),
(67, 19, 20, '2026-07-07 15:04:46'),
(68, 19, 23, '2026-07-02 14:04:46'),
(69, 20, 5, '2026-07-22 18:04:46'),
(70, 20, 8, '2026-07-17 17:04:46'),
(71, 20, 11, '2026-07-12 16:04:46'),
(72, 21, 9, '2026-07-21 18:04:46'),
(73, 21, 12, '2026-07-16 17:04:46'),
(74, 21, 15, '2026-07-11 16:04:46'),
(75, 22, 16, '2026-07-20 18:04:46'),
(76, 22, 19, '2026-07-15 17:04:46'),
(77, 22, 22, '2026-07-10 16:04:46'),
(78, 22, 1, '2026-07-05 15:04:46');

-- --------------------------------------------------------

--
-- Table structure for table `media_items`
--

CREATE TABLE `media_items` (
  `id` int(11) NOT NULL,
  `frontend_id` varchar(32) NOT NULL,
  `type` enum('movie','game') NOT NULL,
  `title` varchar(150) NOT NULL,
  `release_year` smallint(6) NOT NULL,
  `genre` varchar(150) NOT NULL,
  `community_rating` decimal(3,1) DEFAULT 0.0,
  `description` text DEFAULT NULL,
  `image_path` varchar(255) DEFAULT NULL,
  `language` varchar(50) DEFAULT NULL,
  `runtime_minutes` int(11) DEFAULT NULL,
  `director` varchar(100) DEFAULT NULL,
  `platforms` varchar(150) DEFAULT NULL,
  `game_mode` varchar(100) DEFAULT NULL,
  `developer` varchar(100) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `media_items`
--

INSERT INTO `media_items` (`id`, `frontend_id`, `type`, `title`, `release_year`, `genre`, `community_rating`, `description`, `image_path`, `language`, `runtime_minutes`, `director`, `platforms`, `game_mode`, `developer`, `created_at`) VALUES
(1, 'movie-1', 'movie', 'Midnight Signal', 2026, 'Sci-Fi · Mystery', 7.3, 'Midnight Signal follows unforgettable characters through a cinematic story shaped by discovery, conflict, and difficult choices.', 'assets/media/movies/midnight-signal.webp.png', 'English', 84, 'Mara Voss', NULL, NULL, NULL, '2026-08-07 14:28:44'),
(2, 'movie-2', 'movie', 'The Last Orbit', 2025, 'Drama · Adventure', 7.4, 'The Last Orbit follows unforgettable characters through a cinematic story shaped by discovery, conflict, and difficult choices.', NULL, 'French', 102, 'Jon Bell', NULL, NULL, NULL, '2026-08-07 14:28:44'),
(3, 'movie-3', 'movie', 'Paper Kingdom', 2024, 'Thriller · Crime', 7.5, 'Paper Kingdom follows unforgettable characters through a cinematic story shaped by discovery, conflict, and difficult choices.', NULL, 'Spanish', 118, 'Nadia Cole', NULL, NULL, NULL, '2026-08-07 14:28:44'),
(4, 'movie-4', 'movie', 'Neon Hollow', 2023, 'Fantasy · Drama', 7.6, 'Neon Hollow follows unforgettable characters through a cinematic story shaped by discovery, conflict, and difficult choices.', NULL, 'Japanese', 134, 'Evan Cross', NULL, NULL, NULL, '2026-08-07 14:28:44'),
(5, 'movie-5', 'movie', 'Silent Current', 2022, 'Sci-Fi · Mystery', 7.7, 'Silent Current follows unforgettable characters through a cinematic story shaped by discovery, conflict, and difficult choices.', NULL, 'English', 96, 'Mara Voss', NULL, NULL, NULL, '2026-08-07 14:28:44'),
(6, 'movie-6', 'movie', 'Solar Drift', 2021, 'Drama · Adventure', 7.8, 'Solar Drift follows unforgettable characters through a cinematic story shaped by discovery, conflict, and difficult choices.', NULL, 'French', 145, 'Jon Bell', NULL, NULL, NULL, '2026-08-07 14:28:44'),
(7, 'movie-7', 'movie', 'Iron Bloom', 2020, 'Thriller · Crime', 7.9, 'Iron Bloom follows unforgettable characters through a cinematic story shaped by discovery, conflict, and difficult choices.', NULL, 'Spanish', 84, 'Nadia Cole', NULL, NULL, NULL, '2026-08-07 14:28:44'),
(8, 'movie-8', 'movie', 'The Long Goodbye', 2019, 'Fantasy · Drama', 8.0, 'The Long Goodbye follows unforgettable characters through a cinematic story shaped by discovery, conflict, and difficult choices.', NULL, 'Japanese', 102, 'Evan Cross', NULL, NULL, NULL, '2026-08-07 14:28:44'),
(9, 'movie-9', 'movie', 'Echo Valley', 2026, 'Sci-Fi · Mystery', 8.1, 'Echo Valley follows unforgettable characters through a cinematic story shaped by discovery, conflict, and difficult choices.', NULL, 'English', 118, 'Mara Voss', NULL, NULL, NULL, '2026-08-07 14:28:44'),
(10, 'movie-10', 'movie', 'Glass Horizon', 2025, 'Drama · Adventure', 8.2, 'Glass Horizon follows unforgettable characters through a cinematic story shaped by discovery, conflict, and difficult choices.', NULL, 'French', 134, 'Jon Bell', NULL, NULL, NULL, '2026-08-07 14:28:44'),
(11, 'movie-11', 'movie', 'Afterlight', 2024, 'Thriller · Crime', 8.3, 'Afterlight follows unforgettable characters through a cinematic story shaped by discovery, conflict, and difficult choices.', NULL, 'Spanish', 96, 'Nadia Cole', NULL, NULL, NULL, '2026-08-07 14:28:44'),
(12, 'movie-12', 'movie', 'Northbound', 2023, 'Fantasy · Drama', 8.4, 'Northbound follows unforgettable characters through a cinematic story shaped by discovery, conflict, and difficult choices.', NULL, 'Japanese', 145, 'Evan Cross', NULL, NULL, NULL, '2026-08-07 14:28:44'),
(13, 'game-1', 'game', 'Astral Forge', 2026, 'RPG · Adventure', 7.3, 'Explore the world of Astral Forge, a polished interactive adventure where exploration, strategy, and player choices shape every journey.', NULL, NULL, NULL, NULL, 'PC, PlayStation, Xbox', 'Single Player', 'Northlight Studio', '2026-08-07 14:28:44'),
(14, 'game-2', 'game', 'Night Circuit', 2025, 'Action · Racing', 7.4, 'Explore the world of Night Circuit, a polished interactive adventure where exploration, strategy, and player choices shape every journey.', NULL, NULL, NULL, NULL, 'PC, Nintendo', 'Multiplayer', 'Red Circuit Games', '2026-08-07 14:28:44'),
(15, 'game-3', 'game', 'Wild Atlas', 2024, 'Indie · Exploration', 7.5, 'Explore the world of Wild Atlas, a polished interactive adventure where exploration, strategy, and player choices shape every journey.', NULL, NULL, NULL, NULL, 'PlayStation, Xbox', 'Co-op', 'Wildpath Interactive', '2026-08-07 14:28:44'),
(16, 'game-4', 'game', 'Echo Protocol', 2023, 'Strategy · Sci-Fi', 7.6, 'Explore the world of Echo Protocol, a polished interactive adventure where exploration, strategy, and player choices shape every journey.', NULL, NULL, NULL, NULL, 'PC, Mobile', 'Single Player', 'Echo Works', '2026-08-07 14:28:44'),
(17, 'game-5', 'game', 'Golden Ruins', 2022, 'RPG · Adventure', 7.7, 'Explore the world of Golden Ruins, a polished interactive adventure where exploration, strategy, and player choices shape every journey.', NULL, NULL, NULL, NULL, 'Nintendo, PlayStation', 'Multiplayer', 'Northlight Studio', '2026-08-07 14:28:44'),
(18, 'game-6', 'game', 'Void Runner', 2021, 'Action · Racing', 7.8, 'Explore the world of Void Runner, a polished interactive adventure where exploration, strategy, and player choices shape every journey.', NULL, NULL, NULL, NULL, 'PC, PlayStation, Xbox', 'Co-op', 'Red Circuit Games', '2026-08-07 14:28:44'),
(19, 'game-7', 'game', 'Arcane Trail', 2020, 'Indie · Exploration', 7.9, 'Explore the world of Arcane Trail, a polished interactive adventure where exploration, strategy, and player choices shape every journey.', NULL, NULL, NULL, NULL, 'PC, Nintendo', 'Single Player', 'Wildpath Interactive', '2026-08-07 14:28:44'),
(20, 'game-8', 'game', 'Deep Frontier', 2019, 'Strategy · Sci-Fi', 8.0, 'Explore the world of Deep Frontier, a polished interactive adventure where exploration, strategy, and player choices shape every journey.', NULL, NULL, NULL, NULL, 'PlayStation, Xbox', 'Multiplayer', 'Echo Works', '2026-08-07 14:28:44'),
(21, 'game-9', 'game', 'Pixel Odyssey', 2026, 'RPG · Adventure', 8.1, 'Explore the world of Pixel Odyssey, a polished interactive adventure where exploration, strategy, and player choices shape every journey.', NULL, NULL, NULL, NULL, 'PC, Mobile', 'Co-op', 'Northlight Studio', '2026-08-07 14:28:44'),
(22, 'game-10', 'game', 'Crimson Tactics', 2025, 'Action · Racing', 8.2, 'Explore the world of Crimson Tactics, a polished interactive adventure where exploration, strategy, and player choices shape every journey.', NULL, NULL, NULL, NULL, 'Nintendo, PlayStation', 'Single Player', 'Red Circuit Games', '2026-08-07 14:28:44'),
(23, 'game-11', 'game', 'Skybound', 2024, 'Indie · Exploration', 8.3, 'Explore the world of Skybound, a polished interactive adventure where exploration, strategy, and player choices shape every journey.', NULL, NULL, NULL, NULL, 'PC, PlayStation, Xbox', 'Multiplayer', 'Wildpath Interactive', '2026-08-07 14:28:44'),
(24, 'game-12', 'game', 'Lost Frequency', 2023, 'Strategy · Sci-Fi', 8.4, 'Explore the world of Lost Frequency, a polished interactive adventure where exploration, strategy, and player choices shape every journey.', NULL, NULL, NULL, NULL, 'PC, Nintendo', 'Co-op', 'Echo Works', '2026-08-07 14:28:44'),
(25, 'movie-13', 'movie', 'Obsidian Tide', 2026, 'Mystery · Thriller', 7.8, 'A coastal investigator follows impossible footprints across a beach that vanishes each night. The case draws her toward a secret buried beneath the black water.', NULL, 'English', 112, 'Selene Ward', NULL, NULL, NULL, '2026-08-08 19:21:34'),
(26, 'movie-14', 'movie', 'Lanterns Beyond', 2024, 'Fantasy · Adventure', 8.4, 'Two estranged siblings cross a fading kingdom guided by lanterns that remember the dead. Their journey forces them to choose which family stories deserve to survive.', NULL, 'Japanese', 128, 'Iris Takeda', NULL, NULL, NULL, '2026-08-08 19:21:34'),
(27, 'movie-15', 'movie', 'Static Eden', 2025, 'Sci-Fi · Drama', 7.2, 'Residents of a perfect orbital garden begin hearing broadcasts from a world officially declared empty. A young engineer risks exile to trace the voice behind the static.', NULL, 'English', 119, 'Caleb Venn', NULL, NULL, NULL, '2026-08-08 19:21:34'),
(28, 'movie-16', 'movie', 'The Cinder Road', 2021, 'Drama · Adventure', 6.8, 'A traveling medic crosses a fire-scarred countryside to return a lost journal. Each stop reveals another version of the disaster that divided the region.', NULL, 'French', 104, 'Amelie Rowan', NULL, NULL, NULL, '2026-08-08 19:21:34'),
(29, 'movie-17', 'movie', 'Pale Meridian', 2023, 'Horror · Mystery', 7.6, 'An isolated observatory records a sunrise that never reaches the valley below. The night crew discovers that something in the darkness is measuring them in return.', NULL, 'Spanish', 97, 'Tomas Vale', NULL, NULL, NULL, '2026-08-08 19:21:34'),
(30, 'movie-18', 'movie', 'City of Emberglass', 2020, 'Fantasy · Thriller', 8.1, 'In a city built from heat-shaped glass, an archivist uncovers a map that changes whenever someone lies. Following it may expose the truth behind the city’s celebrated founder.', NULL, 'Arabic', 132, 'Nadia Serrin', NULL, NULL, NULL, '2026-08-08 19:21:34'),
(31, 'movie-19', 'movie', 'Blackwater Crown', 2019, 'Action · Drama', 6.4, 'A retired river pilot is forced back onto dangerous waters when rival crews hunt a legendary cargo. Survival depends on a crew that no longer trusts its captain.', NULL, 'English', 108, 'Marcus Flint', NULL, NULL, NULL, '2026-08-08 19:21:34'),
(32, 'movie-20', 'movie', 'The Quiet Engine', 2022, 'Sci-Fi · Mystery', 8.8, 'A machine beneath a silent city predicts every sound before it happens. When it forecasts a voice belonging to nobody alive, its caretaker begins investigating the impossible recording.', NULL, 'German', 116, 'Elara Moss', NULL, NULL, NULL, '2026-08-08 19:21:34'),
(33, 'movie-21', 'movie', 'Under Violet Skies', 2018, 'Adventure · Drama', 7.1, 'Three friends follow an abandoned rail line through a landscape transformed by violet storms. The trip becomes a final chance to repair a friendship they thought was lost.', NULL, 'English', 101, 'June Halden', NULL, NULL, NULL, '2026-08-08 19:21:34'),
(34, 'movie-22', 'movie', 'Hollow North', 2026, 'Horror · Thriller', 9.0, 'A rescue team enters a northern mining town after every resident disappears overnight. Beneath the frozen streets, the town’s machinery is still running by itself.', NULL, 'Norwegian', 124, 'Soren Pike', NULL, NULL, NULL, '2026-08-08 19:21:34'),
(35, 'game-13', 'game', 'Riftwarden', 2026, 'RPG · Fantasy', 8.6, 'Guard unstable rifts across a fractured realm, recruit unlikely allies, and shape a branching campaign through difficult choices.', NULL, NULL, NULL, NULL, 'PC, PlayStation, Xbox', 'Single Player', 'Silver Anvil Studio', '2026-08-08 19:21:34'),
(36, 'game-14', 'game', 'Circuit Vale', 2024, 'Strategy · Sci-Fi', 7.4, 'Build a living network across an electronic frontier where every route changes the battlefield. Compete for resources or outmaneuver adaptive rivals.', NULL, NULL, NULL, NULL, 'PC, Xbox', 'Multiplayer', 'Vale Logic Works', '2026-08-08 19:21:34'),
(37, 'game-15', 'game', 'Ember Relay', 2025, 'Action · Adventure', 8.0, 'Carry a fading flame through hostile floating settlements using fast traversal and precise combat. Each successful relay permanently transforms the route ahead.', NULL, NULL, NULL, NULL, 'PC, PlayStation', 'Single Player', 'Kindled Path Games', '2026-08-08 19:21:34'),
(38, 'game-16', 'game', 'Tidal Machine', 2021, 'Puzzle · Sci-Fi', 6.9, 'Repair a submerged planetary engine by redirecting currents through enormous mechanical chambers. Environmental puzzles reveal why the original crew abandoned it.', NULL, NULL, NULL, NULL, 'PC', 'Single Player', 'Blue Current Interactive', '2026-08-08 19:21:34'),
(39, 'game-17', 'game', 'Ashen Compass', 2023, 'Survival · Adventure', 7.7, 'Navigate an ash-covered wilderness with a compass that points toward memories instead of north. Build shelter, manage supplies, and uncover vanished settlements.', NULL, NULL, NULL, NULL, 'PC, PlayStation, Xbox', 'Single Player', 'Grey Pine Studio', '2026-08-08 19:21:34'),
(40, 'game-18', 'game', 'Velocity Ghosts', 2022, 'Racing · Action', 8.3, 'Race through shifting midnight circuits while chasing recordings left by legendary drivers. Dynamic routes reward risky shortcuts and coordinated team play.', NULL, NULL, NULL, NULL, 'PlayStation, Xbox', 'Multiplayer', 'Phantom Apex', '2026-08-08 19:21:34'),
(41, 'game-19', 'game', 'Crown of Moss', 2020, 'RPG · Adventure', 7.0, 'Explore a miniature kingdom reclaimed by forests and negotiate with factions living among colossal ruins. Your alliances reshape every region.', NULL, NULL, NULL, NULL, 'PC, PlayStation', 'Single Player', 'Fernlight Assembly', '2026-08-08 19:21:34'),
(42, 'game-20', 'game', 'Signal Bastion', 2026, 'Strategy · Action', 9.1, 'Defend a remote communications fortress through tactical construction and direct combat. Every transmitted message attracts new allies and more dangerous enemies.', NULL, NULL, NULL, NULL, 'PC, Xbox', 'Multiplayer', 'North Beacon Labs', '2026-08-08 19:21:34'),
(43, 'game-21', 'game', 'Lumen Divide', 2019, 'Puzzle · Fantasy', 6.1, 'Split light into physical paths to traverse an ancient observatory suspended between two worlds. Each solved chamber changes the rules of the next.', NULL, NULL, NULL, NULL, 'PC', 'Single Player', 'Prism Hollow', '2026-08-08 19:21:34'),
(44, 'game-22', 'game', 'Starfall Nomads', 2025, 'Survival · Sci-Fi', 8.7, 'Lead a roaming convoy across planets struck by recurring meteor storms. Gather resources, customize vehicles, and decide when to cooperate with other crews.', NULL, NULL, NULL, NULL, 'PC, PlayStation, Xbox', 'Multiplayer', 'Far Orbit Collective', '2026-08-08 19:21:34');

-- --------------------------------------------------------

--
-- Table structure for table `ratings`
--

CREATE TABLE `ratings` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `media_id` int(11) NOT NULL,
  `rating` tinyint(4) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ;

--
-- Dumping data for table `ratings`
--

INSERT INTO `ratings` (`id`, `user_id`, `media_id`, `rating`, `created_at`, `updated_at`) VALUES
(1, 4, 1, 8, '2026-08-08 15:59:41', '2026-08-08 15:59:41'),
(2, 4, 15, 10, '2026-08-08 16:06:53', '2026-08-08 16:06:53'),
(3, 4, 20, 7, '2026-08-08 16:08:19', '2026-08-08 16:08:19'),
(4, 9, 1, 4, '2026-08-06 18:04:46', '2026-08-06 18:04:46'),
(5, 9, 4, 6, '2026-08-01 17:04:46', '2026-08-01 17:04:46'),
(6, 9, 7, 8, '2026-07-27 16:04:46', '2026-07-27 16:04:46'),
(7, 10, 6, 7, '2026-07-30 18:04:46', '2026-07-30 18:04:46'),
(8, 10, 9, 9, '2026-07-25 17:04:46', '2026-07-25 17:04:46'),
(9, 10, 12, 4, '2026-07-20 16:04:46', '2026-07-20 16:04:46'),
(10, 10, 15, 6, '2026-07-15 15:04:46', '2026-07-15 15:04:46'),
(11, 11, 11, 10, '2026-07-23 18:04:46', '2026-07-23 18:04:46'),
(12, 11, 14, 5, '2026-07-18 17:04:46', '2026-07-18 17:04:46'),
(13, 11, 17, 7, '2026-07-13 16:04:46', '2026-07-13 16:04:46'),
(14, 11, 20, 9, '2026-07-08 15:04:46', '2026-07-08 15:04:46'),
(15, 11, 23, 4, '2026-07-03 14:04:46', '2026-07-03 14:04:46'),
(16, 12, 16, 6, '2026-07-16 18:04:46', '2026-07-16 18:04:46'),
(17, 12, 19, 8, '2026-07-11 17:04:46', '2026-07-11 17:04:46'),
(18, 12, 22, 10, '2026-07-06 16:04:46', '2026-07-06 16:04:46'),
(19, 12, 1, 5, '2026-07-01 15:04:46', '2026-07-01 15:04:46'),
(20, 12, 4, 7, '2026-06-26 14:04:46', '2026-06-26 14:04:46'),
(21, 12, 7, 9, '2026-06-21 13:04:46', '2026-06-21 13:04:46'),
(22, 13, 21, 9, '2026-07-09 18:04:46', '2026-07-09 18:04:46'),
(23, 13, 24, 4, '2026-07-04 17:04:46', '2026-07-04 17:04:46'),
(24, 13, 3, 6, '2026-06-29 16:04:46', '2026-06-29 16:04:46'),
(25, 13, 6, 8, '2026-06-24 15:04:46', '2026-06-24 15:04:46'),
(26, 13, 9, 10, '2026-06-19 14:04:46', '2026-06-19 14:04:46'),
(27, 13, 12, 5, '2026-06-14 13:04:46', '2026-06-14 13:04:46'),
(28, 13, 15, 7, '2026-08-06 12:04:46', '2026-08-06 12:04:46'),
(29, 14, 2, 5, '2026-07-02 18:04:46', '2026-07-02 18:04:46'),
(30, 14, 5, 7, '2026-06-27 17:04:46', '2026-06-27 17:04:46'),
(31, 14, 8, 9, '2026-06-22 16:04:46', '2026-06-22 16:04:46'),
(32, 14, 11, 4, '2026-06-17 15:04:46', '2026-06-17 15:04:46'),
(33, 14, 14, 6, '2026-06-12 14:04:46', '2026-06-12 14:04:46'),
(34, 14, 17, 8, '2026-08-04 13:04:46', '2026-08-04 13:04:46'),
(35, 14, 20, 10, '2026-07-30 12:04:46', '2026-07-30 12:04:46'),
(36, 14, 23, 5, '2026-07-25 11:04:46', '2026-07-25 11:04:46'),
(37, 15, 7, 8, '2026-06-25 18:04:46', '2026-06-25 18:04:46'),
(38, 15, 10, 10, '2026-06-20 17:04:46', '2026-06-20 17:04:46'),
(39, 15, 13, 5, '2026-06-15 16:04:46', '2026-06-15 16:04:46'),
(40, 15, 16, 7, '2026-06-10 15:04:46', '2026-06-10 15:04:46'),
(41, 15, 19, 9, '2026-08-02 14:04:46', '2026-08-02 14:04:46'),
(42, 15, 22, 4, '2026-07-28 13:04:46', '2026-07-28 13:04:46'),
(43, 15, 1, 6, '2026-07-23 12:04:46', '2026-07-23 12:04:46'),
(44, 15, 4, 8, '2026-07-18 11:04:46', '2026-07-18 11:04:46'),
(46, 16, 12, 4, '2026-06-18 18:04:46', '2026-06-18 18:04:46'),
(47, 16, 15, 6, '2026-06-13 17:04:46', '2026-06-13 17:04:46'),
(48, 16, 18, 8, '2026-08-05 16:04:46', '2026-08-05 16:04:46'),
(49, 16, 21, 10, '2026-07-31 15:04:46', '2026-07-31 15:04:46'),
(50, 16, 24, 5, '2026-07-26 14:04:46', '2026-07-26 14:04:46'),
(51, 16, 3, 7, '2026-07-21 13:04:46', '2026-07-21 13:04:46'),
(52, 16, 6, 9, '2026-07-16 12:04:46', '2026-07-16 12:04:46'),
(53, 16, 9, 4, '2026-07-11 11:04:46', '2026-07-11 11:04:46'),
(56, 17, 17, 7, '2026-06-11 18:04:46', '2026-06-11 18:04:46'),
(57, 17, 20, 9, '2026-08-03 17:04:46', '2026-08-03 17:04:46'),
(58, 17, 23, 4, '2026-07-29 16:04:46', '2026-07-29 16:04:46'),
(59, 18, 22, 10, '2026-08-01 18:04:46', '2026-08-01 18:04:46'),
(60, 18, 1, 5, '2026-07-27 17:04:46', '2026-07-27 17:04:46'),
(61, 18, 4, 7, '2026-07-22 16:04:46', '2026-07-22 16:04:46'),
(62, 18, 7, 9, '2026-07-17 15:04:46', '2026-07-17 15:04:46'),
(63, 19, 3, 6, '2026-07-25 18:04:46', '2026-07-25 18:04:46'),
(64, 19, 6, 8, '2026-07-20 17:04:46', '2026-07-20 17:04:46'),
(65, 19, 9, 10, '2026-07-15 16:04:46', '2026-07-15 16:04:46'),
(66, 19, 12, 5, '2026-07-10 15:04:46', '2026-07-10 15:04:46'),
(67, 19, 15, 7, '2026-07-05 14:04:46', '2026-07-05 14:04:46'),
(68, 20, 8, 9, '2026-07-18 18:04:46', '2026-07-18 18:04:46'),
(69, 20, 11, 4, '2026-07-13 17:04:46', '2026-07-13 17:04:46'),
(70, 20, 14, 6, '2026-07-08 16:04:46', '2026-07-08 16:04:46'),
(71, 20, 17, 8, '2026-07-03 15:04:46', '2026-07-03 15:04:46'),
(72, 20, 20, 10, '2026-06-28 14:04:46', '2026-06-28 14:04:46'),
(73, 20, 23, 5, '2026-06-23 13:04:46', '2026-06-23 13:04:46'),
(74, 21, 13, 5, '2026-07-11 18:04:46', '2026-07-11 18:04:46'),
(75, 21, 16, 7, '2026-07-06 17:04:46', '2026-07-06 17:04:46'),
(76, 21, 19, 9, '2026-07-01 16:04:46', '2026-07-01 16:04:46'),
(77, 21, 22, 4, '2026-06-26 15:04:46', '2026-06-26 15:04:46'),
(78, 21, 1, 6, '2026-06-21 14:04:46', '2026-06-21 14:04:46'),
(79, 21, 4, 8, '2026-06-16 13:04:46', '2026-06-16 13:04:46'),
(80, 21, 7, 10, '2026-06-11 12:04:46', '2026-06-11 12:04:46'),
(81, 22, 18, 8, '2026-07-04 18:04:46', '2026-07-04 18:04:46'),
(82, 22, 21, 10, '2026-06-29 17:04:46', '2026-06-29 17:04:46'),
(83, 22, 24, 5, '2026-06-24 16:04:46', '2026-06-24 16:04:46'),
(84, 22, 3, 7, '2026-06-19 15:04:46', '2026-06-19 15:04:46'),
(85, 22, 6, 9, '2026-06-14 14:04:46', '2026-06-14 14:04:46'),
(86, 22, 9, 4, '2026-08-06 13:04:46', '2026-08-06 13:04:46'),
(87, 22, 12, 6, '2026-08-01 12:04:46', '2026-08-01 12:04:46'),
(88, 22, 15, 8, '2026-07-27 11:04:46', '2026-07-27 11:04:46'),
(89, 23, 23, 4, '2026-06-27 18:04:46', '2026-06-27 18:04:46'),
(90, 23, 2, 6, '2026-06-22 17:04:46', '2026-06-22 17:04:46'),
(91, 23, 5, 8, '2026-06-17 16:04:46', '2026-06-17 16:04:46'),
(92, 23, 8, 10, '2026-06-12 15:04:46', '2026-06-12 15:04:46'),
(93, 23, 11, 5, '2026-08-04 14:04:46', '2026-08-04 14:04:46'),
(94, 23, 14, 7, '2026-07-30 13:04:46', '2026-07-30 13:04:46'),
(95, 23, 17, 9, '2026-07-25 12:04:46', '2026-07-25 12:04:46'),
(96, 23, 20, 4, '2026-07-20 11:04:46', '2026-07-20 11:04:46');

-- --------------------------------------------------------

--
-- Table structure for table `reviews`
--

CREATE TABLE `reviews` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `media_id` int(11) NOT NULL,
  `review_text` text NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `reviews`
--

INSERT INTO `reviews` (`id`, `user_id`, `media_id`, `review_text`, `created_at`, `updated_at`) VALUES
(1, 4, 1, 'It was very nice , i recommend it', '2026-08-08 16:00:03', '2026-08-08 16:05:36'),
(2, 4, 15, 'what a game !!!!!!!', '2026-08-08 16:07:01', '2026-08-08 16:07:01'),
(3, 9, 1, 'The atmosphere was excellent, though the final stretch felt a little rushed.', '2026-08-05 16:04:46', '2026-08-05 16:04:46'),
(4, 10, 13, 'A strong idea with a few uneven scenes, but it stayed with me afterward.', '2026-08-01 16:04:46', '2026-08-01 16:04:46'),
(5, 10, 2, 'One of my favorite fictional releases this year; confident and memorable.', '2026-07-23 15:04:46', '2026-07-23 15:04:46'),
(6, 11, 2, 'The pacing took time to settle, then the story became genuinely rewarding.', '2026-07-28 16:04:46', '2026-07-28 16:04:46'),
(7, 11, 3, 'Fun and polished overall, although a few sections became repetitive.', '2026-07-19 15:04:46', '2026-07-19 15:04:46'),
(8, 11, 4, 'Beautiful direction and an interesting premise, even when it plays things safe.', '2026-07-10 14:04:46', '2026-07-10 14:04:46'),
(9, 12, 3, 'Beautiful direction and an interesting premise, even when it plays things safe.', '2026-07-24 16:04:46', '2026-07-24 16:04:46'),
(10, 12, 4, 'Not every choice worked for me, but the strongest moments were excellent.', '2026-07-15 15:04:46', '2026-07-15 15:04:46'),
(11, 12, 5, 'A thoughtful experience with enough surprises to justify a second visit.', '2026-07-06 14:04:46', '2026-07-06 14:04:46'),
(12, 12, 6, 'The central concept is compelling and the execution is mostly satisfying.', '2026-06-27 13:04:46', '2026-06-27 13:04:46'),
(13, 13, 4, 'A thoughtful experience with enough surprises to justify a second visit.', '2026-07-20 16:04:46', '2026-07-20 16:04:46'),
(14, 13, 5, 'The central concept is compelling and the execution is mostly satisfying.', '2026-07-11 15:04:46', '2026-07-11 15:04:46'),
(15, 13, 6, 'The atmosphere was excellent, though the final stretch felt a little rushed.', '2026-07-02 14:04:46', '2026-07-02 14:04:46'),
(16, 13, 7, 'I really enjoyed the world, soundtrack, and quieter character moments.', '2026-06-23 13:04:46', '2026-06-23 13:04:46'),
(17, 13, 8, 'A strong idea with a few uneven scenes, but it stayed with me afterward.', '2026-06-14 12:04:46', '2026-06-14 12:04:46'),
(18, 14, 1, 'The atmosphere was excellent, though the final stretch felt a little rushed.', '2026-07-16 16:04:46', '2026-07-16 16:04:46'),
(19, 15, 1, 'A strong idea with a few uneven scenes, but it stayed with me afterward.', '2026-07-12 16:04:46', '2026-07-12 16:04:46'),
(20, 15, 13, 'One of my favorite fictional releases this year; confident and memorable.', '2026-07-03 15:04:46', '2026-07-03 15:04:46'),
(21, 16, 1, 'The pacing took time to settle, then the story became genuinely rewarding.', '2026-07-08 16:04:46', '2026-07-08 16:04:46'),
(22, 16, 13, 'Fun and polished overall, although a few sections became repetitive.', '2026-06-29 15:04:46', '2026-06-29 15:04:46'),
(23, 16, 2, 'Beautiful direction and an interesting premise, even when it plays things safe.', '2026-06-20 14:04:46', '2026-06-20 14:04:46'),
(24, 17, 1, 'Beautiful direction and an interesting premise, even when it plays things safe.', '2026-07-04 16:04:46', '2026-07-04 16:04:46'),
(25, 17, 13, 'Not every choice worked for me, but the strongest moments were excellent.', '2026-06-25 15:04:46', '2026-06-25 15:04:46'),
(26, 17, 2, 'A thoughtful experience with enough surprises to justify a second visit.', '2026-06-16 14:04:46', '2026-06-16 14:04:46'),
(27, 17, 3, 'The central concept is compelling and the execution is mostly satisfying.', '2026-08-01 13:04:46', '2026-08-01 13:04:46'),
(28, 18, 1, 'A thoughtful experience with enough surprises to justify a second visit.', '2026-06-30 16:04:46', '2026-06-30 16:04:46'),
(29, 18, 13, 'The central concept is compelling and the execution is mostly satisfying.', '2026-06-21 15:04:46', '2026-06-21 15:04:46'),
(30, 18, 2, 'The atmosphere was excellent, though the final stretch felt a little rushed.', '2026-06-12 14:04:46', '2026-06-12 14:04:46'),
(31, 18, 3, 'I really enjoyed the world, soundtrack, and quieter character moments.', '2026-07-28 13:04:46', '2026-07-28 13:04:46'),
(32, 18, 4, 'A strong idea with a few uneven scenes, but it stayed with me afterward.', '2026-07-19 12:04:46', '2026-07-19 12:04:46'),
(33, 19, 1, 'The atmosphere was excellent, though the final stretch felt a little rushed.', '2026-06-26 16:04:46', '2026-06-26 16:04:46'),
(34, 20, 5, 'A strong idea with a few uneven scenes, but it stayed with me afterward.', '2026-06-22 16:04:46', '2026-06-22 16:04:46'),
(35, 20, 1, 'One of my favorite fictional releases this year; confident and memorable.', '2026-06-13 15:04:46', '2026-06-13 15:04:46'),
(36, 21, 5, 'The pacing took time to settle, then the story became genuinely rewarding.', '2026-06-18 16:04:46', '2026-06-18 16:04:46'),
(37, 21, 6, 'Fun and polished overall, although a few sections became repetitive.', '2026-08-03 15:04:46', '2026-08-03 15:04:46'),
(38, 21, 1, 'Beautiful direction and an interesting premise, even when it plays things safe.', '2026-07-25 14:04:46', '2026-07-25 14:04:46'),
(39, 22, 5, 'Beautiful direction and an interesting premise, even when it plays things safe.', '2026-06-14 16:04:46', '2026-06-14 16:04:46'),
(40, 22, 6, 'Not every choice worked for me, but the strongest moments were excellent.', '2026-07-30 15:04:46', '2026-07-30 15:04:46'),
(41, 22, 7, 'A thoughtful experience with enough surprises to justify a second visit.', '2026-07-21 14:04:46', '2026-07-21 14:04:46'),
(42, 22, 1, 'The central concept is compelling and the execution is mostly satisfying.', '2026-07-12 13:04:46', '2026-07-12 13:04:46'),
(43, 23, 5, 'A thoughtful experience with enough surprises to justify a second visit.', '2026-08-04 16:04:46', '2026-08-04 16:04:46'),
(44, 23, 6, 'The central concept is compelling and the execution is mostly satisfying.', '2026-07-26 15:04:46', '2026-07-26 15:04:46'),
(45, 23, 7, 'The atmosphere was excellent, though the final stretch felt a little rushed.', '2026-07-17 14:04:46', '2026-07-17 14:04:46'),
(46, 23, 8, 'I really enjoyed the world, soundtrack, and quieter character moments.', '2026-07-08 13:04:46', '2026-07-08 13:04:46'),
(47, 23, 1, 'A strong idea with a few uneven scenes, but it stayed with me afterward.', '2026-06-29 12:04:46', '2026-06-29 12:04:46');

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` int(11) NOT NULL,
  `full_name` varchar(100) NOT NULL,
  `username` varchar(50) NOT NULL,
  `email` varchar(150) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `bio` text DEFAULT NULL,
  `avatar` varchar(255) DEFAULT NULL,
  `profile_visibility` enum('public','friends','private') NOT NULL DEFAULT 'public',
  `list_visibility` enum('public','friends','private') NOT NULL DEFAULT 'public',
  `friend_request_permission` enum('everyone','friends_of_friends','none') NOT NULL DEFAULT 'everyone',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `full_name`, `username`, `email`, `password_hash`, `bio`, `avatar`, `profile_visibility`, `list_visibility`, `friend_request_permission`, `created_at`, `updated_at`) VALUES
(4, 'testA', 'testa', 'testa@gmail.com', '$2y$10$yRB2UqvS/jmbOwLRaob.MuIqajHD5lOM9GeuyjGogVIgrYtofiDz6', 'i m just a normal guy', 'uploads/avatars/avatar_4_88c5c536fb443a7a.jpg', 'public', 'public', 'everyone', '2026-08-08 14:28:52', '2026-08-08 16:06:30'),
(5, 'testB', 'testB', 'testb@gmail.com', '$2y$10$wh/dlD3vsZBTV3gD5fVXde9h/EPAVxB74jM2sCbCXgn.6enBikGYi', NULL, NULL, 'public', 'public', 'friends_of_friends', '2026-08-08 14:30:09', '2026-08-08 14:31:21'),
(6, 'testC', 'testC', 'testc@gmail.com', '$2y$10$3WRQzPtZ2hZNYIffNzGlK.fwrlOQ2/4DIFdph7/bkKzwVQ86ElR7a', NULL, NULL, 'public', 'public', 'everyone', '2026-08-08 14:30:43', '2026-08-08 14:30:43'),
(8, 'Hamza Hantash', 'hamza05y', 'hamgjdq@gmail.com', '$2y$10$Ge9LKg50NVtCUDXFdcD75u2KGH7YZKMZv59bgtmvPNmpZ6LscRFGC', 'i like movies', 'uploads/avatars/avatar_8_3f352f4b2df265f2.jpg', 'public', 'public', 'everyone', '2026-08-08 15:32:52', '2026-08-08 19:29:40'),
(9, 'Lina Haddad', 'lina_demo', 'lina.demo@framegame.local', '$2y$10$qBVNJq4lVl1rons/F/lWted7u3x35.ZL4RgqWnZ0rx3WXqPBzJ12e', 'Sci-fi mysteries and quiet character-driven films.', NULL, 'public', 'public', 'everyone', '2026-06-09 18:04:45', '2026-08-08 19:04:45'),
(10, 'Omar Nasser', 'omar_demo', 'omar.demo@framegame.local', '$2y$10$pCGbm5nKkzFhYPHQmQH5E.h3dTBqHOo1fvU9n5wd/TFG5foSKJbSm', 'Strategy player, movie-night organizer, and soundtrack collector.', NULL, 'public', 'friends', 'everyone', '2026-06-12 17:04:45', '2026-08-08 19:04:45'),
(11, 'Sara Khalil', 'sara_demo', 'sara.demo@framegame.local', '$2y$10$FZzWtsp07quciiaZlx2GPufVemiLOqfpdFJKTGbTUNk4gc6xOSVSO', 'Always looking for memorable stories and unusual worlds.', NULL, 'friends', 'friends', 'friends_of_friends', '2026-06-15 16:04:45', '2026-08-08 19:04:45'),
(12, 'Yazan Ali', 'yazan_demo', 'yazan.demo@framegame.local', '$2y$10$FogUqSnH4C3b8VNwX.r3.uMH/N9F4uTW3z6C.Fr0ts72aPf4rz1nG', 'Action games, clever thrillers, and weekend marathons.', NULL, 'public', 'public', 'everyone', '2026-06-18 15:04:45', '2026-08-08 19:04:45'),
(13, 'Maya Reed', 'maya_demo', 'maya.demo@framegame.local', '$2y$10$jRzRWcUXKlXXZ3NabMw55OUM5gDluytTg1.a9S0myNDrEjeJS7PBq', 'Fantasy fan with a soft spot for atmospheric adventures.', NULL, 'public', 'friends', 'everyone', '2026-06-21 14:04:45', '2026-08-08 19:04:45'),
(14, 'Adam Carter', 'adam_demo', 'adam.demo@framegame.local', '$2y$10$OIIntG5ztBXszRNIb9HH.uF2eE12dql8KGtlLM30nC.DOXUxiOuJW', 'Exploration games and thoughtful science fiction.', NULL, 'friends', 'friends', 'friends_of_friends', '2026-06-24 13:04:45', '2026-08-08 19:04:45'),
(15, 'Noor Saleh', 'noor_demo', 'noor.demo@framegame.local', '$2y$10$nn2eybUSbGk89vddPMfUHeVpPCaqKn.5TpaIl0h391uATurAhEsb.', 'Drama, mystery, and games with strong art direction.', NULL, 'public', 'public', 'everyone', '2026-06-27 12:04:45', '2026-08-08 19:04:45'),
(16, 'Elias Morgan', 'elias_demo', 'elias.demo@framegame.local', '$2y$10$Pu8IMZrwnncE3n4IBqTjY.q6b2IGwag0VcaqMQPonXz/FZlvYP5pG', 'Co-op regular who also enjoys slow-burn cinema.', NULL, 'public', 'friends', 'everyone', '2026-06-30 11:04:45', '2026-08-08 19:04:45'),
(17, 'Rana Darwish', 'rana_demo', 'rana.demo@framegame.local', '$2y$10$WMjynlFIbp16lNKX8RWoX.uZUvykTA7n3qRiQ/b55AiMZ07P086lS', 'Collecting hidden gems across movies and games.', NULL, 'friends', 'private', 'friends_of_friends', '2026-07-03 10:04:45', '2026-08-08 19:04:45'),
(18, 'Samir Cole', 'samir_demo', 'samir.demo@framegame.local', '$2y$10$v79Ug1FrzIuHMCbCnhfJauT8.ydtLUZZ3Gu.YR7XN0eM0Ozjgjsfe', 'Racing, tactical games, and sharp crime stories.', NULL, 'public', 'public', 'everyone', '2026-07-06 09:04:45', '2026-08-08 19:04:45'),
(19, 'Tala Bennett', 'tala_demo', 'tala.demo@framegame.local', '$2y$10$Kme0TKm8a9.x5PKx76EmQuLs.7AW.r1nzEQ6LQljJHvcFd5qwLrny', 'Adventure stories, fantasy worlds, and cozy weekends.', NULL, 'public', 'friends', 'everyone', '2026-07-09 08:04:45', '2026-08-08 19:04:45'),
(20, 'Karim Foster', 'karim_demo', 'karim.demo@framegame.local', '$2y$10$y8Fyi2cawsuT5syTBWEGNuwFrwdb6DCVPeqN.XxQaaeKUzycc9lsi', 'A patient reviewer who likes ambitious ideas.', NULL, 'friends', 'friends', 'friends_of_friends', '2026-07-12 07:04:45', '2026-08-08 19:04:45'),
(21, 'Dina Mercer', 'dina_demo', 'dina.demo@framegame.local', '$2y$10$59UHwvEs7eObASezWW6xye4q3GnGRExSUFCFzs67yMo5sJwvmBUxq', 'Neon worlds, indie discoveries, and strong soundtracks.', NULL, 'public', 'public', 'everyone', '2026-07-15 06:04:45', '2026-08-08 19:04:45'),
(22, 'Zaid Harper', 'zaid_demo', 'zaid.demo@framegame.local', '$2y$10$4mVmzfvh0UFOrDK974LiIOIV5pO443TlR4e9Yw2OdjGUvXWf2huc.', 'Competitive games balanced with quiet dramas.', NULL, 'private', 'private', 'none', '2026-07-18 05:04:46', '2026-08-08 19:04:46'),
(23, 'Leila Rowan', 'leila_demo', 'leila.demo@framegame.local', '$2y$10$pMEDi0Npl6vUPDc8ktdc9efukpgII3/Qm23bV16jfSSnvBQiao852', 'Stories about exploration, friendship, and difficult choices.', NULL, 'public', 'friends', 'everyone', '2026-07-21 04:04:46', '2026-08-08 19:04:46');

-- --------------------------------------------------------

--
-- Table structure for table `user_favorite_genres`
--

CREATE TABLE `user_favorite_genres` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `genre` varchar(50) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `user_favorite_genres`
--

INSERT INTO `user_favorite_genres` (`id`, `user_id`, `genre`) VALUES
(1, 4, 'Action'),
(2, 4, 'Horror'),
(4, 9, 'Drama'),
(3, 9, 'Sci-Fi'),
(7, 10, 'Action'),
(6, 10, 'Adventure'),
(5, 10, 'Mystery'),
(8, 11, 'Drama'),
(9, 11, 'Fantasy'),
(11, 11, 'Sci-Fi'),
(10, 11, 'Strategy'),
(13, 12, 'Action'),
(12, 12, 'Adventure'),
(14, 13, 'Fantasy'),
(16, 13, 'Sci-Fi'),
(15, 13, 'Strategy'),
(17, 14, 'Action'),
(20, 14, 'Adventure'),
(19, 14, 'Mystery'),
(18, 14, 'Racing'),
(22, 15, 'Sci-Fi'),
(21, 15, 'Strategy'),
(25, 16, 'Adventure'),
(24, 16, 'Mystery'),
(23, 16, 'Racing'),
(27, 17, 'Drama'),
(28, 17, 'Fantasy'),
(26, 17, 'Sci-Fi'),
(29, 17, 'Strategy'),
(31, 18, 'Adventure'),
(30, 18, 'Mystery'),
(32, 19, 'Drama'),
(33, 19, 'Fantasy'),
(34, 19, 'Strategy'),
(36, 20, 'Action'),
(35, 20, 'Adventure'),
(38, 20, 'Mystery'),
(37, 20, 'Racing'),
(39, 21, 'Fantasy'),
(40, 21, 'Strategy'),
(41, 22, 'Action'),
(43, 22, 'Mystery'),
(42, 22, 'Racing'),
(46, 23, 'Drama'),
(47, 23, 'Fantasy'),
(45, 23, 'Sci-Fi'),
(44, 23, 'Strategy');

-- --------------------------------------------------------

--
-- Table structure for table `wishlist`
--

CREATE TABLE `wishlist` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `media_id` int(11) NOT NULL,
  `added_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `wishlist`
--

INSERT INTO `wishlist` (`id`, `user_id`, `media_id`, `added_at`) VALUES
(2, 4, 2, '2026-08-08 16:05:50'),
(3, 4, 14, '2026-08-08 16:05:58'),
(4, 9, 9, '2026-07-30 18:04:46'),
(5, 10, 16, '2026-07-24 18:04:46'),
(6, 10, 21, '2026-07-20 17:04:46'),
(7, 11, 23, '2026-07-18 18:04:46'),
(8, 11, 4, '2026-07-14 17:04:46'),
(9, 11, 9, '2026-07-10 16:04:46'),
(10, 12, 6, '2026-07-12 18:04:46'),
(11, 12, 11, '2026-07-08 17:04:46'),
(12, 12, 16, '2026-07-04 16:04:46'),
(13, 12, 21, '2026-06-30 15:04:46'),
(14, 13, 13, '2026-07-06 18:04:46'),
(15, 13, 18, '2026-07-02 17:04:46'),
(16, 13, 23, '2026-06-28 16:04:46'),
(17, 13, 4, '2026-06-24 15:04:46'),
(18, 13, 9, '2026-06-20 14:04:46'),
(19, 14, 20, '2026-06-30 18:04:46'),
(20, 14, 1, '2026-06-26 17:04:46'),
(21, 14, 6, '2026-06-22 16:04:46'),
(22, 14, 11, '2026-06-18 15:04:46'),
(23, 14, 16, '2026-06-14 14:04:46'),
(24, 14, 21, '2026-06-10 13:04:46'),
(25, 15, 3, '2026-06-24 18:04:46'),
(26, 16, 10, '2026-06-18 18:04:46'),
(27, 16, 15, '2026-06-14 17:04:46'),
(28, 17, 17, '2026-06-12 18:04:46'),
(29, 17, 22, '2026-08-06 17:04:46'),
(30, 17, 3, '2026-08-02 16:04:46'),
(31, 18, 24, '2026-08-04 18:04:46'),
(32, 18, 5, '2026-07-31 17:04:46'),
(33, 18, 10, '2026-07-27 16:04:46'),
(34, 18, 15, '2026-07-23 15:04:46'),
(35, 19, 7, '2026-07-29 18:04:46'),
(36, 19, 12, '2026-07-25 17:04:46'),
(37, 19, 17, '2026-07-21 16:04:46'),
(38, 19, 22, '2026-07-17 15:04:46'),
(39, 19, 3, '2026-07-13 14:04:46'),
(40, 20, 14, '2026-07-23 18:04:46'),
(41, 20, 19, '2026-07-19 17:04:46'),
(42, 20, 24, '2026-07-15 16:04:46'),
(43, 20, 5, '2026-07-11 15:04:46'),
(44, 20, 10, '2026-07-07 14:04:46'),
(45, 20, 15, '2026-07-03 13:04:46'),
(46, 21, 21, '2026-07-17 18:04:46'),
(47, 22, 4, '2026-07-11 18:04:46'),
(48, 22, 9, '2026-07-07 17:04:46'),
(49, 23, 11, '2026-07-05 18:04:46'),
(50, 23, 16, '2026-07-01 17:04:46'),
(51, 23, 21, '2026-06-27 16:04:46');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `friends`
--
ALTER TABLE `friends`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `sender_id` (`sender_id`,`receiver_id`),
  ADD KEY `receiver_id` (`receiver_id`);

--
-- Indexes for table `history`
--
ALTER TABLE `history`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `user_id` (`user_id`,`media_id`),
  ADD KEY `media_id` (`media_id`);

--
-- Indexes for table `library`
--
ALTER TABLE `library`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `user_id` (`user_id`,`media_id`),
  ADD KEY `media_id` (`media_id`);

--
-- Indexes for table `likes`
--
ALTER TABLE `likes`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `user_id` (`user_id`,`media_id`),
  ADD KEY `media_id` (`media_id`);

--
-- Indexes for table `lists`
--
ALTER TABLE `lists`
  ADD PRIMARY KEY (`id`),
  ADD KEY `user_id` (`user_id`);

--
-- Indexes for table `list_items`
--
ALTER TABLE `list_items`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `list_id` (`list_id`,`media_id`),
  ADD KEY `media_id` (`media_id`);

--
-- Indexes for table `media_items`
--
ALTER TABLE `media_items`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `frontend_id` (`frontend_id`);

--
-- Indexes for table `ratings`
--
ALTER TABLE `ratings`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `user_id` (`user_id`,`media_id`),
  ADD KEY `media_id` (`media_id`);

--
-- Indexes for table `reviews`
--
ALTER TABLE `reviews`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `user_id` (`user_id`,`media_id`),
  ADD KEY `media_id` (`media_id`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `username` (`username`),
  ADD UNIQUE KEY `email` (`email`);

--
-- Indexes for table `user_favorite_genres`
--
ALTER TABLE `user_favorite_genres`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `user_id` (`user_id`,`genre`);

--
-- Indexes for table `wishlist`
--
ALTER TABLE `wishlist`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `user_id` (`user_id`,`media_id`),
  ADD KEY `media_id` (`media_id`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `friends`
--
ALTER TABLE `friends`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=40;

--
-- AUTO_INCREMENT for table `history`
--
ALTER TABLE `history`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=165;

--
-- AUTO_INCREMENT for table `library`
--
ALTER TABLE `library`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=193;

--
-- AUTO_INCREMENT for table `likes`
--
ALTER TABLE `likes`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=148;

--
-- AUTO_INCREMENT for table `lists`
--
ALTER TABLE `lists`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=23;

--
-- AUTO_INCREMENT for table `list_items`
--
ALTER TABLE `list_items`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=155;

--
-- AUTO_INCREMENT for table `media_items`
--
ALTER TABLE `media_items`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=45;

--
-- AUTO_INCREMENT for table `ratings`
--
ALTER TABLE `ratings`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `reviews`
--
ALTER TABLE `reviews`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=93;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=24;

--
-- AUTO_INCREMENT for table `user_favorite_genres`
--
ALTER TABLE `user_favorite_genres`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=93;

--
-- AUTO_INCREMENT for table `wishlist`
--
ALTER TABLE `wishlist`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=100;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `friends`
--
ALTER TABLE `friends`
  ADD CONSTRAINT `friends_ibfk_1` FOREIGN KEY (`sender_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `friends_ibfk_2` FOREIGN KEY (`receiver_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `history`
--
ALTER TABLE `history`
  ADD CONSTRAINT `history_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `history_ibfk_2` FOREIGN KEY (`media_id`) REFERENCES `media_items` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `library`
--
ALTER TABLE `library`
  ADD CONSTRAINT `library_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `library_ibfk_2` FOREIGN KEY (`media_id`) REFERENCES `media_items` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `likes`
--
ALTER TABLE `likes`
  ADD CONSTRAINT `likes_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `likes_ibfk_2` FOREIGN KEY (`media_id`) REFERENCES `media_items` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `lists`
--
ALTER TABLE `lists`
  ADD CONSTRAINT `lists_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `list_items`
--
ALTER TABLE `list_items`
  ADD CONSTRAINT `list_items_ibfk_1` FOREIGN KEY (`list_id`) REFERENCES `lists` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `list_items_ibfk_2` FOREIGN KEY (`media_id`) REFERENCES `media_items` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `ratings`
--
ALTER TABLE `ratings`
  ADD CONSTRAINT `ratings_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `ratings_ibfk_2` FOREIGN KEY (`media_id`) REFERENCES `media_items` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `reviews`
--
ALTER TABLE `reviews`
  ADD CONSTRAINT `reviews_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `reviews_ibfk_2` FOREIGN KEY (`media_id`) REFERENCES `media_items` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `user_favorite_genres`
--
ALTER TABLE `user_favorite_genres`
  ADD CONSTRAINT `user_favorite_genres_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `wishlist`
--
ALTER TABLE `wishlist`
  ADD CONSTRAINT `wishlist_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `wishlist_ibfk_2` FOREIGN KEY (`media_id`) REFERENCES `media_items` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
