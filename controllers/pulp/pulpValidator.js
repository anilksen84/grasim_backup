import Joi from 'joi'

// VALIDATOR FOR getPulps CONTROLLER
const getPulps = Joi.object().keys({
    pageSize: Joi.number().required(),
    pageNumber: Joi.number().required(),
    search: Joi.string().default("").allow('').trim()
})

// VALIDATOR FOR deletePulp CONTROLLER
const updatePulpStatus = Joi.object().keys({
    pulpId: Joi.number().required(),
    isDeleted: Joi.number().required(),
}).options({ abortEarly: false })

// VALIDATOR FOR createPulp CONTROLLER
const createPulp = Joi.object().keys({
    pulpName: Joi.string().required().trim(),
    country: Joi.string().required().trim(),
    state: Joi.string().required().trim(),
    city: Joi.string().default("").allow(null).trim(),
    latitude: Joi.number().required(),
    longitude: Joi.number().required(),
    entityType: Joi.string().required().trim(),
}).options({ abortEarly: false })

// VALIDATOR FOR deletePulpFibreMapping CONTROLLER
const pulpForestMapping = Joi.object().keys({
    pulpId: Joi.number().required(),
    fibreId: Joi.number().required(),
}).options({ abortEarly: false })

// VALIDATOR FOR createPulpFibreMapping CONTROLLER
const createPulpFibreMapping = Joi.object().keys({
    pulpId: Joi.number().required(),
    fibreId: Joi.number().required(),
    startDate: Joi.string().required(),
}).options({ abortEarly: false })

// VALIDATOR FOR deletePulpFibreMapping CONTROLLER
const deletePulpFibreMapping = Joi.object().keys({
    pulpId: Joi.number().required(),
    fibreId: Joi.number().required(),
}).options({ abortEarly: false })

export default {
    getPulps,
    createPulp,
    updatePulpStatus,
    pulpForestMapping,
    createPulpFibreMapping,
    deletePulpFibreMapping
}