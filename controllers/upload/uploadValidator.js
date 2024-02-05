import JoiBase from 'joi'
import JoiDate from '@joi/date'

const Joi = JoiBase.extend(JoiDate)

const FFMOrderValidator = Joi.object().keys({
    'purchase_order*': Joi.string().alphanum().required(),
    'order_date*': Joi.date().format(['DD/MM/YYYY', 'DD-MM-YYYY', 'D-M-YYYY']).raw().min('01-01-2020').required(),
    'order_expected_date': Joi.date().format(['DD/MM/YYYY', 'DD-MM-YYYY', 'D-M-YYYY']).raw().min('01-01-2020'),
    'supplier_company_name*': Joi.string().required(),
    'order_description': Joi.string().allow("").required(),
    'product*': Joi.string().required(),
    'product_description': Joi.string().allow("").required(),
    'quantity*': Joi.number().required(),
    'product_unit*': Joi.string().required(),
    'blend_percentage*': Joi.number().required().min(1).max(100),
    'link_purchase_order': Joi.string().alphanum().allow("").required()

}).options({ abortEarly: false })


export default {
    FFMOrderValidator
}