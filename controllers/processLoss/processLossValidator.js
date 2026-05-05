import JoiBase from 'joi'
import JoiDate from '@joi/date'

const Joi = JoiBase.extend(JoiDate)


const actualProcessLossValidator = Joi.object().keys({
    pageSize: Joi.number().required(),
    pageNumber: Joi.number().required(),
    searchText: Joi.string().allow("").default("").trim(),
    fromDate: Joi.date().format('YYYY-MM-DD').raw().required().allow(""),
    toDate: Joi.date().format('YYYY-MM-DD').raw().required().allow("")
}).options({ abortEarly: false })

const updateDefinedProcessLossValidator = Joi.array().items({
    process_loss_id: Joi.number().required(),
    min_process_loss_woven: Joi.number().required(),
    max_process_loss_woven: Joi.number().required(),
    min_process_loss_knits: Joi.number().required(),
    max_process_loss_knits: Joi.number().required(),
    min_process_loss_flatknit: Joi.number().required(),
    max_process_loss_flatknit: Joi.number().required(),
}).options({ abortEarly: false })

export default {
    actualProcessLossValidator,
    updateDefinedProcessLossValidator
}