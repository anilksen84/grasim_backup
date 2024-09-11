import JoiBase from 'joi'
import JoiDate from '@joi/date'

const Joi = JoiBase.extend(JoiDate)

const patchTagsValidator = Joi.object().keys({
    action: Joi.string().required() 
}).options({ abortEarly: false })

const tagIdParamValidator = Joi.object().keys({
    tagId: Joi.number().required() 
}).options({ abortEarly: false })

const acknowledgeTagValidator = Joi.object().keys({
    dispatchId: Joi.number().required() 
}).options({ abortEarly: false })

const validateReason = Joi.object().keys({
    reason: Joi.string().required() 
}).options({ abortEarly: false })

const saveTagValidator = Joi.object().keys({
    livaId: Joi.number().required() 
}).options({ abortEarly: false })

const getTags = Joi.object().keys({
    fromDate: Joi.date().format('YYYY-MM-DD').raw().allow("").default(""),
    toDate: Joi.date().format('YYYY-MM-DD').raw().allow("").default(""),
    searchText: Joi.string().allow(""),
    pageSize: Joi.number().required(), 
    pageNumber: Joi.number().required(), 
}).options({ abortEarly: false })

const dispatchTag = Joi.object().keys({ 
    livaId: Joi.number().required(), 
    tagId: Joi.number().required(), 
    quantityDispatched: Joi.number().required(), 
    courierService: Joi.string().required(), 
    tagWeight: Joi.number().required(), 
    dContactNo: Joi.string().required(), 
    dContactName: Joi.string().required(), 
    dispatchDate: Joi.date().format('YYYY-MM-DD').required(), 
    userId: Joi.number().required()
}).options({ abortEarly: false })

const createTagRequest = Joi.object().keys({ 
    companyKeyId:Joi.number().required(),
    orderId:Joi.number().required(),
    orderNumber:Joi.string().required(),
    quantityRequested:Joi.number().required(), 
    label:Joi.string().required(), 
    styleNo:Joi.string().required(), 
    color:Joi.string().default(''), 
    remarks:Joi.string().allow(''), 
    fibre:Joi.number().required(),
    garmentType:Joi.string().default(''), 
    gst:Joi.string().required(),
    address:Joi.string().default(''),
    pincode:Joi.string().default(''),
    contactName:Joi.string().default(''), 
    email:Joi.string(),   
    // .email({ minDomainSegments: 2, tlds: { allow: ['com', 'net'] } }).required(), 
    contactNo:Joi.string(), 
    tracerCertificateName:Joi.string().allow(''),
    fptGptReportName:Joi.string().allow(''),
    userId:Joi.number(),
}).options({ abortEarly: false })

const updateFptGptReportName = Joi.object().keys({
    // tagId:Joi.number().required(),
    fptGptReportName: Joi.string().required()
  })

// VALIDATOR FOR updateTracerCertificateName Service
const validateForTracerCertificateName = Joi.object().keys({
    // tagId:Joi.number().required(),
    tracerCertificateName: Joi.string().required()
  })

export default {
    patchTagsValidator, tagIdParamValidator, acknowledgeTagValidator, validateReason, saveTagValidator, getTags, dispatchTag,
    createTagRequest, updateFptGptReportName, validateForTracerCertificateName
}