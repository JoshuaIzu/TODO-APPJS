const Joi = require('joi');

const registerSchema = Joi.object({
    username: Joi.string()
        .min(3)
        .max(30)
        .required()
        .messages({
            'string.min': 'Username must be at least 3 characters long.',
            'string.max': 'Username must be less than 30 characters long.',
        }),
    password: Joi.string()
        .min(6)
        .required()
        .messages({
            'string.min': 'Password must be at least 6 characters long.'
        })
});

const loginSchema = Joi.object({
    username: Joi.string().required(),
    password: Joi.string().required()
})

const validate = (schema, viewToRender) => {
    // Returns the actual middleware function
    return (req, res, next) => {
        console.log('validate middleware called');
        console.log('typeof next:', typeof next);
        // Validate input
        const { error } = schema.validate(req.body, { abortEarly: false });
        if (error) {
            // If validation fails, stay on page and show error
            const errorMessages = error.details.map(d => d.message).join('. ');
            return res.render(viewToRender, { error: errorMessages });
        }
        // If validation passes, move to the Controller
        next(); 
    };
};


module.exports = {
    registerSchema,
    loginSchema,
    validate
};
