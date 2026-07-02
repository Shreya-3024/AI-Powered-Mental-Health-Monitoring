const router = require('express').Router();
const ctrl = require('../controllers/emergency.controller');
router.get('/', ctrl.getContacts);
module.exports = router;
