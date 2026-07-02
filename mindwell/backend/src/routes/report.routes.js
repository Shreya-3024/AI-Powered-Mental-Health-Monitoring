const router = require('express').Router();
const ctrl = require('../controllers/report.controller');
const { authenticate } = require('../middleware/auth.middleware');
router.use(authenticate);
router.get('/pdf', ctrl.generatePDFReport);
module.exports = router;
