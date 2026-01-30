const express = require('express');
const router = express.Router();
const taskController = require('./task.controller');
const isAuthenticated = require('../users/user.middleware');
const { validate, createTaskSchema } = require('./task.validation');

router.use(isAuthenticated);

// list tasks   
router.get('/', taskController.getTodos);

//Create Task
router.post('/', 
    validate(createTaskSchema),
    taskController.createTodo
);

//Actions
router.post('/:id/complete', taskController.completeTodo);
router.post('/:id/delete', taskController.deleteTodo);

module.exports = router;


