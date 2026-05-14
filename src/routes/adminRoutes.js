const router = require('express').Router();

const authMiddleware = require('../middleware/authMiddleware');
const rbac = require('../middleware/rbacMiddleware');

const adminController = require('../controller/adminController');

router.get('/dashboard',authMiddleware,rbac(['admin']),adminController.dashboard);

module.exports = router;