// ai.routes.js
const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth.middleware');
const ctrl = require('../controllers/ai.controller');

router.use(authenticate);
router.post('/analyze', ctrl.analyzeText);
router.get('/analysis-history', ctrl.getAnalysisHistory);
router.post('/recommendations', ctrl.getRecommendations);
router.get('/motivation', ctrl.getDailyMotivation);
router.get('/weekly-insights', ctrl.getWeeklyInsights);

module.exports = router;
