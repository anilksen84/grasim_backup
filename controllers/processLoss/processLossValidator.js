import JoiBase from 'joi'
import JoiDate from '@joi/date'

const Joi = JoiBase.extend(JoiDate)


const actualProcessLossValidator = Joi.object().keys({
    pageSize: Joi.number().required(),
    pageNumber: Joi.number().required(),
    searchText: Joi.string().required().allow("").default(""),
    fromDate: Joi.date().format('YYYY-MM-DD HH:mm:ss').raw().required().allow(""),
    toDate: Joi.date().format('YYYY-MM-DD HH:mm:ss').raw().required().allow("")
}).options({ abortEarly: false })

const updateDefinedProcessLossValidator = Joi.array().items({
    process_loss_id: Joi.number().required(),
    process_loss: Joi.number().required()
}).options({ abortEarly: false })

export default {
    actualProcessLossValidator,
    updateDefinedProcessLossValidator
}