const Joi = require('joi');

const createTaskSchema = Joi.object({
    title: Joi.string().required().min(1).max(100).messages({
        'string.empty': 'Task title cannot be empty.'       
    }),
    description: Joi.string().allow('').max(500)
});

const validate = (schema) => {
    return (req, res, next) => {
        const { error } = schema.validate(req.body, { abortEarly: false });
        if (error) {
            return res.render('error', { message: error.details[0].message });
        }
        next();
    };
};

module.exports = {
    createTaskSchema,
    validate
}