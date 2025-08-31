const joi = require('joi');

const signupValidation = (req, res, next) =>{
    const schema = joi.object({
        email: joi.string().email().required(),
        password: joi.string().min(6).required(),
        username: joi.string().min(3).max(30).required(),
    })
    const {error} = schema.validate(req.body);
    if(error){
        return res.status(400).json({error: error.message});
    }
    next();
}

const loginValidation = (req, res, next) => {
    const schema = joi.object({ 
        email: joi.string().email().required(),
        password: joi.string().min(6).required(),
    });
    const { error } = schema.validate(req.body);
    if (error) {
        return res.status(400).json({ error: error.message });
    }
    next();
}

const resetPassValidation =(req, res, next)=>{
    const schema = joi.object({
        email: joi.string().email().required(),
        otp: joi.string().length(6).required(),
        newPassword: joi.string().min(6).required()
    })
    const { error } = schema.validate(req.body);
    if (error) {
        return res.status(400).json({ error: error.message });
    }
    next();
}

const userVerificationValidation = (req, res, next) => {
    const schema = joi.object({
        email: joi.string().email().required(),
        otp: joi.string().length(6).required(),
        type: joi.string().valid('login', 'signup').required() // Ensure type is either 'login' or 'signup'
    });
    const { error } = schema.validate(req.body);
    if (error) {
        return res.status(400).json({ error: error.message });
    }
    next();
}

module.exports = { signupValidation, loginValidation, resetPassValidation, userVerificationValidation };