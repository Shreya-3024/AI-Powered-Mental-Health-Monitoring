const router = require('express').Router();
const ctrl = require('../controllers/mood.controller');
const { authenticate } = require('../middleware/auth.middleware');
router.use(authenticate);
router.post('/', ctrl.logMood);
router.get('/', ctrl.getMoodLogs);
router.get('/stats', ctrl.getMoodStats);
router.delete('/:id', ctrl.deleteMoodLog);
module.exports = router;
