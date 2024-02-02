import JoiBase from 'joi'
import JoiDate from '@joi/date'

const Joi = JoiBase.extend(JoiDate)
// purchase_order* order_date* order_expected_date	supplier_company_name * 
// order_description	product * product_description
// 	quantity * product_unit * blend_percentage * link_purchase_order

const FFMOrderValidator = Joi.object().keys({
    'purchase_order*': Joi.string().alphanum().required(),
    'order_date*': Joi.date().format(['DD/MM/YYYY', 'DD-MM-YYYY', 'D-M-YYYY']).raw().required(),
    'order_expected_date': Joi.date().format(['DD/MM/YYYY', 'DD-MM-YYYY', 'D-M-YYYY']).raw().allow(""),
    'supplier_company_name*': Joi.string().required(),
    'order_description': Joi.string().allow(""),
    'product*': Joi.string().required(),
    'product_description': Joi.string().allow(""),
    'quantity*': Joi.number().required(),
    'product_unit*': Joi.string().alphanum().required(),
    'blend_percentage*': Joi.number().required(),
    'link_purchase_order': Joi.string().alphanum().allow("")

}).options({ abortEarly: false })


export default {
    FFMOrderValidator
}