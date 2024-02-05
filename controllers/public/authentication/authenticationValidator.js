import Joi from 'joi'

const loginValidator = Joi.object().keys({
    email: Joi.string().email().required(),
    password: Joi.string().required()
})

export default {
    loginValidator
}