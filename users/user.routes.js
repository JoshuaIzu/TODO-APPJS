const express = require('express');
const router = express.Router();
const userController = require('./user.controller');

const{ registerSchema, loginSchema, validate } = require('./user.validate');

router.get('/register', userController.registerPage);

router.post('/register', 
    validate(registerSchema, 'register'),
    userController.registerUser
);


router.get('/login', userController.loginPage);
router.post('/login', 
    validate(loginSchema, 'login'),
    userController.loginUser);
router.get('/logout', userController.logoutUser);


module.exports = router;