import JoiBase from 'joi'
import JoiDate from '@joi/date'

const Joi = JoiBase.extend(JoiDate)

//4,8,5,2,3,7
const FFMBuyingHouseGarmentSpinnerGFMTraderOrderValidator = Joi.object().keys({
    'purchase_order*': Joi.string().regex(/^[+=#?@-].*/, { invert: true }).required().error(errors => {
        errors.forEach(err => {
            switch (err.code) {
                case "string.pattern.invert.base":
                    err.message = "purchase_order* CANNOT START WITH + or = or # or @ or - or ?";
                    break;
                default:
                    break;
            }
        });
        return errors;
    }),
    'order_date*': Joi.date().format(['DD/MM/YYYY', 'DD-MM-YYYY']).raw().min('now').required(),
    'order_expected_date': Joi.date().format(['DD/MM/YYYY', 'DD-MM-YYYY']).raw().greater(Joi.ref('order_date*')).less(Joi.ref('order_date*', { "adjust": value => { return { value } } })),
    'supplier_company_name*': Joi.string().regex(/^[+=#?@-].*/, { invert: true }).required().error(errors => {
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
    'order_description': Joi.string().regex(/^[+=#?@-].*/, { invert: true }).allow("").required(),
    'product*': Joi.string().regex(/^[+=#?@-].*/, { invert: true }).required().error(errors => {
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
    'product_description': Joi.string().regex(/^[+=#?@-].*/, { invert: true }).allow("").required().error(errors => {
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
    'product_unit*': Joi.string().regex(/^[+=#?@-].*/, { invert: true }).required().error(errors => {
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
    'link_purchase_order': Joi.string().regex(/^[+=#?@-].*/, { invert: true }).allow("").required().error(errors => {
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


// 12
const FlatknitterOrderValidator = Joi.object().keys({
    'purchase_order*': Joi.string().regex(/^[+=#?@-].*/, { invert: true }).required().error(errors => {
        errors.forEach(err => {
            switch (err.code) {
                case "string.pattern.invert.base":
                    err.message = "purchase_order* CANNOT START WITH + or = or # or @ or - or ?";
                    break;
                default:
                    break;
            }
        });
        return errors;
    }),
    'order_date*': Joi.date().format(['DD/MM/YYYY', 'DD-MM-YYYY']).raw().min('now').required(),
    'order_expected_date': Joi.date().format(['DD/MM/YYYY', 'DD-MM-YYYY']).raw().greater(Joi.ref('order_date*')),
    'supplier_company_name*': Joi.string().regex(/^[+=#?@-].*/, { invert: true }).required().error(errors => {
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
    'order_description': Joi.string().regex(/^[+=#?@-].*/, { invert: true }).allow("").required(),
    'product*': Joi.string().regex(/^[+=#?@-].*/, { invert: true }).required().error(errors => {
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
    'product_description': Joi.string().regex(/^[+=#?@-].*/, { invert: true }).allow("").required().error(errors => {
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
    'product_unit*': Joi.string().regex(/^[+=#?@-].*/, { invert: true }).required().error(errors => {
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
    'gpg*': Joi.number().required(),
    'blend_percentage*': Joi.number().required().min(1).max(100),
    'link_purchase_order': Joi.string().regex(/^[+=#?@-].*/, { invert: true }).allow("").required().error(errors => {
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

// 6
const BrandOrderValidator = Joi.object().keys({
    'purchase_order*': Joi.string().regex(/^[+=#?@-].*/, { invert: true }).required().error(errors => {
        errors.forEach(err => {
            switch (err.code) {
                case "string.pattern.invert.base":
                    err.message = "purchase_order* CANNOT START WITH + or = or # or @ or - or ?";
                    break;
                default:
                    break;
            }
        });
        return errors;
    }),
    'order_date*': Joi.date().format(['DD/MM/YYYY', 'DD-MM-YYYY']).raw().min('now').required(),
    'order_expected_date': Joi.date().format(['DD/MM/YYYY', 'DD-MM-YYYY']).raw().greater(Joi.ref('order_date*')),
    'supplier_company_name*': Joi.string().regex(/^[+=#?@-].*/, { invert: true }).required().error(errors => {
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
    'order_description': Joi.string().regex(/^[+=#?@-].*/, { invert: true }).allow("").required(),
    'product*': Joi.string().regex(/^[+=#?@-].*/, { invert: true }).required().error(errors => {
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
    'product_description': Joi.string().regex(/^[+=#?@-].*/, { invert: true }).allow("").required().error(errors => {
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
    'product_unit*': Joi.string().regex(/^[+=#?@-].*/, { invert: true }).required().error(errors => {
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
    'blend_percentage*': Joi.number().required().min(1).max(100)
}).options({ abortEarly: false })

// 9
// data = 'purchase_order*,supplier_type*,order_date*,order_expected_date,supplier_company_name*,order_description,product*,
// product_description,quantity*,unit*,blend_percentage*,link_purchase_order\n';
const IPOrderValidator = Joi.object().keys({
    'purchase_order*': Joi.string().regex(/^[+=#?@-].*/, { invert: true }).required().error(errors => {
        errors.forEach(err => {
            switch (err.code) {
                case "string.pattern.invert.base":
                    err.message = "purchase_order* CANNOT START WITH + or = or # or @ or - or ?";
                    break;
                default:
                    break;
            }
        });
        return errors;
    }),
    'supplier_type*': Joi.string().regex(/^[+=#?@-].*/, { invert: true }).required().error(errors => {
        errors.forEach(err => {
            switch (err.code) {
                case "string.pattern.invert.base":
                    err.message = "purchase_order* CANNOT START WITH + or = or # or @ or - or ?";
                    break;
                default:
                    break;
            }
        });
        return errors;
    }),
    'order_date*': Joi.date().format(['DD/MM/YYYY', 'DD-MM-YYYY']).raw().min('now').required(),
    'order_expected_date': Joi.date().format(['DD/MM/YYYY', 'DD-MM-YYYY']).raw().greater(Joi.ref('order_date*')),
    'supplier_company_name*': Joi.string().regex(/^[+=#?@-].*/, { invert: true }).required().error(errors => {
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
    'order_description': Joi.string().regex(/^[+=#?@-].*/, { invert: true }).allow("").required(),
    'product*': Joi.string().regex(/^[+=#?@-].*/, { invert: true }).required().error(errors => {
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
    'product_description': Joi.string().regex(/^[+=#?@-].*/, { invert: true }).allow("").required().error(errors => {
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
    'product_unit*': Joi.string().regex(/^[+=#?@-].*/, { invert: true }).required().error(errors => {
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
    'link_purchase_order': Joi.string().regex(/^[+=#?@-].*/, { invert: true }).allow("").required().error(errors => {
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


// 8,5,2,3,4,7
// 12
// 6
// 9


// 13	"Yarn Dyeing"

// 12	"Flatknitter"

// 1	"Birla Cellulose"

// 2	"Spinner"

// 11	"Forest"

// 4	"Finish Fabric Manufacturer"

// 3	"Grey Fabric Manufacturer"

// 6	"Brand"

// 5	"Garment Manufacturer"

// 9	"Integrated Player"

// 7	"Trader"

// 10	"Pulp"

// 8	"Buying House"
//  else if (this.props.owner === 'Order') {
//     if (this.props.role === 'Birla Cellulose') { TYPE_ID : 1
//         // birla
//         data = 'purchase_order*,order_date*,order_expected_date,supplier_company_name*,order_description,product*,product_description,quantity*,product_unit*,blend_percentage*,link_purchase_order\n';
//         data += 'Sample PO-100,20-02-2019,22-02-2019, Sample Supplier ,Sample description ,Sample Product, Sample Product description,100 ,kg/admt, 100, Sample Link Purchase Order,'
//     }
//     // Creating Order Template based on role
//     else if (this.props.role === 'Garment Manufacturer') { TYPE_ID : 5
//         data = 'purchase_order*,order_date*,order_expected_date,supplier_company_name*,order_description,product*,product_description,quantity*,product_unit*,mpg*,glm*,blend_percentage*,link_purchase_order\n';
//         data += 'Sample PO-100,20-02-2019,22-02-2019, Sample Supplier ,Sample description ,Sample Product, Sample Product description, 100 ,Meter/kg,10 , 10, 100, Sample Link Purchase Order,'
//     } else if (this.props.role === 'Flatknitter') { TYPE_ID : 12
//         data = 'purchase_order*,order_date*,order_expected_date,supplier_company_name*,order_description,product*,product_description,quantity*,product_unit*,gpg*,blend_percentage*,link_purchase_order\n';
//         data += 'Sample PO-100,20-02-2019,22-02-2019, Sample Supplier ,Sample description ,Sample Product, Sample Product description, 100 ,Metric Ton/kg,10 , 100,Sample Link Purchase Order ,'
//     } else if (this.props.role === 'Spinner') { TYPE_ID : 2
//         data = 'purchase_order*,order_date*,order_expected_date,supplier_company_name*,order_description,product*,product_description,quantity*,product_unit*,blend_percentage*,link_purchase_order\n';
//         data += 'Sample PO-100,20-02-2019,22-02-2019, Sample Supplier ,Sample description ,Sample Product, Sample Product description, 100, kg, 100, Sample Link Purchase Order ,'
//     } else if (this.props.role === 'Buying House') { TYPE_ID : 8
//         data = 'purchase_order*,order_date*,order_expected_date,supplier_company_name*,order_description,product*,product_description,quantity*,product_unit*,blend_percentage*,link_purchase_order\n';
//         data += 'Sample PO-100,20-02-2019,22-02-2019, Sample Supplier ,Sample description ,Sample Product, Sample Product description, 100,Pieces, 100, Sample Link Purchase Order,'
//     }
//     else if (this.props.role === 'Brand') { TYPE_ID : 6
//         data = 'purchase_order*,order_date*,order_expected_date,supplier_company_name*,order_description,product*,product_description,quantity*,product_unit*,blend_percentage*\n';
//         data += 'Sample PO-100,20-02-2019,22-02-2019, Sample Supplier ,Sample description ,Sample Product, Sample Product description,100 ,Pieces, 100,'

//     }
//     else if (this.props.role === 'Grey Fabric Manufacturer') { TYPE_ID : 3
//         data = 'purchase_order*,order_date*,order_expected_date,supplier_company_name*,order_description,product*,product_description,quantity*,product_unit*,blend_percentage*,link_purchase_order\n';
//         data += 'Sample PO-100,20-02-2019,22-02-2019, Sample Supplier ,Sample description ,Sample Product, Sample Product description,100 ,kg, 100, Sample Link Purchase Order,'

//     }
//     else if (this.props.role === 'Finish Fabric Manufacturer') { TYPE_ID : 4
//         data = 'purchase_order*,order_date*,order_expected_date,supplier_company_name*,order_description,product*,product_description,quantity*,product_unit*,blend_percentage*,link_purchase_order\n';
//         data += 'Sample PO-100,20-02-2019,22-02-2019, Sample Supplier ,Sample description ,Sample Product, Sample Product description,100 ,Meter/kg, 100, Sample Link Purchase Order,'

//     }
//     else if (this.props.role === 'Trader') { TYPE_ID : 7
//         data = 'purchase_order*,order_date*,order_expected_date,supplier_company_name*,order_description,product*,product_description,quantity*,product_unit*,blend_percentage*,link_purchase_order\n';
//         data += 'Sample PO-100,20-02-2019,22-02-2019, Sample Supplier ,Sample description ,Sample Product, Sample Product description,100 ,Meter/kg, 100, Sample Link Purchase Order,'

//     }
//     // else if (this.props.role === 'Integrated Player') { TYPE_ID : 9
//     //   data = 'purchase_order*,order_date*,order_expected_date,supplier_company_name*,order_description,product*,product_description,quantity*,unit*,blend_percentage*,link_purchase_order\n';
//     //   data += 'Sample PO-100,20-02-2019,22-02-2019, Sample Supplier ,Sample description ,Sample Product, Sample Product description,100 ,kg/Metric Ton/Meter, 100, Sample Link Purchase Order,'

//     // }

//     //  else if(this.props.role === 'Integrated Player') {
//     //   // birla
//     //   data = 'purchase_order*,supplier_type*,order_date*,order_expected_date,supplier_company_name*,order_description,product*,product_description,quantity*,unit*,blend_percentage*,link_purchase_order\n';
//     //   data += 'Sample PO-100,sample supplier,20-02-2019,22-02-2019, Sample Supplier ,Sample description ,Sample Product, Sample Product description,100 ,kg/Meter, 100, Sample Link Purchase Order,'
//     // }
//     else {
//         // birla
//         data = 'purchase_order*,order_date*,order_expected_date,supplier_company_name*,order_description,product*,product_description,quantity*,product_unit*,blend_percentage*,link_purchase_order\n';
//         data += 'Sample PO-100,20-02-2019,22-02-2019, Sample Supplier ,Sample description ,Sample Product, Sample Product description,100 ,kg, 100, Sample Link Purchase Order,'
//     }
// }

export default {
    FFMBuyingHouseGarmentSpinnerGFMTraderOrderValidator,
    FlatknitterOrderValidator,
    BrandOrderValidator,
    IPOrderValidator
}