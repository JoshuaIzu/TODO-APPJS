const Task = require('./task.model');

//Get tasks for a specific user
const getTasks = async (userId, filter) => {
    try {
        const query = { user: userId };
        if (filter === 'completed') {
            query.status = 'completed';
        } else if (filter === 'deleted') {
            query.status = 'deleted';
        } else {
            query.status = 'pending';
        }
        
        const tasks = await Task.find(query).sort({ createdAt: -1 }).lean();
        return tasks;
    } catch (error) {
        throw new Error('Error fetching tasks: ' + error.message);
    }
};

//Create a new task
const createTask = async (userId, title, description) => {
    try {
        const newTask = new Task({
            user: userId, 
            title,
            description,
            status: 'pending'
        });
        return await newTask.save();
    } catch (error) {
        throw new Error('Error creating task: ' + error.message);
    }
};

//Update task status
const updateTaskStatus = async (taskId, userId, status) => {
    try { 
        const update = { status };
        if(status === 'deleted') update.deletedAt = new Date();
        else update.deletedAt = null;

        const task = await Task.findOneAndUpdate(
            { _id: taskId, user: userId },
            { $set: update },
            { new: true, runValidators: true }
        ).lean();
        return task;
    } catch (error) {
        console.error('Error updating task:', error);
        throw error;
    }
};

module.exports = {
    getTasks,
    createTask,
    updateTaskStatus
};