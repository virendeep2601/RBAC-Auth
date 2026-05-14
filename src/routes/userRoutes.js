const router = require('express').Router();

const authMiddleware = require('../middleware/authMiddleware');

const userController = require('../controller/userController');


router.get('/profile',authMiddleware,userController.profile);


module.exports = router;