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
    companyId: Joi.number().required() // CHECKING IF BU ID IS PRESENT AND IS NOT NULL
}).options({ abortEarly: false })


export default {
    businessUnitIdValidator,
    deleteBusinessUnitByIdValidator,
    companyIdValidator
}