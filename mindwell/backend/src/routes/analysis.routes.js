const router = require('express').Router();
const ctrl = require('../controllers/analysis.controller');
const { authenticate } = require('../middleware/auth.middleware');
router.use(authenticate);
router.post('/analyze', ctrl.analyzeText);
router.get('/history', ctrl.getAnalysisHistory);
router.get('/wellness-score', ctrl.getWellnessScore);
module.exports = router;
