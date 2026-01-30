const passport = require('passport');
const LocalStrategy = require('passport-local').Strategy;
const userService = require('../users/user.service'); // Ensure path is correct

passport.use(new LocalStrategy(async (username, password, done) => {
    try {
        const result = await userService.loginUser(username, password);

        if (!result.success) {
            return done(null, false, { message: result.message });
        }

        return done(null, result.user);
    } catch (error) {
        return done(error);
    }
}));

passport.serializeUser((user, done) => {
    done(null, user._id);
});

passport.deserializeUser(async (id, done) => {
    try {
        const result = await userService.findUserById(id);
        
        if (!result.user) {
            return done(null, false);
        } 
            done(null, result.user);
    } catch (error) {
        done(error, null);
    }
});

module.exports = passport;