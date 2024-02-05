import JoiBase from 'joi'
import JoiDate from '@joi/date'

const Joi = JoiBase.extend(JoiDate)
// VALIDATOR FOR getCompanyBUbyBUId CONTROLLER
const companyIDvalidator = Joi.object().keys({
    companyId: Joi.number().required() // CHECKING IF BU ID IS PRESENT AND IS NOT NULL
}).options({ abortEarly: false })

const companyTypeIDvalidator = Joi.object().keys({
    companyTypeId: Joi.number().required() // CHECKING IF BU ID IS PRESENT AND IS NOT NULL
}).options({ abortEarly: false })

// VALIDATOR FOR deleteCompany CONTROLLER
const deleteCompanyValidator = Joi.object().keys({
    companyId: Joi.number().required(),
    userId: Joi.number().required()
}).options({ abortEarly: false })

const updateCompanyValidator = Joi.object().keys({
    companyId: Joi.number().required(),
    companyUrl: Joi.string().required().allow(""),
    companyDesc: Joi.string().required().allow(""),
    companyGst: Joi.string().required().allow(""),
    companyLogo: Joi.string().required().allow(""),
    awards: Joi.string().required().allow(""),
    additionalIsdCode: Joi.string().required().allow(""),
    additionalPhone: Joi.string().required().allow(""),
    additionalEmail: Joi.string()
        .email({ minDomainSegments: 2, tlds: { allow: ['com', 'net'] } }).required().allow(""),
    userId: Joi.number().required()
}).options({ abortEarly: false })

export default {
    companyIDvalidator,
    deleteCompanyValidator,
    updateCompanyValidator,
    companyTypeIDvalidator
}
