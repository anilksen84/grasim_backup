import JoiBase from 'joi'
import JoiDate from '@joi/date'

const Joi = JoiBase.extend(JoiDate)

const businessUnitIdValidator = Joi.object().keys({
    businessUnitId: Joi.number().required() // CHECKING IF BU ID IS PRESENT AND IS NOT NULL
}).options({ abortEarly: false })

const deleteBusinessUnitByIdValidator = Joi.object().keys({
    businessUnitId: Joi.number().required(),// CHECKING IF BU ID IS PRESENT AND IS NOT NULL
    userId: Joi.number().required()
}).options({ abortEarly: false })

const companyIdValidator = Joi.object().keys({
    companyId: Joi.number().required().allow(""), // CHECKING IF BU ID IS PRESENT AND IS NOT NULL
}).options({ abortEarly: false })

// VALIDATOR FOR CREATE COMPANY BU
const createCompanyBusinessUnitValidator = Joi.object().keys({
    companyId: Joi.number().required(),
    companyBuName: Joi.string().required().trim(),
    companyBuAddress: Joi.string().allow('').trim(),
    country: Joi.string().required(),
    state: Joi.string().required(),
    city: Joi.string().required(),
    zip: Joi.string().required().trim(),
    emailAddress: Joi.string().required().trim(), // EMAIL VALIDATION
    isdCode: Joi.string().required().trim(),
    phoneNumber: Joi.string().required().trim(),
}).options({ abortEarly: false })

const updateCompanyBusinessUnitValidator = Joi.object().keys({
    companyId: Joi.number().required().allow(null,''),
    companyBuId: Joi.number().required(),
    companyName: Joi.string().required().allow(null,'').trim(),
    companyBuName: Joi.string().required().allow(null,'').trim(),
    companyBuAddress: Joi.string().allow(null,'').trim(),
    country: Joi.string().required().allow(null,''),
    state: Joi.string().required().allow(null,''),
    city: Joi.string().required().allow(null,''),
    zip: Joi.string().required().allow(null,'').trim(),
    emailAddress: Joi.string().required().allow(null,'').trim(),
    isdCode: Joi.string().required().allow(null,'').trim(),
    phoneNumber: Joi.string().required().allow(null,'').trim(),
}).options({ abortEarly: false })

const getCompanyBusinessUnitValidator = Joi.object().keys({
    companyKeyId: Joi.number().required()
})

// VALIDATOR FOR getAllBusniessUnits CONTROLLER FOR getAllBusniessUnitsList SERVICE
const validateForBusinessUnitList = Joi.object().keys({
    searchText: Joi.string().default("").allow('').trim(), // allowing empty string to be passed
    pageSize: Joi.number().required(),
    pageNumber: Joi.number().required(),
});
// VALIDATOR FOR getBusniessUnitDetailsbyID CONTROLLER FOR getBusniessUnitDetailsbyID SERVICE
const validateForBusinessUnitDetails = Joi.object().keys({
    companyBuId: Joi.number().required()
});


export default {
    validateForBusinessUnitList,
    validateForBusinessUnitDetails,
    businessUnitIdValidator,
    deleteBusinessUnitByIdValidator,
    companyIdValidator,
    getCompanyBusinessUnitValidator,
    createCompanyBusinessUnitValidator,
    updateCompanyBusinessUnitValidator
}