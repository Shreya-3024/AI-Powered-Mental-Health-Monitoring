// wellness.routes.js
const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth.middleware');
const { query } = require('../config/database');

router.use(authenticate);

router.get('/', async (req, res) => {
  try {
    const recs = await query(
      'SELECT * FROM wellness_recommendations WHERE user_id = ? ORDER BY created_at DESC LIMIT 20',
      [req.user.id]
    );
    res.json({ success: true, data: { recommendations: recs } });
  } catch (e) { res.status(500).json({ success: false, message: 'Failed.' }); }
});

router.patch('/:id/complete', async (req, res) => {
  try {
    await query('UPDATE wellness_recommendations SET is_completed=TRUE, completed_at=NOW() WHERE id=? AND user_id=?', [req.params.id, req.user.id]);
    res.json({ success: true, message: 'Marked as complete!' });
  } catch (e) { res.status(500).json({ success: false, message: 'Failed.' }); }
});

router.patch('/:id/save', async (req, res) => {
  try {
    await query('UPDATE wellness_recommendations SET is_saved=TRUE WHERE id=? AND user_id=?', [req.params.id, req.user.id]);
    res.json({ success: true, message: 'Saved!' });
  } catch (e) { res.status(500).json({ success: false, message: 'Failed.' }); }
});

module.exports = router;
