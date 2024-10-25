import JoiBase from 'joi'
import JoiDate from '@joi/date'

const Joi = JoiBase.extend(JoiDate); 

const register = Joi.object().keys({
    companyName: Joi.string().required().trim(),
    parentCompanyId: Joi.number().allow(""),
    companyRolesIds: Joi.array().allow(""),
    productId: Joi.number().allow(""),
    conversionFactor: Joi.string().allow("").trim(),
    companyTypeId: Joi.number().required(),
    companyTypeName:Joi.string().required().allow("").trim(),
    companyAddress: Joi.string().allow("").trim(),
    companyUrl: Joi.string().allow("").trim(),
    companyDesc: Joi.string().allow("").trim(),
    companyGst: Joi.string().required().trim(),
    country: Joi.string().allow(""),
    state: Joi.string().required(),
    city: Joi.string().required(),
    zip: Joi.string().required(),   
    phoneNumber: Joi.string().required().trim(),
    latitudeNo: Joi.string().allow("").trim(),
    longitudeNo: Joi.string().allow("").trim(),
    isExport: Joi.number().allow(""),
    referredName: Joi.string().allow("").trim(),
    referredCompanyName: Joi.string().allow("").trim(),
    referredEmail: Joi.string().allow(""),
    referredPhone: Joi.string().allow(""),
    isExternal: Joi.number().allow(""),
    userId: Joi.number().allow(""),
    uFirstName: Joi.string().trim().required(),
    uLastName: Joi.string().trim().required(),
    uPrefix: Joi.number().required(),
    emailAddress: Joi.string().required(),
    uAdditionalPhone: Joi.string().allow(""),
    uNotifyUsersEmail: Joi.string().allow(""),
    uIsdCode: Joi.string().trim().allow(""),
    additionalIsdCode: Joi.string().trim().allow(""),
    latitude: Joi.string().trim().allow(""),
    longitude:Joi.string().trim().allow("")
});

const companyName = Joi.object().keys({
    companyName: Joi.string().trim().required(),
});

const checkUser = Joi.object().keys({
    email: Joi.string().required(),
});

export default { register, companyName, checkUser }