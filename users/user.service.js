const mongoose = require('mongoose');
const User = require('./user.model');

const registerUser = async (username, password) => {
    console.log('registerUser called');
    try {
        if (mongoose.connection.readyState !== 1) {
            return { user: null, status: '500', message: 'Database not connected' };
        }
        const existing = await User.findOne({ username });
        if (existing) {
            return { user: null, status: '400', message: 'Username already exists.' };
        }
        const user = new User({ username, password });
        const savedUser = await user.save();
        return { user: savedUser, status: '201', message: 'User registered successfully' };
    } catch (error) {
        return { user: null, status: '500', message: error.message || 'Registration failed' };
    }
};

const loginUser = async (username, password) => {
    try {
        const user = await User.findOne({ username });
        if (!user) {
            return { success: false, message: 'Invalid credentials' };
        }
        const isMatch = await user.comparePassword(password);
        if (!isMatch) {
            return { success: false, message: 'Invalid credentials' };
        }
        return { success: true, user };
    } catch (error) {
        return { success: false, error: error.message };
    }
};

const findUserById = async (id) => {
    try {
        const user = await User.findById(id);
        if (!user) {
            return { message: 'User not found', user: null };
        }
        return { user, status: '200', message: 'User found successfully' };
    } catch (error) {
        return { message: error.message, user: null };
    }
};
module.exports = {
    registerUser,
    loginUser,
    findUserById  
};