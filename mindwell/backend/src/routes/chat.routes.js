const router = require('express').Router();
const ctrl = require('../controllers/chat.controller');
const { authenticate } = require('../middleware/auth.middleware');
router.use(authenticate);
router.post('/message', ctrl.sendMessage);
router.get('/sessions', ctrl.getSessions);
router.get('/history/:sessionId', ctrl.getChatHistory);
router.delete('/session/:sessionId', ctrl.clearSession);
module.exports = router;
