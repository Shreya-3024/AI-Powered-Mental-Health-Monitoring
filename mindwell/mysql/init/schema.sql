-- MindWell Database Schema
-- Mental Health Monitoring System

CREATE DATABASE IF NOT EXISTS mindwell_db;
USE mindwell_db;

-- ============================================================
-- USERS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  role ENUM('user', 'admin') DEFAULT 'user',
  avatar VARCHAR(255),
  date_of_birth DATE,
  gender ENUM('male', 'female', 'other', 'prefer_not_to_say'),
  bio TEXT,
  phone VARCHAR(20),
  emergency_contact VARCHAR(100),
  emergency_phone VARCHAR(20),
  is_active BOOLEAN DEFAULT TRUE,
  email_verified BOOLEAN DEFAULT FALSE,
  reset_token VARCHAR(255),
  reset_token_expires DATETIME,
  last_login DATETIME,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ============================================================
-- MOOD LOGS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS mood_logs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  mood_score INT NOT NULL COMMENT '1-10 scale',
  mood_label ENUM('terrible','bad','poor','fair','okay','good','great','excellent','amazing','perfect') NOT NULL,
  emotions JSON COMMENT 'Array of detected emotions',
  stress_level INT DEFAULT 0 COMMENT '0-10 scale',
  energy_level INT DEFAULT 5 COMMENT '1-10 scale',
  sleep_hours DECIMAL(4,1),
  sleep_quality ENUM('very_poor','poor','fair','good','excellent'),
  activities JSON COMMENT 'Array of activities done',
  notes TEXT,
  log_date DATE NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_user_date (user_id, log_date)
);

-- ============================================================
-- JOURNAL ENTRIES TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS journal_entries (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  title VARCHAR(255),
  content TEXT NOT NULL,
  mood_score INT,
  ai_analyzed BOOLEAN DEFAULT FALSE,
  word_count INT DEFAULT 0,
  is_private BOOLEAN DEFAULT TRUE,
  tags JSON,
  entry_date DATE NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_user_entry_date (user_id, entry_date)
);

-- ============================================================
-- EMOTION ANALYSIS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS emotion_analysis (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  journal_id INT,
  mood_log_id INT,
  source_text TEXT NOT NULL,
  primary_emotion ENUM('happy','sad','angry','stressed','anxious','motivated','neutral','fearful','surprised','disgusted') NOT NULL,
  emotion_scores JSON COMMENT 'All emotion confidence scores',
  sentiment VARCHAR(20) COMMENT 'positive/negative/neutral',
  sentiment_score DECIMAL(5,4),
  wellness_score INT COMMENT '0-100 overall wellness',
  ai_insights TEXT,
  themes JSON COMMENT 'Detected themes in text',
  risk_level ENUM('low','moderate','high','critical') DEFAULT 'low',
  analyzed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (journal_id) REFERENCES journal_entries(id) ON DELETE SET NULL,
  FOREIGN KEY (mood_log_id) REFERENCES mood_logs(id) ON DELETE SET NULL
);

-- ============================================================
-- WELLNESS RECOMMENDATIONS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS wellness_recommendations (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  category ENUM('meditation','exercise','sleep','nutrition','social','mindfulness','breathing','journaling','professional_help','emergency') NOT NULL,
  title VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  duration_minutes INT,
  difficulty ENUM('easy','moderate','challenging'),
  source ENUM('ai_generated','admin_curated','system') DEFAULT 'ai_generated',
  is_completed BOOLEAN DEFAULT FALSE,
  completed_at TIMESTAMP,
  is_saved BOOLEAN DEFAULT FALSE,
  emotion_context VARCHAR(50),
  mood_context INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ============================================================
-- CHAT HISTORY TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS chat_history (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  session_id VARCHAR(100) NOT NULL,
  role ENUM('user','assistant') NOT NULL,
  message TEXT NOT NULL,
  emotion_detected VARCHAR(50),
  ai_model VARCHAR(50) DEFAULT 'claude-sonnet-4-20250514',
  tokens_used INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_user_session (user_id, session_id),
  INDEX idx_created_at (created_at)
);

-- ============================================================
-- WELLNESS SCORE HISTORY (for analytics)
-- ============================================================
CREATE TABLE IF NOT EXISTS wellness_scores (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  score INT NOT NULL COMMENT '0-100',
  mood_avg DECIMAL(4,2),
  stress_avg DECIMAL(4,2),
  sleep_avg DECIMAL(4,2),
  journal_count INT DEFAULT 0,
  analysis_date DATE NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  UNIQUE KEY unique_user_date (user_id, analysis_date)
);

-- ============================================================
-- NOTIFICATIONS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS notifications (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  type ENUM('reminder','achievement','alert','system','wellness_tip') NOT NULL,
  title VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  is_read BOOLEAN DEFAULT FALSE,
  action_url VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_user_read (user_id, is_read)
);

-- ============================================================
-- EMERGENCY CONTACTS TABLE
-- ============================================================
CREATE TABLE IF NOT EXISTS emergency_resources (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  description VARCHAR(255),
  phone VARCHAR(50),
  website VARCHAR(255),
  email VARCHAR(150),
  available_hours VARCHAR(100) DEFAULT '24/7',
  category ENUM('crisis','suicide_prevention','anxiety','depression','general','youth','veteran','domestic_violence') NOT NULL,
  country VARCHAR(50) DEFAULT 'International',
  is_active BOOLEAN DEFAULT TRUE,
  sort_order INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
-- ADMIN CURATED CONTENT
-- ============================================================
CREATE TABLE IF NOT EXISTS curated_content (
  id INT AUTO_INCREMENT PRIMARY KEY,
  admin_id INT NOT NULL,
  type ENUM('tip','exercise','meditation','article','video','resource') NOT NULL,
  title VARCHAR(255) NOT NULL,
  content TEXT NOT NULL,
  category VARCHAR(50),
  tags JSON,
  media_url VARCHAR(255),
  is_published BOOLEAN DEFAULT TRUE,
  view_count INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (admin_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ============================================================
-- SEED DATA
-- ============================================================

-- Admin User (password: Admin@123)
INSERT INTO users (name, email, password, role, email_verified) VALUES
('MindWell Admin', 'admin@mindwell.com', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TiGSS7SBjfE/gZiP0CFlWuR6c0he', 'admin', TRUE),
('Demo User', 'user@mindwell.com', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TiGSS7SBjfE/gZiP0CFlWuR6c0he', 'user', TRUE);

-- Emergency Resources
INSERT INTO emergency_resources (name, description, phone, website, category, country) VALUES
('National Suicide Prevention Lifeline', 'Free and confidential support for people in distress', '988', 'https://suicidepreventionlifeline.org', 'suicide_prevention', 'USA'),
('Crisis Text Line', 'Text HOME to 741741 for free crisis counseling', '741741', 'https://www.crisistextline.org', 'crisis', 'USA'),
('SAMHSA National Helpline', 'Treatment referral and information service', '1-800-662-4357', 'https://www.samhsa.gov', 'general', 'USA'),
('iCall', 'Psychosocial helpline by TISS', '9152987821', 'https://icallhelpline.org', 'general', 'India'),
('Vandrevala Foundation', '24/7 mental health support', '1860-2662-345', 'https://www.vandrevalafoundation.com', 'crisis', 'India'),
('International Association for Suicide Prevention', 'Global crisis center directory', NULL, 'https://www.iasp.info/resources/Crisis_Centres/', 'suicide_prevention', 'International');

-- Sample Curated Content
INSERT INTO curated_content (admin_id, type, title, content, category) VALUES
(1, 'tip', '4-7-8 Breathing Technique', 'Inhale for 4 counts, hold for 7 counts, exhale for 8 counts. Repeat 4 times to reduce anxiety instantly.', 'breathing'),
(1, 'meditation', 'Body Scan Meditation', 'Lie down comfortably. Close your eyes. Slowly move your attention from toes to head, releasing tension at each point.', 'mindfulness'),
(1, 'tip', 'Gratitude Journaling', 'Write 3 things you are grateful for every morning. This simple practice rewires your brain for positivity over time.', 'journaling');
