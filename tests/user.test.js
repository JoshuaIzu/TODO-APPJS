const mongoose = require('mongoose');
const bcrypt = require('bcryptjs'); // fixed import
const dotenv = require('dotenv');

dotenv.config();

const User = require('../users/user.model');

describe('User Model Test Suite', () => {
    jest.setTimeout(20000);

    beforeAll(async () => {
        jest.setTimeout(20000);
        try {
            await mongoose.connect(process.env.MONGO_URL);
        } catch (err) {
            console.error('Mongo connect error in beforeAll:', err.stack || err.message);
            throw err;
        }
    });

    beforeEach(() => {
        jest.spyOn(bcrypt, 'hash').mockImplementation(async () => 'x'.repeat(60));
        jest.spyOn(bcrypt, 'compare').mockImplementation(async (pw, hash) => pw === 'password123');
    });

    afterEach(() => {
        bcrypt.hash.mockRestore();
        bcrypt.compare.mockRestore();
    });

    afterAll(async () => {
        await mongoose.connection.db.dropDatabase();
        await mongoose.connection.close();
    });

    it('should hash the password before saving it', async () => {
        const userData = { username: 'testuser', password: 'password123' };
        const user = new User(userData);
        await user.save();

        expect(bcrypt.hash).toHaveBeenCalled();
        expect(user.password).not.toBe(userData.password);
        expect(user.password).toHaveLength(60);
    });

    it('should validate the password correctly', async () => {
        const user = await User.findOne({ username: 'testuser' });
        const isMatch = await user.comparePassword('password123');
        expect(isMatch).toBe(true);
    });

    it('should return false for invalid password', async () => {
        const user = await User.findOne({ username: 'testuser' });
        const isMatch = await user.comparePassword('wrongpassword');
        expect(isMatch).toBe(false);
    });
});