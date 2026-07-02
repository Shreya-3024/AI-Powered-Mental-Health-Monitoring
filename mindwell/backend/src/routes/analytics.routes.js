const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth.middleware');
const ctrl = require('../controllers/analytics.controller');

router.use(authenticate);
router.get('/dashboard', ctrl.getDashboardStats);
router.get('/monthly', ctrl.getMonthlyReport);

module.exports = router;
