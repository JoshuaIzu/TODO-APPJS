const passport = require('passport');
const winston = require('winston');
const userService = require('./user.service');

//logger is setup in config/logger.js
const registerPage = (req, res) => {
    //register.ejs in users/views
    res.render('register', { error: null});
};

const loginPage = (req, res) => {
    const messages = req.session.messages || [];
    const error = messages.length > 0 ? messages[messages.length - 1] : null;
    req.session.messages = []; 
    res.render('login', { error });
};

const registerUser = async (req, res, next) => {
    try{
        const {username, password} = req.body;
        const result = await userService.registerUser(username, password);

        if (!result.user) {
            return res.render('register', { error: result.message });
        }
        res.redirect('/users/login');
    } catch (error) {
        next(error);
    }
};


const loginUser = (req, res, next) => {
    passport.authenticate('local', {
        successRedirect: '/tasks',
        failureRedirect: '/users/login',
        failureMessage: 'Invalid username or password'
    })(req, res, next);
};

const logoutUser = (req, res, next) => {
    req.logout((err) => {
        if (err) { return next(err);}
        res.redirect('/users/login')
    });
};

module.exports = {
    registerPage,
    loginPage,
    registerUser,
    loginUser,
    logoutUser
};