const router = require('express').Router();
const { authenticate } = require('../middleware/auth.middleware');
router.get('/me', authenticate, (req, res) => res.json({ success: true, data: req.user }));
module.exports = router;
