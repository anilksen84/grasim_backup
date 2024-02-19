import Joi from 'joi';
// import JoiDate from'@joi/date';

const getAllstocksLotsforCompanyvalidator = Joi.object().keys({
    companyKeyid: Joi.number().required()
}).options({ abortEarly: false });

const auditDisplay = Joi.object().keys({
    companyKeyid: Joi.number().required()
}).options({abortEarly: false});

const auditListing = Joi.object().keys({
    companyKeyid : Joi.number().required(),
    // fromDate: Joi.date().format('YYYY-MM-DD').raw().allow(""),
    // toDate: Joi.date().format('YYYY-MM-DD').raw().allow(""),
    fromDate: Joi.date().allow(""),
    toDate: Joi.date().allow(""),
    searchText: Joi.string().required().allow("").default(""),
    pageSize : Joi.number().required(),
    pageNumber: Joi.number().required(),
}).options({abortEarly: false});


export default {
    auditDisplay,
    auditListing
}