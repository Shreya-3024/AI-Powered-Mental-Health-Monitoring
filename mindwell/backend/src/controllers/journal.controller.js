const { pool } = require('../config/database');

exports.createEntry = async (req, res) => {
  try {
    const { title, content, mood_id, tags, is_private } = req.body;
    const wordCount = content.trim().split(/\s+/).length;
    const [result] = await pool.execute(
      'INSERT INTO journal_entries (user_id, title, content, mood_id, tags, is_private, word_count) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [req.user.id, title, content, mood_id || null, JSON.stringify(tags || []), is_private !== false, wordCount]
    );
    res.status(201).json({ success: true, message: 'Journal entry created', data: { id: result.insertId } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to create entry', error: error.message });
  }
};

exports.getEntries = async (req, res) => {
  try {
    const { page = 1, limit = 10, search, startDate, endDate } = req.query;
    const offset = (page - 1) * limit;
    let query = 'SELECT id, title, LEFT(content, 300) as preview, tags, is_private, word_count, ai_analyzed, created_at FROM journal_entries WHERE user_id = ?';
    const params = [req.user.id];
    if (search) { query += ' AND (title LIKE ? OR content LIKE ?)'; params.push(`%${search}%`, `%${search}%`); }
    if (startDate) { query += ' AND created_at >= ?'; params.push(startDate); }
    if (endDate) { query += ' AND created_at <= ?'; params.push(endDate + ' 23:59:59'); }
    query += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit), parseInt(offset));
    const [rows] = await pool.execute(query, params);
    const [count] = await pool.execute('SELECT COUNT(*) as total FROM journal_entries WHERE user_id = ?', [req.user.id]);
    res.json({ success: true, data: rows.map(r => ({ ...r, tags: JSON.parse(r.tags || '[]') })), total: count[0].total });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch entries', error: error.message });
  }
};

exports.getEntry = async (req, res) => {
  try {
    const [rows] = await pool.execute('SELECT * FROM journal_entries WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
    if (!rows.length) return res.status(404).json({ success: false, message: 'Entry not found' });
    const entry = rows[0];
    res.json({ success: true, data: { ...entry, tags: JSON.parse(entry.tags || '[]') } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch entry' });
  }
};

exports.updateEntry = async (req, res) => {
  try {
    const { title, content, tags, is_private } = req.body;
    const wordCount = content.trim().split(/\s+/).length;
    const [result] = await pool.execute(
      'UPDATE journal_entries SET title=?, content=?, tags=?, is_private=?, word_count=?, ai_analyzed=FALSE WHERE id=? AND user_id=?',
      [title, content, JSON.stringify(tags || []), is_private !== false, wordCount, req.params.id, req.user.id]
    );
    if (!result.affectedRows) return res.status(404).json({ success: false, message: 'Entry not found' });
    res.json({ success: true, message: 'Entry updated' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Update failed' });
  }
};

exports.deleteEntry = async (req, res) => {
  try {
    const [result] = await pool.execute('DELETE FROM journal_entries WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
    if (!result.affectedRows) return res.status(404).json({ success: false, message: 'Entry not found' });
    res.json({ success: true, message: 'Entry deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Delete failed' });
  }
};
