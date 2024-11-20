import JoiBase from 'joi'
import JoiDate from '@joi/date'

const Joi = JoiBase.extend(JoiDate)

const patchTagsValidator = Joi.object().keys({
    action: Joi.string().required().trim() 
}).options({ abortEarly: false })

const tagIdParamValidator = Joi.object().keys({
    tagId: Joi.number().required() 
}).options({ abortEarly: false })

const acknowledgeTagValidator = Joi.object().keys({
    dispatchId: Joi.number().required() 
}).options({ abortEarly: false })

const validateReason = Joi.object().keys({
    reason: Joi.string().required().trim() 
}).options({ abortEarly: false })

const saveTagValidator = Joi.object().keys({
    livaId: Joi.number().required() 
}).options({ abortEarly: false })

const getTags = Joi.object().keys({
    fromDate: Joi.date().format('YYYY-MM-DD').raw().allow("").default(""),
    toDate: Joi.date().format('YYYY-MM-DD').raw().allow("").default(""),
    searchText: Joi.string().allow("").trim(),
    pageSize: Joi.number().required(), 
    pageNumber: Joi.number().required(), 
}).options({ abortEarly: false })

const dispatchTag = Joi.object().keys({ 
    livaId: Joi.number().required(), 
    tagId: Joi.number().required(), 
    quantityDispatched: Joi.number().required(), 
    courierService: Joi.string().required(), 
    tagWeight: Joi.number().required(), 
    dContactNo: Joi.string().required().trim(), 
    dContactName: Joi.string().required().trim(), 
    dispatchDate: Joi.date().format('YYYY-MM-DD').required(), 
    userId: Joi.number().required()
}).options({ abortEarly: false })

const createTagRequest = Joi.object().keys({ 
    companyKeyId:Joi.number().required(),
    orderId:Joi.number().required(),
    orderNumber:Joi.string().required().trim(),
    quantityRequested:Joi.number().required(), 
    label:Joi.string().required().trim(), 
    styleNo:Joi.string().required().trim(), 
    color:Joi.string().default('').trim(), 
    remarks:Joi.string().allow('').trim(), 
    fibre:Joi.number().required(),
    garmentType:Joi.string().default('').trim(),
    gst:Joi.string().required().trim(),
    address:Joi.string().default('').trim(),
    pincode:Joi.string().default('').trim(),
    contactName:Joi.string().default('').trim(), 
    email:Joi.string().trim(),   
    // .email({ minDomainSegments: 2, tlds: { allow: ['com', 'net'] } }).required(), 
    contactNo:Joi.string().trim(), 
    tracerCertificateName:Joi.string().allow('').trim(),
    fptGptReportName:Joi.string().allow('').trim(),
    userId:Joi.number(),
}).options({ abortEarly: false })

const updateFptGptReportName = Joi.object().keys({
    // tagId:Joi.number().required(),
    fptGptReportName: Joi.string().required().trim()
  })

// VALIDATOR FOR updateTracerCertificateName Service
const validateForTracerCertificateName = Joi.object().keys({
    // tagId:Joi.number().required(),
    tracerCertificateName: Joi.string().required().trim()
  })

export default {
    patchTagsValidator, tagIdParamValidator, acknowledgeTagValidator, validateReason, saveTagValidator, getTags, dispatchTag,
    createTagRequest, updateFptGptReportName, validateForTracerCertificateName
}