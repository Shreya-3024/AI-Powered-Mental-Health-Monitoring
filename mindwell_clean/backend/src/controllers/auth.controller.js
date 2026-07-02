const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const { pool } = require('../config/database');
const { validationResult } = require('express-validator');

const generateTokens = (user) => {
  const accessToken = jwt.sign({ id: user.id, email: user.email, role: user.role }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE || '24h' });
  const refreshToken = jwt.sign({ id: user.id }, process.env.JWT_REFRESH_SECRET, { expiresIn: '7d' });
  return { accessToken, refreshToken };
};

exports.register = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() });
    
    const { name, email, password, gender, date_of_birth } = req.body;
    const [existing] = await pool.execute('SELECT id FROM users WHERE email = ?', [email]);
    if (existing.length) return res.status(409).json({ success: false, message: 'Email already registered' });
    
    const hashedPassword = await bcrypt.hash(password, 12);
    const [result] = await pool.execute(
      'INSERT INTO users (name, email, password, gender, date_of_birth, email_verified) VALUES (?, ?, ?, ?, ?, TRUE)',
      [name, email, hashedPassword, gender || null, date_of_birth || null]
    );
    
    const userId = result.insertId;
    const { accessToken, refreshToken } = generateTokens({ id: userId, email, role: 'user' });
    await pool.execute('UPDATE users SET refresh_token = ? WHERE id = ?', [refreshToken, userId]);
    
    // Create welcome notification
    await pool.execute('INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)',
      [userId, 'Welcome to MindWell! 🌟', 'Start your wellness journey by logging your first mood today.', 'success']);
    
    res.status(201).json({ success: true, message: 'Account created successfully', data: { accessToken, refreshToken, user: { id: userId, name, email, role: 'user' } } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Registration failed', error: error.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const [rows] = await pool.execute('SELECT * FROM users WHERE email = ? AND is_active = TRUE', [email]);
    if (!rows.length) return res.status(401).json({ success: false, message: 'Invalid credentials' });
    
    const user = rows[0];
    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) return res.status(401).json({ success: false, message: 'Invalid credentials' });
    
    const { accessToken, refreshToken } = generateTokens(user);
    await pool.execute('UPDATE users SET refresh_token = ? WHERE id = ?', [refreshToken, user.id]);
    
    res.json({ success: true, message: 'Login successful', data: { accessToken, refreshToken, user: { id: user.id, name: user.name, email: user.email, role: user.role, avatar: user.avatar } } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Login failed', error: error.message });
  }
};

exports.refreshToken = async (req, res) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) return res.status(401).json({ success: false, message: 'Refresh token required' });
    
    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
    const [rows] = await pool.execute('SELECT * FROM users WHERE id = ? AND refresh_token = ?', [decoded.id, refreshToken]);
    if (!rows.length) return res.status(401).json({ success: false, message: 'Invalid refresh token' });
    
    const { accessToken, refreshToken: newRefreshToken } = generateTokens(rows[0]);
    await pool.execute('UPDATE users SET refresh_token = ? WHERE id = ?', [newRefreshToken, rows[0].id]);
    
    res.json({ success: true, data: { accessToken, refreshToken: newRefreshToken } });
  } catch (error) {
    res.status(401).json({ success: false, message: 'Invalid refresh token' });
  }
};

exports.logout = async (req, res) => {
  try {
    await pool.execute('UPDATE users SET refresh_token = NULL WHERE id = ?', [req.user.id]);
    res.json({ success: true, message: 'Logged out successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Logout failed' });
  }
};

exports.getProfile = async (req, res) => {
  try {
    const [rows] = await pool.execute(
      'SELECT id, name, email, role, avatar, phone, date_of_birth, gender, bio, is_active, email_verified, created_at FROM users WHERE id = ?',
      [req.user.id]
    );
    res.json({ success: true, data: rows[0] });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch profile' });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const { name, phone, gender, date_of_birth, bio } = req.body;
    await pool.execute(
      'UPDATE users SET name=?, phone=?, gender=?, date_of_birth=?, bio=? WHERE id=?',
      [name, phone || null, gender || null, date_of_birth || null, bio || null, req.user.id]
    );
    res.json({ success: true, message: 'Profile updated successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Profile update failed' });
  }
};

exports.changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const [rows] = await pool.execute('SELECT password FROM users WHERE id = ?', [req.user.id]);
    const isValid = await bcrypt.compare(currentPassword, rows[0].password);
    if (!isValid) return res.status(400).json({ success: false, message: 'Current password is incorrect' });
    
    const hashedPassword = await bcrypt.hash(newPassword, 12);
    await pool.execute('UPDATE users SET password = ? WHERE id = ?', [hashedPassword, req.user.id]);
    res.json({ success: true, message: 'Password changed successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Password change failed' });
  }
};
