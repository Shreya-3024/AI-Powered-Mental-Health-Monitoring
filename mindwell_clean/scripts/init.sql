CREATE DATABASE IF NOT EXISTS mindwell_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE mindwell_db;

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role ENUM('user','admin') DEFAULT 'user',
  avatar VARCHAR(255) DEFAULT NULL,
  phone VARCHAR(20) DEFAULT NULL,
  date_of_birth DATE DEFAULT NULL,
  gender ENUM('male','female','non-binary','prefer_not_to_say') DEFAULT NULL,
  bio TEXT DEFAULT NULL,
  is_active BOOLEAN DEFAULT TRUE,
  email_verified BOOLEAN DEFAULT FALSE,
  reset_token VARCHAR(255) DEFAULT NULL,
  reset_token_expiry DATETIME DEFAULT NULL,
  refresh_token TEXT DEFAULT NULL,
  notification_preferences JSON DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS mood_logs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  mood_score INT NOT NULL,
  mood_label ENUM('terrible','bad','poor','okay','neutral','good','great','excellent','amazing','blissful') NOT NULL,
  primary_emotion ENUM('happy','sad','angry','stressed','anxious','motivated','fearful','disgusted','surprised','neutral') NOT NULL,
  secondary_emotions JSON DEFAULT NULL,
  stress_level INT NOT NULL,
  sleep_hours DECIMAL(4,1) DEFAULT NULL,
  sleep_quality ENUM('very_poor','poor','fair','good','excellent') DEFAULT NULL,
  energy_level INT DEFAULT NULL,
  activities JSON DEFAULT NULL,
  notes TEXT DEFAULT NULL,
  logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_user_date (user_id, logged_at)
);

CREATE TABLE IF NOT EXISTS journal_entries (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  title VARCHAR(255) NOT NULL,
  content LONGTEXT NOT NULL,
  mood_id INT DEFAULT NULL,
  tags JSON DEFAULT NULL,
  is_private BOOLEAN DEFAULT TRUE,
  word_count INT DEFAULT 0,
  sentiment_score DECIMAL(5,4) DEFAULT NULL,
  ai_analyzed BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS emotion_analysis (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  source_type ENUM('journal','mood_log','chat','manual') NOT NULL,
  source_id INT DEFAULT NULL,
  input_text LONGTEXT NOT NULL,
  detected_emotions JSON NOT NULL,
  dominant_emotion VARCHAR(50) NOT NULL,
  sentiment_score DECIMAL(5,4) NOT NULL,
  sentiment_label ENUM('very_negative','negative','neutral','positive','very_positive') NOT NULL,
  confidence_score DECIMAL(5,4) DEFAULT NULL,
  mental_wellness_score INT DEFAULT NULL,
  ai_insights TEXT DEFAULT NULL,
  analyzed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS wellness_recommendations (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT DEFAULT NULL,
  category ENUM('meditation','exercise','breathing','sleep','nutrition','social','therapy','mindfulness','journaling','general') NOT NULL,
  title VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  content LONGTEXT DEFAULT NULL,
  duration_minutes INT DEFAULT NULL,
  difficulty ENUM('beginner','intermediate','advanced') DEFAULT 'beginner',
  target_emotions JSON DEFAULT NULL,
  tags JSON DEFAULT NULL,
  is_ai_generated BOOLEAN DEFAULT FALSE,
  is_active BOOLEAN DEFAULT TRUE,
  priority INT DEFAULT 5,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS chat_history (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  session_id VARCHAR(100) NOT NULL,
  role ENUM('user','assistant') NOT NULL,
  message LONGTEXT NOT NULL,
  emotion_context VARCHAR(50) DEFAULT NULL,
  sentiment_score DECIMAL(5,4) DEFAULT NULL,
  message_type ENUM('text','suggestion','resource','crisis') DEFAULT 'text',
  is_flagged BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_user_session (user_id, session_id)
);

CREATE TABLE IF NOT EXISTS emergency_contacts (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  organization VARCHAR(200) DEFAULT NULL,
  phone VARCHAR(50) NOT NULL,
  email VARCHAR(150) DEFAULT NULL,
  website VARCHAR(500) DEFAULT NULL,
  description TEXT DEFAULT NULL,
  category ENUM('crisis','suicide','anxiety','depression','general','domestic','substance','youth') NOT NULL,
  country VARCHAR(100) DEFAULT 'Global',
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS notifications (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  title VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  type ENUM('info','success','warning','alert','reminder','achievement') DEFAULT 'info',
  is_read BOOLEAN DEFAULT FALSE,
  action_url VARCHAR(500) DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS admin_logs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  admin_id INT NOT NULL,
  action VARCHAR(100) NOT NULL,
  target_type VARCHAR(50) DEFAULT NULL,
  target_id INT DEFAULT NULL,
  details JSON DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (admin_id) REFERENCES users(id) ON DELETE CASCADE
);

INSERT IGNORE INTO users (name, email, password, role, email_verified, is_active) VALUES
('Admin User', 'admin@mindwell.com', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewFiC9l3TbEh3mOe', 'admin', TRUE, TRUE);

INSERT IGNORE INTO emergency_contacts (name, organization, phone, website, description, category, country) VALUES
('National Suicide Prevention Lifeline', 'SAMHSA', '988', 'https://988lifeline.org', '24/7 crisis support', 'suicide', 'USA'),
('Crisis Text Line', 'Crisis Text Line', 'Text HOME to 741741', 'https://crisistextline.org', 'Text-based crisis support', 'crisis', 'USA'),
('iCall', 'TISS', '9152987821', 'https://icallhelpline.org', 'Psychological support helpline', 'general', 'India'),
('Vandrevala Foundation', 'Vandrevala Foundation', '1860-2662-345', 'https://vandrevalafoundation.com', '24/7 mental health support', 'general', 'India'),
('AASRA', 'AASRA', '9820466627', 'http://www.aasra.info', 'Suicide prevention', 'suicide', 'India');

INSERT IGNORE INTO wellness_recommendations (category, title, description, duration_minutes, difficulty, target_emotions, is_active) VALUES
('breathing', '4-7-8 Breathing Technique', 'Inhale 4 counts, hold 7, exhale 8. Perfect for anxiety relief.', 5, 'beginner', '["anxious","stressed"]', TRUE),
('meditation', 'Body Scan Meditation', 'Release tension from each part of your body for deep relaxation.', 15, 'beginner', '["stressed","angry"]', TRUE),
('mindfulness', '5-4-3-2-1 Grounding Exercise', 'Use your senses: 5 see, 4 touch, 3 hear, 2 smell, 1 taste.', 5, 'beginner', '["anxious","fearful"]', TRUE),
('exercise', 'Morning Yoga Flow', 'Gentle yoga to energize and set positive intentions.', 20, 'beginner', '["sad","neutral"]', TRUE),
('journaling', 'Gratitude Journaling', 'Write 3 things you are grateful for today.', 10, 'beginner', '["sad","stressed"]', TRUE),
('sleep', 'Progressive Muscle Relaxation', 'Systematically tense and relax muscle groups for restful sleep.', 15, 'beginner', '["stressed","anxious"]', TRUE),
('social', 'Reach Out to a Friend', 'Connect with someone you trust today.', 30, 'beginner', '["sad"]', TRUE),
('mindfulness', 'Mindful Walking', '10-minute walk focusing entirely on surroundings and sensations.', 10, 'beginner', '["stressed","angry"]', TRUE);
