const { pool } = require('../config/database');

exports.getDashboardStats = async (req, res) => {
  try {
    const [[users]] = await pool.execute('SELECT COUNT(*) as total, SUM(is_active) as active FROM users WHERE role = "user"');
    const [[moodLogs]] = await pool.execute('SELECT COUNT(*) as total FROM mood_logs WHERE logged_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)');
    const [[journals]] = await pool.execute('SELECT COUNT(*) as total FROM journal_entries WHERE created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)');
    const [[chats]] = await pool.execute('SELECT COUNT(*) as total FROM chat_history WHERE created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)');
    const [recentUsers] = await pool.execute('SELECT id, name, email, created_at, is_active FROM users WHERE role = "user" ORDER BY created_at DESC LIMIT 10');
    const [emotionStats] = await pool.execute('SELECT primary_emotion, COUNT(*) as count FROM mood_logs WHERE logged_at >= DATE_SUB(NOW(), INTERVAL 30 DAY) GROUP BY primary_emotion ORDER BY count DESC');
    const [dailySignups] = await pool.execute('SELECT DATE(created_at) as date, COUNT(*) as count FROM users WHERE created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY) GROUP BY DATE(created_at) ORDER BY date');
    
    res.json({ success: true, data: { stats: { totalUsers: users.total, activeUsers: users.active, moodLogs: moodLogs.total, journalEntries: journals.total, chatMessages: chats.total }, recentUsers, emotionStats, dailySignups } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch admin stats', error: error.message });
  }
};

exports.getAllUsers = async (req, res) => {
  try {
    const { page = 1, limit = 20, search, role } = req.query;
    const offset = (page - 1) * limit;
    let query = 'SELECT id, name, email, role, is_active, email_verified, created_at FROM users WHERE 1=1';
    const params = [];
    if (search) { query += ' AND (name LIKE ? OR email LIKE ?)'; params.push(`%${search}%`, `%${search}%`); }
    if (role) { query += ' AND role = ?'; params.push(role); }
    query += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit), parseInt(offset));
    const [rows] = await pool.execute(query, params);
    const [count] = await pool.execute('SELECT COUNT(*) as total FROM users WHERE 1=1' + (search ? ' AND (name LIKE ? OR email LIKE ?)' : '') + (role ? ' AND role = ?' : ''), params.slice(0, -2));
    res.json({ success: true, data: rows, total: count[0].total });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch users' });
  }
};

exports.toggleUserStatus = async (req, res) => {
  try {
    const [rows] = await pool.execute('SELECT is_active FROM users WHERE id = ?', [req.params.id]);
    if (!rows.length) return res.status(404).json({ success: false, message: 'User not found' });
    await pool.execute('UPDATE users SET is_active = ? WHERE id = ?', [!rows[0].is_active, req.params.id]);
    await pool.execute('INSERT INTO admin_logs (admin_id, action, target_type, target_id) VALUES (?, ?, ?, ?)', [req.user.id, 'toggle_user_status', 'user', req.params.id]);
    res.json({ success: true, message: `User ${rows[0].is_active ? 'deactivated' : 'activated'}` });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to update user status' });
  }
};

exports.deleteUser = async (req, res) => {
  try {
    if (req.params.id == req.user.id) return res.status(400).json({ success: false, message: 'Cannot delete yourself' });
    await pool.execute('DELETE FROM users WHERE id = ?', [req.params.id]);
    await pool.execute('INSERT INTO admin_logs (admin_id, action, target_type, target_id) VALUES (?, ?, ?, ?)', [req.user.id, 'delete_user', 'user', req.params.id]);
    res.json({ success: true, message: 'User deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to delete user' });
  }
};

exports.getSystemLogs = async (req, res) => {
  try {
    const [rows] = await pool.execute('SELECT al.*, u.name as admin_name FROM admin_logs al JOIN users u ON al.admin_id = u.id ORDER BY al.created_at DESC LIMIT 50');
    res.json({ success: true, data: rows });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch logs' });
  }
};

exports.manageRecommendation = async (req, res) => {
  try {
    const { title, description, category, duration_minutes, difficulty, target_emotions, content } = req.body;
    const [result] = await pool.execute(
      'INSERT INTO wellness_recommendations (category, title, description, content, duration_minutes, difficulty, target_emotions, is_active) VALUES (?, ?, ?, ?, ?, ?, ?, TRUE)',
      [category, title, description, content || null, duration_minutes || null, difficulty || 'beginner', JSON.stringify(target_emotions || [])]
    );
    res.status(201).json({ success: true, message: 'Recommendation created', data: { id: result.insertId } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to create recommendation' });
  }
};
