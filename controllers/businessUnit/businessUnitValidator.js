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
    companyBuName: Joi.string().max(300).required().trim() ,
    companyBuAddress: Joi.string().max(300).allow('').trim() ,
    country: Joi.string().required(),
    state: Joi.string().required(),
    city: Joi.string().required(),
    zip: Joi.string().max(10).required(),
    emailAddress: Joi.string().required(), // EMAIL VALIDATION
    isdCode: Joi.string().required(),
    phoneNumber: Joi.string().max(20).required(),
}).options({ abortEarly: false })

const updateCompanyBusinessUnitValidator = Joi.object().keys({
    companyId: Joi.number().required().allow(null,''),
    companyBuId: Joi.number().required(),
    companyName: Joi.string().max(300).required().allow(null,'').trim() ,
    companyBuName: Joi.string().max(300).required().allow(null,'').trim() ,
    companyBuAddress: Joi.string().max(300).allow(null,'').trim() ,
    country: Joi.string().required().allow(null,''),
    state: Joi.string().required().allow(null,''),
    city: Joi.string().required().allow(null,''),
    zip: Joi.string().required().max(10).allow(null,''),
    emailAddress: Joi.string().required().allow(null,'').trim() ,
    isdCode: Joi.string().required().allow(null,''),
    phoneNumber: Joi.string().max(20).required().allow(null,'').trim() ,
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