import JoiBase from 'joi'
import JoiDate from '@joi/date'

const Joi = JoiBase.extend(JoiDate);

const getOrders = Joi.object().keys({
    companyKeyId: Joi.number().required(),
    fromDate: Joi.date().format('YYYY-MM-DD').raw().allow("").default(""),
    toDate: Joi.date().format('YYYY-MM-DD').raw().allow("").default(""),
   searchText: Joi.string().allow(""),
   dbParamText: Joi.string().allow(""),
   pageSize: Joi.number().required(),
   pageNumber: Joi.number().required(),
});

export default { getOrders }