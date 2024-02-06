import JoiBase from 'joi'
import JoiDate from '@joi/date'

const Joi = JoiBase.extend(JoiDate)

const FFMOrderValidator = Joi.object().keys({
    'purchase_order*': Joi.string().regex(/^[+=#@-].*/, { invert: true }).required().error(errors => {
        errors.forEach(err => {
            switch (err.code) {
                case "string.pattern.invert.base":
                    err.message = "CANNOT START WITH + or = or # or @ or -";
                    break;
                default:
                    break;
            }
        });
        return errors;
    }),
    'order_date*': Joi.date().format(['DD/MM/YYYY', 'DD-MM-YYYY', 'D-M-YYYY']).raw().min('01-01-2020').required(),
    'order_expected_date': Joi.date().format(['DD/MM/YYYY', 'DD-MM-YYYY', 'D-M-YYYY']).raw().min('01-01-2020'),
    'supplier_company_name*': Joi.string().regex(/^[+=@-].*/, { invert: true }).required().error(errors => {
        errors.forEach(err => {
            switch (err.code) {
                case "string.pattern.invert.base":
                    err.message = "CANNOT START WITH + or = or # or @ or -";
                    break;
                default:
                    break;
            }
        });
        return errors;
    }),
    'order_description': Joi.string().regex(/^[+=@-].*/, { invert: true }).allow("").required(),
    'product*': Joi.string().regex(/^[+=@-].*/, { invert: true }).required().error(errors => {
        errors.forEach(err => {
            switch (err.code) {
                case "string.pattern.invert.base":
                    err.message = "CANNOT START WITH + or = or # or @ or -";
                    break;
                default:
                    break;
            }
        });
        return errors;
    }),
    'product_description': Joi.string().regex(/^[+=@-].*/, { invert: true }).allow("").required().error(errors => {
        errors.forEach(err => {
            switch (err.code) {
                case "string.pattern.invert.base":
                    err.message = "CANNOT START WITH + or = or # or @ or -";
                    break;
                default:
                    break;
            }
        });
        return errors;
    }),
    'quantity*': Joi.number().required(),
    'product_unit*': Joi.string().regex(/^[+=@-].*/, { invert: true }).required().error(errors => {
        errors.forEach(err => {
            switch (err.code) {
                case "string.pattern.invert.base":
                    err.message = "CANNOT START WITH + or = or # or @ or -";
                    break;
                default:
                    break;
            }
        });
        return errors;
    }),
    'blend_percentage*': Joi.number().required().min(1).max(100),
    'link_purchase_order': Joi.string().regex(/^[+=@-].*/, { invert: true }).allow("").required().error(errors => {
        errors.forEach(err => {
            switch (err.code) {
                case "string.pattern.invert.base":
                    err.message = "CANNOT START WITH + or = or # or @ or -";
                    break;
                default:
                    break;
            }
        });
        return errors;
    })
}).options({ abortEarly: false })


export default {
    FFMOrderValidator
}