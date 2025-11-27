import Joi from 'joi'

// VALIDATOR FOR getForests CONTROLLER
const getForests = Joi.object().keys({
    pageSize: Joi.number().required(),
    pageNumber: Joi.number().required(),
    search: Joi.string().default("").allow('').trim()
})

// VALIDATOR FOR updateForestStatus CONTROLLER
const updateForestStatus = Joi.object().keys({
    forestId: Joi.number().required(),
    isDeleted: Joi.number().required(),
}).options({ abortEarly: false })

// VALIDATOR FOR createForest CONTROLLER
const createForest = Joi.object().keys({
    forestName: Joi.string().required().trim(),
    country: Joi.string().required().trim(),
    state: Joi.string().required().trim(),
    city: Joi.string().default("").allow(null).trim(),
    latitude: Joi.number().required(),
    longitude: Joi.number().required(),
}).options({ abortEarly: false })

// VALIDATOR FOR deleteForestPulpMapping CONTROLLER
const forestPulpMapping = Joi.object().keys({
    pulpId: Joi.number().required(),
    forestId: Joi.number().required(),
}).options({ abortEarly: false })

// VALIDATOR FOR createForestPulpMapping CONTROLLER
const createForestPulpMapping = Joi.object().keys({
    pulpId: Joi.number().required(),
    forestId: Joi.number().required(),
    startDate: Joi.string().required(),
}).options({ abortEarly: false })

// VALIDATOR FOR deleteForestPulpMapping CONTROLLER
const deleteForestPulpMapping = Joi.object().keys({
    pulpId: Joi.number().required(),
    forestId: Joi.number().required(),
}).options({ abortEarly: false })

export default {
    getForests,
    createForest,
    updateForestStatus,
    forestPulpMapping,
    createForestPulpMapping,
    deleteForestPulpMapping
}