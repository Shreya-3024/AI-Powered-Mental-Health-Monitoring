const { pool } = require('../config/database');

exports.getContacts = async (req, res) => {
  try {
    const { category, country } = req.query;
    let query = 'SELECT * FROM emergency_contacts WHERE is_active = TRUE';
    const params = [];
    if (category) { query += ' AND category = ?'; params.push(category); }
    if (country) { query += ' AND (country = ? OR country = "Global")'; params.push(country); }
    query += ' ORDER BY category, name';
    const [rows] = await pool.execute(query, params);
    res.json({ success: true, data: rows });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to fetch emergency contacts' });
  }
};
