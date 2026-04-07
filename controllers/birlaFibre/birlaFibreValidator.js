import Joi from 'joi'

// VALIDATOR FOR getBirlaFibres CONTROLLER
const getBirlaFibres = Joi.object().keys({
    pageSize: Joi.number().required(),
    pageNumber: Joi.number().required(),
    search: Joi.string().default("").allow('').trim()
})

// VALIDATOR FOR deletePulp CONTROLLER
const updateBirlaFibreStatus = Joi.object().keys({
    id: Joi.number().required(),
    isDeleted: Joi.number().required(),
}).options({ abortEarly: false })

// VALIDATOR FOR createBirlaFibre CONTROLLER
const createBirlaFibre = Joi.object().keys({
    birlaFibreName: Joi.string().required().trim(),
}).options({ abortEarly: false })

export default {
    getBirlaFibres,
    createBirlaFibre,
    updateBirlaFibreStatus,
}