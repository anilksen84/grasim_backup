import JoiBase from 'joi'
import JoiDate from '@joi/date'

const Joi = JoiBase.extend(JoiDate)

// VALIDATOR FOR getProductDetail CONTROLLER
const productIdValidator = Joi.object().keys({
    productId: Joi.number().required()
}).options({ abortEarly: false })

const sendOrdersValidator = Joi.object().keys({
    companyId: Joi.number().required(),
    companyTypeId: Joi.number().required(),
    granularity: Joi.string().allow("", null).required(),
    fromDate: Joi.date().format('YYYY-MM-DD').raw().allow("").default("").required(),
    toDate: Joi.date().format('YYYY-MM-DD').raw().allow("").default("").required(),
    productClassification: Joi.string().allow('').trim().required(),
    blendPercentage: Joi.number().allow("").required(),
    supplierType: Joi.number().allow("").required(),
    supplierName: Joi.string().allow("").trim().required(),
    birlaFibreName: Joi.string().allow("").trim().required(),
    productType: Joi.number().allow("").required(),
    childCompany : Joi.number().allow("").required(),
}).options({ abortEarly: false })

const receviedOrdersValidator = Joi.object().keys({
    companyId: Joi.number().required(),
    companyTypeId: Joi.number().required(),
    granularity: Joi.string().allow("", null).required(),
    fromDate: Joi.date().format('YYYY-MM-DD').raw().allow("").default("").required(),
    toDate: Joi.date().format('YYYY-MM-DD').raw().allow("").default("").required(),
    productClassification: Joi.string().allow('').trim().required(),
    blendPercentage: Joi.number().allow("").required(),
    supplierType: Joi.number().allow("").required(),
    supplierName: Joi.string().allow("").trim().required(),
    birlaFibreName: Joi.string().allow("").trim().required(),
    productType: Joi.number().allow("").required(),
    childCompany : Joi.number().allow("").required(),
}).options({ abortEarly: false })

const dispatchedShipmentsValidator = Joi.object().keys({
    companyId: Joi.number().required(),
    companyTypeId: Joi.number().required(),
    fromDate: Joi.date().format('YYYY-MM-DD').raw().allow("").default(""),
    toDate: Joi.date().format('YYYY-MM-DD').raw().allow("").default(""),
    productClassification: Joi.string().allow('').trim(),
    blendPercentage: Joi.number().allow(""),
    supplierType: Joi.number().allow(""),
    supplierName: Joi.string().allow("").trim(),
    birlaFibreName: Joi.string().allow("").trim(),
    granularity: Joi.string().allow("", null).required(),
    productType: Joi.number().allow("").required(),
    childCompany : Joi.number().allow("").required(),
}).options({ abortEarly: false })

const geoValidator = Joi.object().keys({
    companyId: Joi.number().required(),
    fromDate: Joi.date().format('YYYY-MM-DD').raw().allow("").default(""),
    toDate: Joi.date().format('YYYY-MM-DD').raw().allow("").default(""),
    productClassification: Joi.string().allow('').trim(),
    blendPercentage: Joi.number().allow(""),
    companyType: Joi.number().allow(""),
    productType: Joi.number().allow(""),
    birlaFibreName: Joi.string().allow("").trim(),
    childCompany : Joi.number().allow("").required(),
}).options({ abortEarly: false })

const tracerTestValidator = Joi.object().keys({
    companyId: Joi.number().required(),
    fromDate: Joi.date().format('YYYY-MM-DD').raw().allow("").default("").required(),
    toDate: Joi.date().format('YYYY-MM-DD').raw().allow("").default("").required(),
    granularity : Joi.string().required().trim(),
    supplierType: Joi.number().allow("").required(),
    supplierName: Joi.string().allow("").trim().required(),
    birlaFibreName: Joi.string().allow("").trim().required(),
    companyType: Joi.number().allow(""),
    status: Joi.string().allow("").trim().required(),
    childCompany : Joi.number().allow("").required(),
}).options({ abortEarly: false })

const inventoryValidator = Joi.object().keys({
    companyId: Joi.number().required(),
   productClassification: Joi.string().allow('').trim(),
    supplierType: Joi.number().allow("").required(),
    supplierName: Joi.string().allow("").trim().required(),
    birlaFibreName: Joi.string().allow("").trim().required(),
     blendPercentage: Joi.number().allow(""),
     productType: Joi.number().allow(""),
     companyType: Joi.number().allow(""),
   // status: Joi.string().allow("").trim().required(),
    childCompany : Joi.number().allow("").required(),
}).options({ abortEarly: false })

const productTypeValidator = Joi.object().keys({
    companyId: Joi.number().required(),
   
     companyType: Joi.number().allow(""),
   // status: Joi.string().allow("").trim().required(),
    crAllow : Joi.string().allow(""),
}).options({ abortEarly: false })


const tracerTestLabMarketingValidator = Joi.object().keys({
    companyId: Joi.number().required(),
    userId: Joi.number().required(),
    fromDate: Joi.date().format('YYYY-MM-DD').raw().allow("").default("").required(),
    toDate: Joi.date().format('YYYY-MM-DD').raw().allow("").default("").required(),
    granularity : Joi.string().required().trim(),
    supplierType: Joi.number().allow("").required(),
    supplierName: Joi.string().allow("").trim().required(),
    birlaFibreName: Joi.string().allow("").trim().required(),
    companyType: Joi.number().allow(""),
    status: Joi.string().allow("").trim().required(),
   // applicantCountry:Joi.string().allow("").trim().required(),
    //childCompany : Joi.number().allow("").required(),
}).options({ abortEarly: false })

export default {
    sendOrdersValidator,
    receviedOrdersValidator,
    dispatchedShipmentsValidator,
    geoValidator,
    tracerTestValidator,
    inventoryValidator,
    productTypeValidator,
    tracerTestLabMarketingValidator
    
}