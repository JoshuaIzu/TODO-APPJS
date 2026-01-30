const taskService = require('./task.service');
const logger = require('../config/logger');


const getTodos = async (req, res) => {
    try {
        const filter = req.query.filter || 'pending';
        const tasks = await taskService.getTasks(req.user._id, filter);

        res.render('todo', { 
            tasks,
            user: req.user,
            filter 
        });
    } catch (error) {
        logger.error(error.message);
        res.render('error', { message: 'Could not load tasks'  });
    }
};

const createTodo = async (req, res) => {
    try { 
        const userId = req.user && (req.user._id || req.user.id);
        if (!userId) {
            logger.error('Create task failed: no authenticated user');
            return res.redirect('/users/login');
        }
        const { title, description } = req.body;
        await taskService.createTask(userId, title, description);
        logger.info(`Task created by ${req.user.username || userId}`);
        res.redirect('/tasks?filter=pending');
    } catch (error) {
        logger.error(error.message);
        res.render('error', { message: 'Failed to create task' });
    }
};

//complete a task
const completeTodo = async (req, res) => {
    try {
        const userId = req.user && (req.user._id || req.user.id);
        if (!userId) {
            logger.error('Complete task failed: no authenticated user');
            return res.redirect('/users/login');
        }
        const updated =await taskService.updateTaskStatus(req.params.id, userId, 'completed');
        if (!updated) {
            logger.error(`Task ${req.params.id} not found or not owned by user ${userId}`);
         } else {
            logger.info(`Task ${req.params.id} completed by ${req.user.username || userId}`);
        }
        res.redirect('/tasks?filter=pending');
    } catch (error) {
        logger.error(error.message);
        res.redirect('/tasks');
    }
};

//Soft delete a task
const deleteTodo = async (req, res) => {
    try {
        await taskService.updateTaskStatus(req.params.id, req.user._id, 'deleted');
        res.redirect('/tasks?filter=pending');
    } catch (error) {
        logger.error(error.message);
        res.redirect('/tasks');
    }
};

module.exports = {
    getTodos,
    createTodo,
    completeTodo,
    deleteTodo
};  