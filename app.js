const express = require('express');
const session = require('express-session');
const dotenv = require('dotenv');
const path = require('path');
const passport = require('passport');

dotenv.config();
const logger = require('./config/logger');
const connectDB = require('./config/databasedb');

require('./config/passport');

process.on('unhandledRejection', (reason) => {
    logger.error('Unhandled Rejection:', reason && (reason.stack || reason));
});
process.on('uncaughtException', (err) => {
    logger.error('Uncaught Exception:', err && (err.stack || err.message));
    process.exit(1);
});


const app = express();
app.use(express.urlencoded({ extended: true }));
app.use(express.json());


app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');
app.use('/public', express.static(path.join(__dirname, 'public')));


app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 1000 * 60 * 60 * 24 }
}));

app.use(passport.initialize());
app.use(passport.session());

const userRoutes = require('./users/user.routes');
app.use('/users', userRoutes);

const taskRoutes = require('./tasks/task.routes');
app.use('/tasks', taskRoutes);


app.get('/', (req, res) => {
    res.redirect('/users/login');
});

app.use((err, req, res, next) => {
    logger.error(`Global error: ${err.message}`);
    res.status(500).send('Internal Server Error');
});

app.use((err, req, res, next) => {
    // Log full stack
    logger.error(err.stack || err.message);

    // In production render generic page; in dev show stack for debugging
    if (process.env.NODE_ENV === 'production') {
        res.status(500).render('error', { message: 'server error' });
    } else {
        res.status(500).send(`<pre>${err.stack || err.message}</pre>`);
    }
});


const PORT = process.env.PORT || 3000;
const start = async () => {
    try {
        await connectDB(); // wait for DB connection before listening
        app.listen(PORT, () => {
            logger.info(`Server running on port ${PORT}`);
        });
    } catch (err) {
        logger.error('Failed to start server: ' + err.message);
        process.exit(1);
    }
};



start();
