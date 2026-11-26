-- MediCaps HireReady Database Schema & Seed Data
-- Centralized Placement Preparation Platform for College Students

CREATE DATABASE IF NOT EXISTS `medicaps_hireready` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `medicaps_hireready`;

-- Table: roles
CREATE TABLE IF NOT EXISTS `roles` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(50) UNIQUE NOT NULL,
  `description` VARCHAR(255)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT IGNORE INTO `roles` (`id`, `name`, `description`) VALUES
(1, 'student', 'College Student preparing for campus placements'),
(2, 'admin', 'Platform administrator managing content, users, and drives');

-- Table: users
CREATE TABLE IF NOT EXISTS `users` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(100) NOT NULL,
  `email` VARCHAR(150) NOT NULL UNIQUE,
  `mobile` VARCHAR(20) NOT NULL,
  `enrollment_no` VARCHAR(50) NOT NULL UNIQUE,
  `branch` VARCHAR(50) NOT NULL,
  `year` INT NOT NULL,
  `semester` INT NOT NULL,
  `section` VARCHAR(10) NOT NULL,
  `password` VARCHAR(255) NOT NULL,
  `role` ENUM('student', 'admin') DEFAULT 'student',
  `avatar` VARCHAR(255) DEFAULT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_email` (`email`),
  INDEX `idx_enrollment` (`enrollment_no`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Table: user_profiles
CREATE TABLE IF NOT EXISTS `user_profiles` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NOT NULL UNIQUE,
  `bio` TEXT DEFAULT NULL,
  `cgpa` DECIMAL(3,2) DEFAULT NULL,
  `tenth_percent` DECIMAL(5,2) DEFAULT NULL,
  `twelfth_percent` DECIMAL(5,2) DEFAULT NULL,
  `github_url` VARCHAR(255) DEFAULT NULL,
  `linkedin_url` VARCHAR(255) DEFAULT NULL,
  `portfolio_url` VARCHAR(255) DEFAULT NULL,
  `skills` TEXT DEFAULT NULL,
  `preferred_roles` VARCHAR(255) DEFAULT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Table: dsa_questions
CREATE TABLE IF NOT EXISTS `dsa_questions` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `title` VARCHAR(255) NOT NULL,
  `slug` VARCHAR(255) NOT NULL UNIQUE,
  `category` VARCHAR(50) NOT NULL,
  `difficulty` ENUM('Easy', 'Medium', 'Hard') NOT NULL,
  `company_tags` VARCHAR(255) DEFAULT '',
  `description` LONGTEXT NOT NULL,
  `examples` LONGTEXT NOT NULL,
  `constraints` TEXT NOT NULL,
  `hints` TEXT DEFAULT NULL,
  `solution_approach` LONGTEXT DEFAULT NULL,
  `code_templates` LONGTEXT DEFAULT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX `idx_category` (`category`),
  INDEX `idx_difficulty` (`difficulty`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Table: dsa_submissions
CREATE TABLE IF NOT EXISTS `dsa_submissions` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NOT NULL,
  `question_id` INT NOT NULL,
  `language` VARCHAR(50) DEFAULT 'cpp',
  `code` LONGTEXT,
  `status` ENUM('solved', 'attempted') DEFAULT 'solved',
  `notes` TEXT,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY `unique_user_question` (`user_id`, `question_id`),
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`question_id`) REFERENCES `dsa_questions`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Table: bookmarks
CREATE TABLE IF NOT EXISTS `bookmarks` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NOT NULL,
  `item_type` ENUM('dsa', 'aptitude', 'company') NOT NULL,
  `item_id` INT NOT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY `unique_bookmark` (`user_id`, `item_type`, `item_id`),
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Table: aptitude_questions
CREATE TABLE IF NOT EXISTS `aptitude_questions` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `category` ENUM('Quantitative Aptitude', 'Logical Reasoning', 'Verbal Ability') NOT NULL,
  `subtopic` VARCHAR(100) NOT NULL,
  `difficulty` ENUM('Easy', 'Medium', 'Hard') NOT NULL,
  `question_text` LONGTEXT NOT NULL,
  `option_a` TEXT NOT NULL,
  `option_b` TEXT NOT NULL,
  `option_c` TEXT NOT NULL,
  `option_d` TEXT NOT NULL,
  `correct_option` ENUM('A', 'B', 'C', 'D') NOT NULL,
  `explanation` LONGTEXT NOT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX `idx_apt_category` (`category`),
  INDEX `idx_apt_difficulty` (`difficulty`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Table: aptitude_attempts
CREATE TABLE IF NOT EXISTS `aptitude_attempts` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NOT NULL,
  `category` VARCHAR(100) NOT NULL,
  `difficulty` VARCHAR(50) DEFAULT 'Mixed',
  `total_questions` INT NOT NULL,
  `correct_answers` INT NOT NULL,
  `incorrect_answers` INT NOT NULL,
  `unanswered` INT NOT NULL,
  `score_percentage` DECIMAL(5,2) NOT NULL,
  `time_taken_seconds` INT NOT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Table: aptitude_answers
CREATE TABLE IF NOT EXISTS `aptitude_answers` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `attempt_id` INT NOT NULL,
  `question_id` INT NOT NULL,
  `selected_option` ENUM('A', 'B', 'C', 'D') DEFAULT NULL,
  `is_correct` BOOLEAN DEFAULT FALSE,
  FOREIGN KEY (`attempt_id`) REFERENCES `aptitude_attempts`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`question_id`) REFERENCES `aptitude_questions`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Table: interview_sessions
CREATE TABLE IF NOT EXISTS `interview_sessions` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NOT NULL,
  `topic` VARCHAR(100) NOT NULL,
  `difficulty` ENUM('Easy', 'Medium', 'Hard', 'Mixed') DEFAULT 'Medium',
  `total_questions` INT DEFAULT 5,
  `average_score` DECIMAL(4,2) DEFAULT 0,
  `status` ENUM('in_progress', 'completed') DEFAULT 'completed',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Table: interview_questions
CREATE TABLE IF NOT EXISTS `interview_questions` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `session_id` INT NOT NULL,
  `question_number` INT NOT NULL,
  `question_text` LONGTEXT NOT NULL,
  `difficulty` VARCHAR(20) DEFAULT 'Medium',
  `student_answer` LONGTEXT,
  `score` DECIMAL(4,2) DEFAULT NULL,
  `strengths` TEXT,
  `weaknesses` TEXT,
  `improvement_suggestions` TEXT,
  `sample_answer` LONGTEXT,
  `is_ai_generated` BOOLEAN DEFAULT TRUE,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`session_id`) REFERENCES `interview_sessions`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Table: companies
CREATE TABLE IF NOT EXISTS `companies` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(100) NOT NULL UNIQUE,
  `slug` VARCHAR(100) NOT NULL UNIQUE,
  `logo` VARCHAR(255),
  `tagline` VARCHAR(255),
  `overview` LONGTEXT NOT NULL,
  `tier` VARCHAR(50) DEFAULT 'Tier 1',
  `package_range` VARCHAR(100),
  `eligibility_criteria` LONGTEXT NOT NULL,
  `selection_process` LONGTEXT NOT NULL,
  `aptitude_syllabus` LONGTEXT,
  `technical_focus` LONGTEXT,
  `interview_tips` LONGTEXT,
  `verified_info` BOOLEAN DEFAULT TRUE,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Table: company_questions
CREATE TABLE IF NOT EXISTS `company_questions` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `company_id` INT NOT NULL,
  `type` ENUM('coding', 'technical', 'hr', 'aptitude') NOT NULL,
  `question_text` LONGTEXT NOT NULL,
  `difficulty` ENUM('Easy', 'Medium', 'Hard') DEFAULT 'Medium',
  `answer_or_approach` LONGTEXT,
  `frequency` VARCHAR(50) DEFAULT 'Frequently Asked',
  FOREIGN KEY (`company_id`) REFERENCES `companies`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Table: resumes
CREATE TABLE IF NOT EXISTS `resumes` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NOT NULL UNIQUE,
  `title` VARCHAR(255) DEFAULT 'My Placement Resume',
  `resume_data` LONGTEXT NOT NULL,
  `ats_score` INT DEFAULT 75,
  `feedback` LONGTEXT DEFAULT NULL,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Table: user_activities
CREATE TABLE IF NOT EXISTS `user_activities` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NOT NULL,
  `activity_type` VARCHAR(50) NOT NULL,
  `description` VARCHAR(255) NOT NULL,
  `metadata` TEXT DEFAULT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
  INDEX `idx_act_user` (`user_id`, `created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Table: daily_challenges
CREATE TABLE IF NOT EXISTS `daily_challenges` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `challenge_date` DATE NOT NULL UNIQUE,
  `dsa_question_id` INT,
  `aptitude_question_id` INT,
  `title` VARCHAR(255) NOT NULL,
  `description` TEXT,
  `points` INT DEFAULT 25,
  FOREIGN KEY (`dsa_question_id`) REFERENCES `dsa_questions`(`id`) ON DELETE SET NULL,
  FOREIGN KEY (`aptitude_question_id`) REFERENCES `aptitude_questions`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Table: user_streaks
CREATE TABLE IF NOT EXISTS `user_streaks` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NOT NULL UNIQUE,
  `current_streak` INT DEFAULT 0,
  `longest_streak` INT DEFAULT 0,
  `last_active_date` DATE DEFAULT NULL,
  `total_active_days` INT DEFAULT 0,
  `points` INT DEFAULT 0,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Table: achievements
CREATE TABLE IF NOT EXISTS `achievements` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `code` VARCHAR(50) NOT NULL UNIQUE,
  `title` VARCHAR(100) NOT NULL,
  `description` VARCHAR(255) NOT NULL,
  `badge_icon` VARCHAR(100) NOT NULL,
  `category` VARCHAR(50) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Table: user_achievements
CREATE TABLE IF NOT EXISTS `user_achievements` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NOT NULL,
  `achievement_id` INT NOT NULL,
  `unlocked_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY `unique_user_achieve` (`user_id`, `achievement_id`),
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`achievement_id`) REFERENCES `achievements`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Table: placement_drives
CREATE TABLE IF NOT EXISTS `placement_drives` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `company_name` VARCHAR(100) NOT NULL,
  `role_title` VARCHAR(150) NOT NULL,
  `package_ctc` VARCHAR(50) NOT NULL,
  `drive_date` DATE NOT NULL,
  `registration_deadline` DATE NOT NULL,
  `eligibility` VARCHAR(255) NOT NULL,
  `venue_or_link` VARCHAR(255) NOT NULL,
  `status` ENUM('upcoming', 'ongoing', 'closed') DEFAULT 'upcoming',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Seed Achievements
INSERT IGNORE INTO `achievements` (`id`, `code`, `title`, `description`, `badge_icon`, `category`) VALUES
(1, 'FIRST_CODE', 'First Code Crack', 'Solved your first DSA problem on MediCaps HireReady', 'fa-code', 'dsa'),
(2, 'DSA_MASTER_10', 'Problem Solver', 'Solved 10 DSA practice questions', 'fa-laptop-code', 'dsa'),
(3, 'APTITUDE_ACE', 'Aptitude Ace', 'Scored 80% or higher in any Aptitude mock test', 'fa-brain', 'aptitude'),
(4, 'INTERVIEW_READY', 'Mock Interview Pioneer', 'Completed your first AI technical mock interview', 'fa-microphone', 'interview'),
(5, 'RESUME_BUILDER', 'Resume Architect', 'Built and exported your placement resume', 'fa-file-lines', 'resume'),
(6, 'STREAK_7', 'Week Warrior', 'Maintained a 7-day preparation streak', 'fa-fire', 'streak'),
(7, 'READINESS_ELITE', 'Placement Ready', 'Achieved an overall Placement Readiness score of 80%+', 'fa-award', 'general');

