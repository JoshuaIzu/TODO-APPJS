
const dotenv = require('dotenv').config();
const mongoose = require('mongoose');

jest.setTimeout(20000);


const Task = require('../tasks/task.model');
const User = require('../users/user.model');

describe('Task Model Test', () => {
    let userId;
    beforeAll(async () => {
        try {
            await mongoose.connect(process.env.MONGO_URL);
            console.log('Test DB connected:', mongoose.connection.name); // <-- debug
            const user = new User({ username: 'taskowner', password: 'password123' });
            const savedUser = await user.save();
            userId = savedUser._id;
        } catch (err) {
            console.error('Mongo connect error in beforeAll:', err.stack || err.message);
            throw err;
        }
    }, 20000);

    afterAll(async () => {
        await mongoose.connection.db.dropDatabase();
        await mongoose.connection.close();
    });

    it('should create a task with default status "pending"', async () => {
        jest.setTimeout(20000);
        const taskData = { title: 'Test Task', user: userId };
        const task = new Task(taskData);
        const savedTask = await task.save();

        expect(savedTask.status).toBe('pending');
        expect(savedTask._id).toBeDefined();
    });

    it('should allow status update to "completed"', async () => {
        const task = new Task({ title: 'Task to Complete', user: userId });
        await task.save();
        task.status = 'completed';               // set then save
        const updatedTask = await task.save();
        expect(updatedTask.status).toBe('completed'); // fixed expect
    });

    it('should allow status update to "deleted" (soft delete)', async () => {
        const task = new Task({ title: 'Task to Delete', user: userId });
        await task.save();
        task.status = 'deleted';
        const softDeletedTask = await task.save();

        expect(softDeletedTask.status).toBe('deleted');
    });

    it('should fail if required fields are missing', async () => {
        const task = new Task({});
        let err;
        try {
            await task.save();
        } catch (error) {
            err = error;
        }

        expect(err).toBeDefined();
        expect(err.errors.title).toBeDefined();
        expect(err.errors.user).toBeDefined();
    });

    it('should fail if status is invalid enum value', async () => {
        const task = new Task({
        title: 'Invalid Status Task',
        user: userId,
        status: 'archived'
    });
      await expect(task.validate()).rejects.toThrow(mongoose.Error.ValidationError);
    });
});