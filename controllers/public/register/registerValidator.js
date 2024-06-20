import JoiBase from 'joi'
import JoiDate from '@joi/date'

const Joi = JoiBase.extend(JoiDate); 

const register = Joi.object().keys({
    companyName: Joi.string().required(),
    parentCompanyId: Joi.number().allow(""),
    companyRolesIds: Joi.array().allow(""),
    productId: Joi.number().allow(""),
    conversionFactor: Joi.string().allow(""),
    companyTypeId: Joi.number().required(),
    companyTypeName:Joi.string().required().allow(""),
    companyAddress: Joi.string().allow(""),
    companyUrl: Joi.string().allow(""),
    companyDesc: Joi.string().allow(""),
    companyGst: Joi.string().required(),
    country: Joi.string().allow(""),
    state: Joi.string().required(),
    city: Joi.string().required(),
    zip: Joi.number().required(),    
    phoneNumber: Joi.number().required(),
    latitudeNo: Joi.string().allow(""),
    longitudeNo: Joi.string().allow(""),
    isExport: Joi.number().allow(""),
    referredName: Joi.string().allow(""),
    referredCompanyName: Joi.string().allow(""),
    referredEmail: Joi.string().allow(""),
    referredPhone: Joi.string().allow(""),
    isExternal: Joi.number().allow(""),
    userId: Joi.number().allow(""),
    uFirstName: Joi.string().required(),
    uLastName: Joi.string().required(),
    uPrefix: Joi.number().required(),
    emailAddress: Joi.string().required(),
    uAdditionalPhone: Joi.string().allow(""),
    uNotifyUsersEmail: Joi.string().allow(""),
    uIsdCode: Joi.string().allow(""),
    additionalIsdCode: Joi.string().allow(""),
    latitude: Joi.string().allow(""),
    longitude:Joi.string().allow("")
});

const companyName = Joi.object().keys({
    companyName: Joi.string().required(),
});

const checkUser = Joi.object().keys({
    email: Joi.string().required(),
});

export default { register, companyName, checkUser }