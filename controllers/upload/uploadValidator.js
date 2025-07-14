import JoiBase from 'joi'
import JoiDate from '@joi/date'
const Joi = JoiBase.extend(JoiDate)
import { COMPANIES } from "../../helpers/commonStrings.js"




const ONE_YEAR = 365 * 24 * 60 * 60 * 1000
const TWO_YEAR = 2 * 365 * 24 * 60 * 60 * 1000

//4,8,5,2,3,7
const OrderValidator = Joi.object().keys({
    companyTypeId: Joi.number().required(),
    'Purchase Order Number*': Joi.string().regex(/[a-zA-Z0-9@,.:;{}\/&%()'"#*<>!$?+-_]$/, { invert: false }).max(300).trim().required().error(errors => {
        errors.forEach(err => {
            switch (err.code) {
                case "string.pattern.invert.base":
                    err.message = "Purchase Order Number CANNOT START WITH + or = or # or @ or - or ?";
                    break;
                    case "string.pattern.base":
                        err.message = "Purchase Order Number - Only A-Z, a-z, 0-9, _@,.:;{}()\/&%'#*<>!$?- are allowed";
                        break;
                    case "string.empty":
                        err.message = "Purchase Order Number is required";
                        break;
                    case "string.max":
                            err.message = "Purchase Order Number must be at most 300 characters";
                            break;
                default:
                    break;
            }
        });
        return errors;
    }),
    //'order_date*': Joi.date().format(['DD-MM-YYYY']).raw().min('01-02-2018').max(Date.now() + ONE_YEAR).required(),
    'Order Date*': Joi.date().format(['DD-MM-YYYY']).raw().min('02-01-2019').max(Date.now() + ONE_YEAR).required('required').error(errors => {
        errors.forEach(err => {
           
            switch (err.code) {
                case "date.format":
                    err.message = "Order Date must be in [DD-MM-YYYY] format";
                    break;
               
                case "date.min":
                        err.message = "Order Date must be greater than or equal to 01-01-2018";
                        break;
                default:
                    break;
            }
        });
        return errors;
    }),
    
    
    
    'Order Expected Date': Joi.date().allow("").format(['DD-MM-YYYY']).raw()
        .greater(Joi.ref('Order Date*'))
        .less(Joi.ref('Order Date*', { adjust: value => new Date(value).getTime() + TWO_YEAR })),

    'Supplier Company Name*': Joi.string().regex(/[a-zA-Z0-9@,.:;{}\/&%()'"#*<>!$?+-_]$/, { invert: false }).max(300).trim().required().error(errors => {
        errors.forEach(err => {
            switch (err.code) {
                case "string.pattern.invert.base":
                    err.message = "CANNOT START WITH + or = or # or @ or -";
                    break;
                    case "string.pattern.base":
                        err.message = "Supplier Company Name - Only A-Z, a-z, 0-9, _@,.:;{}()\/&%'#*<>!$?- are allowed";
                        break;
                    case "string.empty":
                        err.message = "Supplier Company Name is required";
                        break;
                    case "string.max":
                            err.message = "Supplier Company Name must be at most 300 characters";
                            break;
                default:
                    break;
            }
        });
        return errors;
    }),
    'supplier_company_type*': Joi.alternatives().conditional('companyTypeId',
        [
            {
                is: COMPANIES.INTEGRATED_PLAYER, then: Joi.string().regex(/^[+=#?@-].*/, { invert: true }).required().error(errors => {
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
            }
        ]),
    'Order Description': Joi.string().regex(/[a-zA-Z0-9@,.:;{}\/&%()'"#*<>!$?+-_]$/, { invert: false }).max(300).allow("").trim().required(),
    'Product Name*': Joi.string().regex(/[a-zA-Z0-9@,.:;{}\/&%()'"#*<>!$?+-_]$/, { invert: false }).max(300).required().error(errors => {
        errors.forEach(err => {
            switch (err.code) {
                case "string.pattern.invert.base":
                    err.message = "CANNOT START WITH + or = or # or @ or -";
                    break;
                    case "string.pattern.base":
                        err.message = "Product - Only A-Z, a-z, 0-9, _@,.:;{}()\/&%'#*<>!$?- are allowed";
                        break;
                    case "string.empty":
                        err.message = "Product is required";
                        break;
                    case "string.max":
                            err.message = "Product must be at most 300 characters";
                            break;
                default:
                    break;
            }
        });
        return errors;
    }),
    'Product Description': Joi.string().regex(/[a-zA-Z0-9@,.:;{}\/&%()'"#*<>!$?+-_]$/, { invert: false }).max(300).allow("").trim().required().error(errors => {
        errors.forEach(err => {
            switch (err.code) {
                case "string.pattern.invert.base":
                    err.message = "CANNOT START WITH + or = or # or @ or -";
                    break;
                    case "string.pattern.base":
                        err.message = "Product Description - Only A-Z, a-z, 0-9, _@,.:;{}()\/&%'#*<>!$?- are allowed";
                        break;
                    
                    case "string.max":
                            err.message = "Product Description must be at most 300 characters";
                            break;
                default:
                    break;
            }
        });
        return errors;
    }),
    'Product Quantity*': Joi.alternatives().conditional('companyTypeId',
        {
            // is: Joi.valid(COMPANIES.FINISH_FABRIC_MANUFACTURER, COMPANIES.BUYING_HOUSE, COMPANIES.GREIGE_FABRIC_MANUFACTURER, COMPANIES.SPINNER, COMPANIES.GARMENT_MANUFACTURER, COMPANIES.TRADER),
            // then: Joi.number().precision(3).required(),
            // otherwise: Joi.number().precision(0).required()
            is: Joi.valid(COMPANIES.BRAND),
            then: Joi.number().integer().positive().max(9999999999999).precision(2).required().error(errors => {
                errors.forEach(err => {               
           console.log('errorCode',err.code)
     
            switch (err.code) {                
                case "number.max":
                    err.message = "Product Quantity max upto 9999999999999";
                    break;
                case "number.positive":
                        err.message = "Product Quantity must be a positive number";
                        break;
                case "number.integer":
                            err.message = "Product Quantity must be a integer number";
                            break;
               
                   
                default:
                    break;
                   
            }
                });
            return errors;
        }),
            otherwise: Joi.number().min(1).max(9999999999999).required()
        }
        
    ),
    // 'product_unit*': Joi.alternatives().conditional('companyTypeId',
    //     {
    //         is: Joi.valid(COMPANIES.FINISH_FABRIC_MANUFACTURER, COMPANIES.BUYING_HOUSE, COMPANIES.GREIGE_FABRIC_MANUFACTURER, COMPANIES.SPINNER, COMPANIES.GARMENT_MANUFACTURER, COMPANIES.TRADER),
    //         then: Joi.string().valid("kg", "Meter").required(),
    //         otherwise: Joi.string().valid("Pieces").required()
    //     }
    // ),
    // 'gpg*': Joi.alternatives().conditional('companyTypeId', [
    //     { is: COMPANIES.FLATKNITTER, then: Joi.number().required() }
    // ]),
    // 'glm*': Joi.alternatives().conditional('companyTypeId', [
    //     { is: COMPANIES.GARMENT_MANUFACTURER, then: Joi.number().required().min(0.100).max(100.000).precision(3) }
    // ]),
    // 'mpg*': Joi.alternatives().conditional('companyTypeId', [
    //     { is: COMPANIES.GARMENT_MANUFACTURER, then: Joi.number().required().min(0.100).max(9.000).precision(3) }
    // ]),
    //'blend_percentage*': Joi.number().integer().required().min(1).max(100),
    'Blend % of Birla Fibre*': Joi.number().integer().min(1).max(100).required().error(errors => {
        errors.forEach(err => {
        
            switch (err.code) {
               
                
                case "string.empty":
                    err.message = "Blend Percentage is required";
                    break;
                    case "number.integer":
                        err.message = "Blend Percentage must be integer number";
                        break;
                        case "number.base":
                            err.message = "Blend Percentage must be a number";
                            break;
                            case "number.min":
                                err.message = "Blend Percentage must be greater than or equal to 1";
                                break;
                default:
                    break;
            }
        });
        return errors;
    }),
    'Buyer Purchase Order Number': Joi.alternatives().conditional('companyTypeId', 
        {
            is: Joi.valid(COMPANIES.FINISH_FABRIC_MANUFACTURER, COMPANIES.BUYING_HOUSE, COMPANIES.GREIGE_FABRIC_MANUFACTURER, COMPANIES.SPINNER, COMPANIES.GARMENT_MANUFACTURER, COMPANIES.TRADER, COMPANIES.BIRLA_CELLULOSE,COMPANIES.INTEGRATED_PLAYER),
            then: Joi.string().regex(/[a-zA-Z0-9@,.:;{}\/&%()'"#*<>!$?+-_]$/, { invert: false }).max(300).allow("").trim().required().error(errors => {
                errors.forEach(err => {
                    switch (err.code) {
                        case "string.pattern.invert.base":
                            err.message = "CANNOT START WITH + or = or # or @ or -";
                            break;
                            case "string.pattern.base":
                                err.message = "Link Purchase Order - Only A-Z, a-z, 0-9, _@,.:;{}()\/&%'#*<>!$?- are allowed";
                                break;
                            
                            case "string.max":
                                    err.message = "Link Purchase Order must be at most 300 characters";
                                    break;
                        default:
                            break;
                    }
                })
                return errors;
            }),
            otherwise: Joi.forbidden(),
        }
    ),
}).options({ abortEarly: false })

const ShipmentValidator = Joi.object().keys({
    companyTypeId: Joi.number().required(),
    'Buyer Name*': Joi.string().regex(/[a-zA-Z0-9@,.:;{}\/&%()'"#*<>!$?+-_]$/, { invert: false }).max(300).required().error(errors => {
        errors.forEach(err => {
            switch (err.code) {
                case "string.pattern.base":
                    err.message = "Buyer Name - Only A-Z, a-z, 0-9, _@,.:;{}()\/&%'#*<>!$?- are allowed";
                    break;
                case "string.empty":
                    err.message = "Buyer Name is required";
                    break;
                case "string.max":
                        err.message = "Buyer Name must be at most 300 characters";
                        break;
                default:
                    break;
            }
        });
        return errors;
    }),

    'Buyer Purchase Order Number': Joi.string().regex(/[a-zA-Z0-9@,.:;{}\/&%()'"#*<>!$?+-_]$/, { invert: false }).allow("").max(300).trim().required().error(errors => {
        errors.forEach(err => {
            
            switch (err.code) {
                
                case "string.pattern.invert.base":
                    err.message = "Buyer Purchase Order Number - Only A-Z, a-z, 0-9, _@,.:;{}()\/&%'#*<>!$?- are allowed";
                    break;
                case "string.pattern.base":
                        err.message = "Buyer Purchase Order Number - Only A-Z, a-z, 0-9, _@,.:;{}()\/&%'#*<>!$?- are allowed";
                        break;
                
                    case "string.max":
                        err.message = "Buyer Purchase Order Number must be at most 300 characters";
                        break;
                default:
                    break;
            }
        });
        return errors; 
    }),

    'Shipment Description': Joi.string().regex(/[a-zA-Z0-9@,.:;{}\/&%()'"#*<>!$?+-_]$/, { invert: false }).max(300).allow("").required().error(errors => {
        errors.forEach(err => {
            
            switch (err.code) {
                
                case "string.pattern.invert.base":
                    err.message = "Shipment Description - Only A-Z, a-z, 0-9, _@,.:;{}()\/&%'#*<>!$?- are allowed";
                    break;
                case "string.pattern.base":
                        err.message = "Shipment Description - Only A-Z, a-z, 0-9, _@,.:;{}()\/&%'#*<>!$?- are allowed";
                        break;
                
                    case "string.max":
                        err.message = "Shipment Description must be at most 300 characters";
                        break;
                default:
                    break;
            }
        });
        return errors; 
    }),

    'Invoice Number*': Joi.string().regex(/[a-zA-Z0-9@,.:;{}\/&%()'"#*<>!$?+-_]$/, { invert: false }).max(200).trim().required().error(errors => {
        errors.forEach(err => {
            
            switch (err.code) {
                
                case "string.pattern.invert.base":
                    err.message = "Invoice number - Only A-Z, a-z, 0-9, _@,.:;{}()\/&%'#*<>!$?- are allowed";
                    break;
                case "string.pattern.base":
                        err.message = "Invoice number - Only A-Z, a-z, 0-9, _@,.:;{}()\/&%'#*<>!$?- are allowed";
                        break;
                case "string.empty":
                    err.message = "Invoice number is required";
                    break;
                    case "string.max":
                        err.message = "Invoice number must be at most 300 characters";
                        break;
                default:
                    break;
            }
        });
        return errors; 
    }),
    'Invoice Date*\n(DD-MM-YYYY)': Joi.date().format(['DD-MM-YYYY']).raw().min('01-01-2019').max(Date.now() + ONE_YEAR).required('required').error(errors => {
        errors.forEach(err => {
            console.log('Invoice Date',err.code)
            switch (err.code) {
                case "date.format":
                    err.message = "Invoice Date must be in [DD-MM-YYYY] format";
                    break;
               
                case "date.min":
                        err.message = "Invoice Date must be greater than or equal to 01-01-2019";
                        break;
                default:
                    break;
            }
        });
        return errors;
    }),

    'Transport Mode': Joi.string().regex(/[a-zA-Z0-9!@&]$/, { invert: false }).valid("Rail Transport", "Road Transport", "Air Transport", "Ship Transport").allow("").max(20).required().error(errors => {
        errors.forEach(err => {
            switch (err.code) {
                case "string.pattern.base":
                    err.message = "Transport Mode - Only A-Z, a-z, 0-9, _@,.:;{}()\/&%'#*<>!$?- are allowed";
                    break;
               
                case "string.max":
                        err.message = "Transport Mode must be at most 20 characters";
                        break;
                default:
                    break;
            }
        });
        return errors;
    }),

// COMMENTED PROCESS SELECTION AS PER THE MASS BALANCING DISCUSSION WITH GRASIM ON 25TH SEP 2024
    // 'Process Selection*': Joi.alternatives().conditional('companyTypeId',
    //     {
    //         is: Joi.valid(COMPANIES.INTEGRATED_PLAYER,COMPANIES.GARMENT_MANUFACTURER),
    //         then: Joi.string().valid("Garment Maker", "Finished Fabric Manufacturing", "Greige Fabric Manufacturing","Spinning").required().error(errors => {
    //             errors.forEach(err => {               
          
     
    //         switch (err.code) {                
    //             case "any.only":
    //                 err.message = "Process Selection must be one of [Garment maker, Finished fabric manufacturing, Greige fabric manufacturing, Spinning]";
    //                 break;
                                  
    //             default:
    //                 break;
                   
    //         }
    //             });
    //         return errors;
    //     }),
    //     otherwise: Joi.forbidden()
    //     }
    // ), 
           
     
    'Product Name*': Joi.string().regex(/[a-zA-Z0-9@,.:;{}\/&%()'"#*<>!$?+-_]$/, { invert: false }).max(300).trim().required().error(errors => {
        errors.forEach(err => {
            switch (err.code) {
                case "string.pattern.invert.base":
                    err.message = "Product Name - Only A-Z, a-z, 0-9, _@,.:;{}()\/&%'#*<>!$?- are allowed";
                    break;
                case "string.pattern.base":
                        err.message = "Product Name - Only A-Z, a-z, 0-9, _@,.:;{}()\/&%'#*<>!$?- are allowed";
                        break;
                case "string.empty":
                    err.message = "Product Name is required";
                    break;
                    case "string.max":
                        err.message = "Product Name must be at most 300 characters";
                        break;
                default:
                    break;
            }
        });
        return errors;
    }),
    'Product Description': Joi.string().regex(/[a-zA-Z0-9@,.:;{}\/&%()'"#*<>!$?+-_]$/, { invert: false }).allow("").max(300).required().error(errors => {
        errors.forEach(err => {
            switch (err.code) {
                case "string.pattern.invert.base":
                    err.message = "Product Description - Only A-Z, a-z, 0-9, _@,.:;{}()\/&%'#*<>!$?- are allowed";
                    break;
                case "string.pattern.base":
                        err.message = "Product Description - Only A-Z, a-z, 0-9, _@,.:;{}()\/&%'#*<>!$?- are allowed";
                        break;
                
                case "string.max":
                        err.message = "Product Description must be at most 300 characters";
                        break;
                default:
                    break;
            }
        });
        return errors;
    }),
    'Product Quantity*': Joi.alternatives().conditional('companyTypeId',
        {
            is: Joi.valid(COMPANIES.FINISH_FABRIC_MANUFACTURER, COMPANIES.GREIGE_FABRIC_MANUFACTURER, COMPANIES.SPINNER, COMPANIES.TRADER, COMPANIES.BIRLA_CELLULOSE, COMPANIES.INTEGRATED_PLAYER, COMPANIES.PULP),
            then: Joi.number().positive().max(99999999999999).precision(2).required().error(errors => {
                errors.forEach(err => {               
           
     
            switch (err.code) {                
                case "number.max":
                    err.message = "Product Quantity max upto 9999999999999";
                    break;
                case "number.positive":
                        err.message = "Product Quantity must be a positive number";
                        break;
                case "number.precision":
                            err.message = "Product Quantity up to 2 decimal places";
                            break;
                   
                default:
                    break;
                   
            }
                });
            return errors;
        }),
            otherwise: Joi.number().integer().min(1).max(9999999999999).required()
        }
    ), 

    'Meters Per Garment (MPG)*': Joi.alternatives().conditional('companyTypeId',
        {
            is: Joi.valid(COMPANIES.GARMENT_MANUFACTURER, COMPANIES.BUYING_HOUSE),
            then: Joi.number().precision(2).min(0.1).max(9).required().error(errors => {
                errors.forEach(err => {           
           
     
            switch (err.code) {                
                case "number.max":
                    err.message = "Meters Per Garment (MPG) max upto 10";
                    break;
                case "number.positive":
                        err.message = "Meters Per Garment (MPG) must be positive";
                        break;
                case "number.precision":
                            err.message = "Meters Per Garment (MPG) up to 2 decimal places";
                            break;
                            case "number.min":
                                err.message = "Meters Per Garment (MPG) must be greater than or equal to 1";
                                break;
                   
                default:
                    break;
                   
            }
                });
            return errors;
        }),
            otherwise: Joi.forbidden()
           
        }
    ), 

    'Meters Per Garment (MPG)': Joi.alternatives().conditional('companyTypeId',
        {
            is: Joi.valid(COMPANIES.INTEGRATED_PLAYER),
            then: Joi.number().min(0.1).max(10).precision(2).allow("").required().error(errors => {
                errors.forEach(err => {           
           
     
            switch (err.code) {                
                case "number.max":
                    err.message = "Meters Per Garment (MPG) max upto 10";
                    break;
                case "number.positive":
                        err.message = "Meters Per Garment (MPG) must be positive";
                        break;
                case "number.precision":
                            err.message = "Meters Per Garment (MPG) up to 2 decimal places";
                            break;
                            case "number.min":
                                err.message = "Meters Per Garment (MPG) must be greater than or equal to 1";
                                break;
                   
                default:
                    break;
                   
            }
                });
            return errors;
        }),
            otherwise: Joi.forbidden()
           
        }
    ), 

    'Grams Per Linear Meter (GLM)*': Joi.alternatives().conditional('companyTypeId',
        {
            is: Joi.valid(COMPANIES.GARMENT_MANUFACTURER, COMPANIES.BUYING_HOUSE),
            then: Joi.number().integer().min(1).max(1000).required().error(errors => {
                errors.forEach(err => {               
           
     
            switch (err.code) {                
                case "number.max":
                    err.message = "Grams Per Linear Meter (GLM) max upto 500";
                    break;
                case "number.positive":
                        err.message = "Grams Per Linear Meter (GLM) must be positive";
                        break;
                case "number.precision":
                            err.message = "Grams Per Linear Meter (GLM) up to 3 decimal places";
                            break;
                case "number.min":
                            err.message = "Grams Per Linear Meter (GLM) must be greater than or equal to 1";
                            break;           
                   
                default:
                    break;
                   
            }
                });
            return errors;
        }),
            otherwise: Joi.forbidden()
        }
    ), 

    'Grams Per Linear Meter (GLM)': Joi.alternatives().conditional('companyTypeId',
        {
            is: Joi.valid(COMPANIES.INTEGRATED_PLAYER),
            then: Joi.number().integer().min(1).max(1000).allow("").required().error(errors => {
                errors.forEach(err => {               
           
     
            switch (err.code) {                
                case "number.max":
                    err.message = "Grams Per Linear Meter (GLM) max upto 500";
                    break;
                case "number.positive":
                        err.message = "Grams Per Linear Meter (GLM) must be positive";
                        break;
                case "number.precision":
                            err.message = "Grams Per Linear Meter (GLM) up to 3 decimal places";
                            break;
                   
                default:
                    break;
                   
            }
                });
            return errors;
        }),
            otherwise: Joi.forbidden()
        }
    ), 

    'Grams Per Square Meter (GSM)*': Joi.alternatives().conditional('companyTypeId',
        {
            is: Joi.valid(COMPANIES.FINISH_FABRIC_MANUFACTURER,  COMPANIES.GREIGE_FABRIC_MANUFACTURER),
            then: Joi.number().integer().min(1).max(1000).required().error(errors => {
                errors.forEach(err => {               
           
     
            switch (err.code) {                
                case "number.max":
                    err.message = "Grams Per Square Meter (GSM) max upto 1000";
                    break;
                case "number.positive":
                        err.message = "Grams Per Square Meter (GSM) must be positive";
                        break;
                case "number.precision":
                            err.message = "Grams Per Square Meter (GSM) up to 3 decimal places";
                            break;
                            case "number.min":
                                err.message = "Grams Per Square Meter (GSM) must be greater than or equal to 1";
                                break;
                   
                default:
                    break;
                   
            }
                });
            return errors;
        }),
            otherwise: Joi.forbidden()
            
        }
    ), 

    'Grams Per Square Meter (GSM)': Joi.alternatives().conditional('companyTypeId',
        {
            is: Joi.valid(COMPANIES.GARMENT_MANUFACTURER, COMPANIES.INTEGRATED_PLAYER, COMPANIES.TRADER),
            then: Joi.number().integer().min(1).max(1000).allow("").required().error(errors => {
                errors.forEach(err => {               
           
     
            switch (err.code) {                
                case "number.max":
                    err.message = "Grams Per Square Meter (GSM) max upto 1000";
                    break;
                case "number.positive":
                        err.message = "Grams Per Square Meter (GSM) must be positive";
                        break;
                case "number.precision":
                            err.message = "Grams Per Square Meter (GSM) up to 2 decimal places";
                            break;
                   
                default:
                    break;
                   
            }
                });
            return errors;
        }),
            otherwise: Joi.forbidden()
            
        }
    ), 

    // 'Fabric Width (in inches)*': Joi.alternatives().conditional('companyTypeId',
    //     {
    //         is: Joi.valid(COMPANIES.FINISH_FABRIC_MANUFACTURER, COMPANIES.GREIGE_FABRIC_MANUFACTURER),
    //         then: Joi.number().integer().min(1).max(100).required().error(errors => {
    //             errors.forEach(err => {               
           
     
    //         switch (err.code) {                
    //             case "number.max":
    //                 err.message = "Fabric Width (in inches) max upto 100";
    //                 break;
    //             case "number.positive":
    //                     err.message = "Fabric Width (in inches) must be positive";
    //                     break;
    //             case "number.precision":
    //                         err.message = "Fabric Width (in inches) up to 2 decimal places";
    //                         break;

    //                         case "number.min":
    //                             err.message = "Fabric Width (in inches) must be greater than or equal to 1";
    //                             break;
                   
    //             default:
    //                 break;
                   
    //         }
    //             });
    //         return errors;
    //     }),
    //         otherwise: Joi.forbidden()
            
    //     }
    // ),
    
    'Fabric Width (in inches)': Joi.alternatives().conditional('companyTypeId',
        {
            is: Joi.valid(COMPANIES.GARMENT_MANUFACTURER, COMPANIES.FINISH_FABRIC_MANUFACTURER, COMPANIES.GREIGE_FABRIC_MANUFACTURER, COMPANIES.INTEGRATED_PLAYER, COMPANIES.TRADER),
            then: Joi.number().integer().min(1).max(500).allow("").required().error(errors => {
                errors.forEach(err => {               
           
     
            switch (err.code) {                
                case "number.max":
                    err.message = "Fabric Width (in inches) max upto 500";
                    break;
                case "number.positive":
                        err.message = "Fabric Width (in inches) must be positive";
                        break;
                case "number.precision":
                            err.message = "Fabric Width (in inches) up to 2 decimal places";
                            break;
                   
                default:
                    break;
                   
            }
                });
            return errors;
        }),
            otherwise: Joi.forbidden()
            
        }
    ), 

    // 'Ends Per Inch (EPI)*': Joi.alternatives().conditional('companyTypeId',
    //     {
    //         is: Joi.valid(COMPANIES.FINISH_FABRIC_MANUFACTURER, COMPANIES.GREIGE_FABRIC_MANUFACTURER),
    //         then: Joi.number().integer().min(1).max(200).required().error(errors => {
    //             errors.forEach(err => {               
           
     
    //         switch (err.code) {                
    //             case "number.max":
    //                 err.message = "Ends Per Inch (EPI) max upto 200";
    //                 break;
    //             case "number.positive":
    //                     err.message = "Ends Per Inch (EPI) must be positive";
    //                     break;
    //                     case "number.min":
    //                         err.message = "Ends Per Inch (EPI) must be greater than or equal to 1";
    //                         break;
                
                   
    //             default:
    //                 break;
                   
    //         }
    //             });
    //         return errors;
    //     }),
    //         otherwise: Joi.forbidden()
            
    //     }
    // ),    

    'Ends Per Inch (EPI)': Joi.alternatives().conditional('companyTypeId',
        {
            is: Joi.valid(COMPANIES.GARMENT_MANUFACTURER, COMPANIES.FINISH_FABRIC_MANUFACTURER, COMPANIES.GREIGE_FABRIC_MANUFACTURER, COMPANIES.INTEGRATED_PLAYER, COMPANIES.TRADER),
            then: Joi.number().integer().min(1).max(200).allow("").required().error(errors => {
                errors.forEach(err => {               
           
     
            switch (err.code) {                
                case "number.max":
                    err.message = "Ends Per Inch (EPI) max upto 200";
                    break;
                case "number.positive":
                        err.message = "Ends Per Inch (EPI) must be positive";
                        break;
                        case "number.min":
                            err.message = "Ends Per Inch (EPI) must be greater than or equal to 1";
                            break;
               
                   
                default:
                    break;
                   
            }
                });
            return errors;
        }),
            otherwise: Joi.forbidden()
            
        }
    ),    

    // 'Picks Per Inch (PPI)*': Joi.alternatives().conditional('companyTypeId',
    //     {
    //         is: Joi.valid(COMPANIES.FINISH_FABRIC_MANUFACTURER, COMPANIES.GREIGE_FABRIC_MANUFACTURER),
    //         then: Joi.number().integer().min(1).max(200).required().error(errors => {
    //             errors.forEach(err => {               
           
     
    //         switch (err.code) {                
    //             case "number.max":
    //                 err.message = "Picks Per Inch (PPI) max upto 200";
    //                 break;
    //             case "number.positive":
    //                     err.message = "Picks Per Inch (PPI) must be positive";
    //                     break;
    //                     case "number.min":
    //                         err.message = "Picks Per Inch (PPI) must be greater than or equal to 1";
    //                         break;
                                   
    //             default:
    //                 break;
                   
    //         }
    //             });
    //         return errors;
    //     }),
    //         otherwise: Joi.forbidden()
            
    //     }
    // ), 

    'Picks Per Inch (PPI)': Joi.alternatives().conditional('companyTypeId',
        {
            is: Joi.valid(COMPANIES.GARMENT_MANUFACTURER, COMPANIES.FINISH_FABRIC_MANUFACTURER, COMPANIES.GREIGE_FABRIC_MANUFACTURER, COMPANIES.INTEGRATED_PLAYER, COMPANIES.TRADER),
            then: Joi.number().integer().min(1).max(200).allow("").required().error(errors => {
                errors.forEach(err => {               
           
     
            switch (err.code) {                
                case "number.max":
                    err.message = "Picks Per Inch (PPI) max upto 200";
                    break;
                case "number.positive":
                        err.message = "Picks Per Inch (PPI) must be positive";
                        break;
                        case "number.min":
                            err.message = "Picks Per Inch (PPI) must be greater than or equal to 1";
                            break;
                                   
                default:
                    break;
                   
            }
                });
            return errors;
        }),
            otherwise: Joi.forbidden()
            
        }
    ), 
   // PROCESS LOSS FIELD VALIDATION STARTS
    'Process Loss Garment Maker (%)*': Joi.alternatives().conditional('companyTypeId',
        {
            is: Joi.valid(COMPANIES.GARMENT_MANUFACTURER),
            then: Joi.number().min(0).max(25).required().error(errors => {
                errors.forEach(err => {           
                    switch (err.code) {                
                        case "number.max":
                            err.message = "Process Loss Garment Maker (%)* max upto 25";
                            break;
                        case "number.positive":
                                err.message = "Process Loss Garment Maker (%)* must be positive";
                                break;
                        case "number.min":
                                err.message = "Process Loss Garment Maker (%)* must be greater than or equal to 0";
                                break;
                        default:
                            break;
                           
                    }
                        });
            return errors;
        }),
            otherwise: Joi.forbidden()  
        }
    ),

    'Process Loss Garment Maker (%)': Joi.alternatives().conditional('companyTypeId',
        {
            is: Joi.valid(COMPANIES.INTEGRATED_PLAYER),
            then: Joi.number().min(0).max(25).allow("").error(errors => {
                errors.forEach(err => {           
            switch (err.code) {                
                case "number.max":
                    err.message = "Process Loss Garment Maker (%) max upto 25";
                    break;
                case "number.positive":
                        err.message = "Process Loss Garment Maker (%) must be positive";
                        break;
                case "number.min":
                        err.message = "Process Loss Garment Maker (%) must be greater than or equal to 0";
                        break;
                default:
                    break;
                   
            }
                });
            return errors;
        }),
            otherwise: Joi.forbidden()
           
        }
    ),

    'Process Loss Finished Fabric Manufacturer (%)': Joi.alternatives().conditional('companyTypeId',
        {
            is: Joi.valid(COMPANIES.GARMENT_MANUFACTURER, COMPANIES.INTEGRATED_PLAYER),
            then: Joi.number().min(0).max(25).allow("").error(errors => {
                errors.forEach(err => {           
            switch (err.code) {                
                case "number.max":
                    err.message = "Process Loss Finished Fabric Manufacturer (%) max upto 25";
                    break;
                case "number.positive":
                        err.message = "Process Loss Finished Fabric Manufacturer (%) must be positive";
                        break;
                case "number.min":
                        err.message = "Process Loss Finished Fabric Manufacturer (%) must be greater than or equal to 0";
                        break;
                default:
                    break;
                   
            }
                });
            return errors;
        }),
            otherwise: Joi.forbidden()
           
        }
    ),

    'Process Loss Greige Fabric Manufacturer (%)': Joi.alternatives().conditional('companyTypeId',
        {
            is: Joi.valid(COMPANIES.INTEGRATED_PLAYER),
            then: Joi.number().min(0).max(25).allow("").error(errors => {
                errors.forEach(err => {           
            switch (err.code) {                
                case "number.max":
                    err.message = "Process Loss Greige Fabric Manufacturer (%) max upto 25";
                    break;
                case "number.positive":
                        err.message = "Process Loss Greige Fabric Manufacturer (%) must be positive";
                        break;
                case "number.min":
                        err.message = "Process Loss Greige Fabric Manufacturer (%) must be greater than or equal to 0";
                        break;
                default:
                    break;
                   
            }
                });
            return errors;
        }),
            otherwise: Joi.forbidden()
           
        }
    ),

    'Process Loss Spinning (%)': Joi.alternatives().conditional('companyTypeId',
        {
            is: Joi.valid(COMPANIES.INTEGRATED_PLAYER),
            then: Joi.number().min(0).max(25).allow("").error(errors => {
                errors.forEach(err => {           
            switch (err.code) {                
                case "number.max":
                    err.message = "Process Loss Spinning (%) max upto 25";
                    break;
                case "number.positive":
                        err.message = "Process Loss Spinning (%) must be positive";
                        break;
                case "number.min":
                        err.message = "Process Loss Spinning (%) must be greater than or equal to 0";
                        break;
                default:
                    break;
                   
            }
                });
            return errors;
        }),
            otherwise: Joi.forbidden()
           
        }
    ),

    'Process Loss (%)*': Joi.alternatives().conditional('companyTypeId',
        {
            is: Joi.valid(COMPANIES.FINISH_FABRIC_MANUFACTURER, COMPANIES.GREIGE_FABRIC_MANUFACTURER, COMPANIES.SPINNER),
            then: Joi.number().min(0).max(25).required().error(errors => {
                errors.forEach(err => {           
                    switch (err.code) {                
                        case "number.max":
                            err.message = "Process Loss (%)* max upto 25";
                            break;
                        case "number.positive":
                                err.message = "Process Loss (%)* must be positive";
                                break;
                        case "number.min":
                                err.message = "Process Loss (%)* must be greater than or equal to 0";
                                break;
                        default:
                            break;
                           
                    }
                        });
            return errors;
        }),
            otherwise: Joi.forbidden()  
        }
    ),
// PROCESS LOSS FIELD VALIDATION ENDS
    'supplier_company_type*': Joi.alternatives().conditional('companyTypeId',
        [
            {
                is: COMPANIES.INTEGRATED_PLAYER, then: Joi.string().regex(/[a-zA-Z0-9@,.:;{}\/&%()'"#*<>!$?+-_]$/, { invert: false }).max(200).trim().required().error(errors => {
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
            }
        ]),
    
    
    //'buyer_order_number': Joi.string().regex(/^[+=#?@-].*/, { invert: true }).allow("").required(),
    'Product Lot Number': Joi.string().regex(/[a-zA-Z0-9@,.:;{}\/&%()'"#*<>!$?+-_]$/, { invert: false }).allow("").max(50).trim().required().error(errors => {
        errors.forEach(err => {
            switch (err.code) {
                case "string.pattern.base":
                    err.message = "Product Lot Number - Only A-Z, a-z, 0-9, _@,.:;{}()\/&%'#*<>!$?- are allowed";
                    break;
                case "string.empty":
                    err.message = "Product Lot Number is required";
                    break;
                case "string.max":
                        err.message = "Product Lot Number must be at most 50 characters";
                        break;
                default:
                    break;
            }
        });
        return errors;
    }),

    //'Blend % of Birla Fibre*': Joi.number().integer().min(1).max(100).required(),

    'Blend % of Birla Fibre*':  Joi.alternatives().conditional('companyTypeId',
        {
            is: Joi.valid(COMPANIES.FINISH_FABRIC_MANUFACTURER, COMPANIES.BUYING_HOUSE, COMPANIES.GREIGE_FABRIC_MANUFACTURER, COMPANIES.SPINNER, COMPANIES.GARMENT_MANUFACTURER, COMPANIES.TRADER, COMPANIES.INTEGRATED_PLAYER),
            then:Joi.number().integer().min(1).max(100).required().error(errors => {
        errors.forEach(err => {
          
            switch (err.code) {
               
                
                case "string.empty":
                    err.message = "Blend % of Birla Fibre is required";
                    break;
                    case "number.integer":
                        err.message = "Blend % of Birla Fibre must be integer number";
                        break;
                        case "number.base":
                            err.message = "Blend % of Birla Fibre must be a number";
                            break;
                            case "number.min":
                                err.message = "Blend % of Birla Fibre must be greater than or equal to 1";
                                break;
                default:
                    break;
            }
        });
        return errors;
    }),
    otherwise: Joi.forbidden(),
}
    ),

   

    'Supplier Name*':  Joi.alternatives().conditional('companyTypeId',
    {
        is: Joi.valid(COMPANIES.FINISH_FABRIC_MANUFACTURER, COMPANIES.BUYING_HOUSE, COMPANIES.GREIGE_FABRIC_MANUFACTURER, COMPANIES.SPINNER, COMPANIES.GARMENT_MANUFACTURER, COMPANIES.TRADER, COMPANIES.INTEGRATED_PLAYER),
        then: Joi.string().regex(/[a-zA-Z0-9@,.:;{}\/&%()'"#*<>!$?+-_]$/, { invert: false }).max(300).trim().required().error(errors => {
        errors.forEach(err => {
            switch (err.code) {
                case "string.pattern.invert.base":
                    err.message = "Supplier Name - Only A-Z, a-z, 0-9, _@,.:;{}()\/&%'#*<>!$?- are allowed";
                    break;
                case "string.pattern.base":
                        err.message = "Supplier Name - Only A-Z, a-z, 0-9, _@,.:;{}()\/&%'#*<>!$?- are allowed";
                        break;
                case "string.empty":
                    err.message = "Supplier Name is required";
                    break;
                    case "string.max":
                        err.message = "Supplier Name must be at most 300 characters";
                        break;
                default:
                    break;
            }
        });
        return errors;
    }),
    otherwise: Joi.forbidden(),
}
    ),

    'Supplier Name':  Joi.alternatives().conditional('companyTypeId',
        {
            is: Joi.valid(COMPANIES.BIRLA_CELLULOSE),
            then: Joi.string().regex(/[a-zA-Z0-9@,.:;{}\/&%()'"#*<>!$?+-_]$/, { invert: false }).max(300).allow("").trim().required().error(errors => {
            errors.forEach(err => {
                switch (err.code) {
                    case "string.pattern.invert.base":
                        err.message = "Supplier Name - Only A-Z, a-z, 0-9, _@,.:;{}()\/&%'#*<>!$?- are allowed";
                        break;
                    case "string.pattern.base":
                            err.message = "Supplier Name - Only A-Z, a-z, 0-9, _@,.:;{}()\/&%'#*<>!$?- are allowed";
                            break;
                    case "string.empty":
                        err.message = "Supplier Name is required";
                        break;
                        case "string.max":
                            err.message = "Supplier Name must be at most 300 characters";
                            break;
                    default:
                        break;
                }
            });
            return errors;
        }),
        otherwise: Joi.forbidden(),
    }
    ),

    'Supplier Invoice Number*': Joi.alternatives().conditional('companyTypeId',
    {
        is: Joi.valid(COMPANIES.FINISH_FABRIC_MANUFACTURER, COMPANIES.BUYING_HOUSE, COMPANIES.GREIGE_FABRIC_MANUFACTURER, COMPANIES.SPINNER, COMPANIES.GARMENT_MANUFACTURER, COMPANIES.TRADER, COMPANIES.INTEGRATED_PLAYER),
        then: Joi.string().regex(/[a-zA-Z0-9@,.:;{}\/&%()'"#*<>!$?+-_]$/, { invert: false }).max(300).trim().required().error(errors => {
        errors.forEach(err => {
               
                    switch (err.code) {
                        case "string.pattern.invert.base":
                            err.message = "Supplier Invoice Number - Only A-Z, a-z, 0-9, _@,.:;{}()\/&%'#*<>!$?- are allowed";
                            break;
                        case "string.pattern.base":
                                err.message = "Supplier Invoice Number - Only A-Z, a-z, 0-9, _@,.:;{}()\/&%'#*<>!$?- are allowed";
                                break;
                        case "string.empty":
                            err.message = "Supplier Invoice Number is required";
                            break;
                            case "string.max":
                                err.message = "Supplier Invoice Number must be at most 300 characters";
                                break;
                        default:
                            break;
                    }
                })
                return errors;
          
        }),
        otherwise: Joi.forbidden(),
    }
    ),

    'Supplier Invoice Number': Joi.alternatives().conditional('companyTypeId',
        {
            is: Joi.valid(COMPANIES.BIRLA_CELLULOSE),
            then: Joi.string().regex(/[a-zA-Z0-9@,.:;{}\/&%()'"#*<>!$?+-_]$/, { invert: false }).max(300).allow("").trim().required().error(errors => {
            errors.forEach(err => {
                   
                        switch (err.code) {
                            case "string.pattern.invert.base":
                                err.message = "Supplier Invoice Number - Only A-Z, a-z, 0-9, _@,.:;{}()\/&%'#*<>!$?- are allowed";
                                break;
                            case "string.pattern.base":
                                    err.message = "Supplier Invoice Number - Only A-Z, a-z, 0-9, _@,.:;{}()\/&%'#*<>!$?- are allowed";
                                    break;
                            case "string.empty":
                                err.message = "Supplier Invoice Number is required";
                                break;
                                case "string.max":
                                    err.message = "Supplier Invoice Number must be at most 300 characters";
                                    break;
                            default:
                                break;
                        }
                    })
                    return errors;
              
            }),
            otherwise: Joi.forbidden(),
        }
        ),
    

    'Consumed Product Name*':  Joi.alternatives().conditional('companyTypeId',
    {
        is: Joi.valid(COMPANIES.FINISH_FABRIC_MANUFACTURER, COMPANIES.BUYING_HOUSE, COMPANIES.GREIGE_FABRIC_MANUFACTURER, COMPANIES.SPINNER, COMPANIES.GARMENT_MANUFACTURER, COMPANIES.TRADER, COMPANIES.INTEGRATED_PLAYER),
        then:Joi.string().regex(/[a-zA-Z0-9@,.:;{}\/&%()'"#*<>!$?+-_]$/, { invert: false }).max(300).trim().required().error(errors => {
        errors.forEach(err => {
            switch (err.code) {
                case "string.pattern.invert.base":
                            err.message = "Consumed Product Name - Only A-Z, a-z, 0-9, _@,.:;{}()\/&%'#*<>!$?- are allowed";
                            break;
                        case "string.pattern.base":
                                err.message = "Consumed Product Name - Only A-Z, a-z, 0-9, _@,.:;{}()\/&%'#*<>!$?- are allowed";
                                break;
                        case "string.empty":
                            err.message = "Consumed Product Name is required";
                            break;
                            case "string.max":
                                err.message = "Consumed Product Name must be at most 300 characters";
                                break;
                        default:
                            break;
            }
        });
        return errors;
    }),
    otherwise: Joi.forbidden(),
}
),

'Consumed Product Name':  Joi.alternatives().conditional('companyTypeId',
    {
        is: Joi.valid(COMPANIES.BIRLA_CELLULOSE),
        then:Joi.string().regex(/[a-zA-Z0-9@,.:;{}\/&%()'"#*<>!$?+-_]$/, { invert: false }).max(300).allow("").trim().required().error(errors => {
        errors.forEach(err => {
            switch (err.code) {
                case "string.pattern.invert.base":
                            err.message = "Consumed Product Name - Only A-Z, a-z, 0-9, _@,.:;{}()\/&%'#*<>!$?- are allowed";
                            break;
                        case "string.pattern.base":
                                err.message = "Consumed Product Name - Only A-Z, a-z, 0-9, _@,.:;{}()\/&%'#*<>!$?- are allowed";
                                break;
                        case "string.empty":
                            err.message = "Consumed Product Name is required";
                            break;
                            case "string.max":
                                err.message = "Consumed Product Name must be at most 300 characters";
                                break;
                        default:
                            break;
            }
        });
        return errors;
    }),
    otherwise: Joi.forbidden(),
}
),


    'Consumed Quantity*': Joi.alternatives().conditional('companyTypeId',
        {
            is: Joi.valid(COMPANIES.FINISH_FABRIC_MANUFACTURER, COMPANIES.BUYING_HOUSE, COMPANIES.GREIGE_FABRIC_MANUFACTURER, COMPANIES.SPINNER, COMPANIES.TRADER,COMPANIES.GARMENT_MANUFACTURER, COMPANIES.INTEGRATED_PLAYER),
            then: Joi.number().positive().precision(2).required(),
            otherwise: Joi.forbidden(),
        }
    ), 

    'Consumed Quantity': Joi.alternatives().conditional('companyTypeId',
        {
            is: Joi.valid(COMPANIES.BIRLA_CELLULOSE),
            then: Joi.number().positive().allow("").precision(2).required(),
            otherwise: Joi.forbidden(),
        }
    ), 


   
    //'seller_unit': Joi.string().regex(/^[+=#?@-].*/, { invert: true }).allow("").required(),
    //'buyer_unit': Joi.string().regex(/^[+=#?@-].*/, { invert: true }).allow("").required(),
    
    
    
 
}).options({ abortEarly: false })


const ProductValidator = Joi.object().keys({
    companyTypeId: Joi.number().required(),

    
    'product_name*': Joi.string().regex(/^[A-Za-z0-9_@,.:;{}\/&%()'"#*<>!$?\s+\n-]+$/, { invert: false }).max(100).required().invalid('<', '>', '{', '}').error(errors => {
        errors.forEach(err => {
            switch (err.code) {
                case "string.pattern.invert.base":
                    err.message = "Not allowed special Characters";
                    break;
                default:
                    break;
            }
        });
        return errors;
    }),
    // 'product_description': Joi.string().regex(/^[A-Za-z0-9_@,.:;{}\/&%()'"#*<>!$?\s+\n-]+$/, { invert: false }).allow("").max(300).required().error(errors => {
    //     errors.forEach(err => {
    //         switch (err.code) {
    //             case "string.pattern.invert.base":
    //                 err.message = "Not allowed special Characters";
    //                 break;
    //             default:
    //                 break;
    //         }
    //     });
    //     return errors;
    // }),
    
   // 'product_unit*': Joi.string().valid("kg", "Meter", "Pieces").required(),

    'product_unit*': Joi.string().valid("Pieces", "Meter", "kg", "admt", "odmt").max(50).required(),

    'product_type*': Joi.string().valid("Greige Fabric", "Finished Fabric", "Garment", "Pulp Product", "Forest Product", "Flatknitter Product", "Yarn Dyeing Product", "Yarn", "Fiber Product").required(),
    
    'count_value*': Joi.string().regex(/^[A-Za-z0-9_@,.:;{}\/&%()'"#*<>!$?\s+\n-]+$/, { invert: false }).allow("").max(50).required().error(errors => {
        errors.forEach(err => {
            switch (err.code) {
                case "string.pattern.invert.base":
                    err.message = "Not allowed special Characters";
                    break;
                default:
                    break;
            }
        });
        return errors;
    }),

    'product_classification*': Joi.string().valid("Woven", "Knit", "NA").required(),

    'birla_fibre_name*': Joi.string().regex(/^[A-Za-z0-9_@,.:;{}\/&%()'"#*<>!$?\s+\n-]+$/, { invert: false }).allow("").max(100).required().error(errors => {
        errors.forEach(err => {
            switch (err.code) {
                case "string.pattern.invert.base":
                    err.message = "Not allowed special Characters";
                    break;
                default:
                    break;
            }
        });
        return errors;
    }),
        
    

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
    OrderValidator,ShipmentValidator,ProductValidator
}