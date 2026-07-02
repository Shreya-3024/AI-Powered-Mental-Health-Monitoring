const router = require('express').Router();
const ctrl = require('../controllers/recommendation.controller');
const { authenticate } = require('../middleware/auth.middleware');
router.use(authenticate);
router.get('/', ctrl.getRecommendations);
router.get('/personalized', ctrl.getPersonalizedRecommendations);
router.get('/daily-motivation', ctrl.getDailyMotivation);
router.post('/generate', ctrl.generateAIRecommendation);
module.exports = router;
