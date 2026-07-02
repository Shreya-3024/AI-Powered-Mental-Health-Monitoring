const { pool } = require('../config/database');

exports.logMood = async (req, res) => {
  try {
    const { mood_score, mood_label, primary_emotion, secondary_emotions, stress_level, sleep_hours, sleep_quality, energy_level, activities, notes } = req.body;
    const [result] = await pool.execute(
      'INSERT INTO mood_logs (user_id, mood_score, mood_label, primary_emotion, secondary_emotions, stress_level, sleep_hours, sleep_quality, energy_level, activities, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [req.user.id, mood_score, mood_label, primary_emotion, JSON.stringify(secondary_emotions || []), stress_level, sleep_hours || null, sleep_quality || null, energy_level || null, JSON.stringify(activities || []), notes || null]
    );
    
    // Trigger notification if stress is high
    if (stress_level >= 8) {
      await pool.execute('INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)',
        [req.user.id, 'High Stress Detected 🔔', 'We noticed your stress level is high. Try a breathing exercise or check our wellness recommendations.', 'alert']);
    }
    
    res.status(201).json({ success: true, message: 'Mood logged successfully', data: { id: result.insertId } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to log mood', error: error.message });
  }
};

exports.getMoodLogs = async (req, res) => {
  try {
    const { page = 1, limit = 30, startDate, endDate } = req.query;
    const offset = (page - 1) * limit;
    let query = 'SELECT * FROM mood_logs WHERE user_id = ?';
    const params = [req.user.id];
    if (startDate) { query += ' AND logged_at >= ?'; params.push(startDate); }
    if (endDate) { query += ' AND logged_at <= ?'; params.push(endDate + ' 23:59:59'); }
    query += ' ORDER BY logged_at DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit), parseInt(offset));
    
    const [rows] = await pool.execute(query, params);
    const [count] = await pool.execute('SELECT COUNT(*) as total FROM mood_logs WHERE user_id = ?', [req.user.id]);
    
    res.json({ success: true, data: rows.map(r => ({ ...r, secondary_emotions: JSON.parse(r.secondary_emotions || '[]'), activities: JSON.parse(r.activities || '[]') })), total: count[0].total, page: parseInt(page), limit: parseInt(limit) });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch mood logs', error: error.message });
  }
};

exports.getMoodStats = async (req, res) => {
  try {
    const { period = '7' } = req.query;
    const [weekly] = await pool.execute(
      'SELECT DATE(logged_at) as date, AVG(mood_score) as avg_mood, AVG(stress_level) as avg_stress, AVG(sleep_hours) as avg_sleep, AVG(energy_level) as avg_energy FROM mood_logs WHERE user_id = ? AND logged_at >= DATE_SUB(NOW(), INTERVAL ? DAY) GROUP BY DATE(logged_at) ORDER BY date',
      [req.user.id, parseInt(period)]
    );
    
    const [emotionDist] = await pool.execute(
      'SELECT primary_emotion, COUNT(*) as count FROM mood_logs WHERE user_id = ? AND logged_at >= DATE_SUB(NOW(), INTERVAL ? DAY) GROUP BY primary_emotion ORDER BY count DESC',
      [req.user.id, parseInt(period)]
    );
    
    const [overall] = await pool.execute(
      'SELECT AVG(mood_score) as avg_mood, AVG(stress_level) as avg_stress, AVG(sleep_hours) as avg_sleep, AVG(energy_level) as avg_energy, COUNT(*) as total_logs FROM mood_logs WHERE user_id = ? AND logged_at >= DATE_SUB(NOW(), INTERVAL ? DAY)',
      [req.user.id, parseInt(period)]
    );
    
    const [streak] = await pool.execute(
      'SELECT COUNT(DISTINCT DATE(logged_at)) as streak_days FROM mood_logs WHERE user_id = ? AND logged_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)',
      [req.user.id]
    );
    
    res.json({ success: true, data: { timeline: weekly, emotionDistribution: emotionDist, overall: overall[0], streakDays: streak[0].streak_days } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch stats', error: error.message });
  }
};

exports.deleteMoodLog = async (req, res) => {
  try {
    const [result] = await pool.execute('DELETE FROM mood_logs WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
    if (!result.affectedRows) return res.status(404).json({ success: false, message: 'Mood log not found' });
    res.json({ success: true, message: 'Mood log deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Delete failed' });
  }
};
