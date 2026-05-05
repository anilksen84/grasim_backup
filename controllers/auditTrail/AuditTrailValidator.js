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
    searchText: Joi.string().required().allow("").default("").trim(),
    pageSize : Joi.number().required(),
    pageNumber: Joi.number().required(),
    auditStatus: Joi.string().allow(''),
    isAll: Joi.string().allow(''),
}).options({abortEarly: false});

const updateAuditListing = Joi.object().keys({
    companyId : Joi.number().required(),
    sdSellerCol: Joi.number().required(),
    sdBuyerCol : Joi.number().required(),
    sdMotCol: Joi.number().required(),
    sdCountryCol: Joi.number().required(),
    sdStateCol: Joi.number().required(),
    sdCityCol: Joi.number().required(),
    sdInvoiceNumberCol: Joi.number().required(),
    sdBuyerCountryCol: Joi.number().required(),
    sdBuyerStateCol: Joi.number().required(),
    sdBuyerStateCol: Joi.number().required(),
    sdBuyerCityCol: Joi.number().required(),
    sdBuyerPOCol: Joi.number().required(),
    sdShipmentDateCol: Joi.number().required(),
    sdReceivedDateCol: Joi.number().required(),
    pdProductCol: Joi.number().required(),
    pdQuantityCol: Joi.number().required(),
    pdReceivedQuantityCol: Joi.number().required(),
    tierGeoLocationProductReceivedQtyCol: Joi.number().required(),
    pdUnitCol: Joi.number().required(),
    pdDescriptionCol: Joi.number().required(),
    tierBrand: Joi.number().required(),
    tierGarmentor: Joi.number().required(),
    tierFfm: Joi.number().required(),
    tierGfm: Joi.number().required(),
    tierSpinner: Joi.number().required(),
    tierPulp: Joi.number().required(),
    tierForest: Joi.number().required(),
    tierBirla: Joi.number().required(),
    tierInvoiceNumberCol: Joi.number().required(),
    tierMotCol: Joi.number().required(),
    tierSellerCountryCol: Joi.number().required(),
    tierBuyerCountryCol: Joi.number().required(),
    tierSellerStateCol: Joi.number().required(),
    tierSellerCityCol: Joi.number().required(),
    tierBuyerStateCol: Joi.number().required(),
    tierBuyerCityCol: Joi.number().required(),
    tierBuyerPOCol: Joi.number().required(),
    tierBuyerCol: Joi.number().required(),
    tierShipmentDateCol: Joi.number().required(),
    tierReceivedDateCol: Joi.number().required(),
    tierProductCol: Joi.number().required(),
    tierQuantityCol: Joi.number().required(),
   tierUnitCol: Joi.number().required(),
    tierDescriptionCol: Joi.number().required(),
    tierTrader: Joi.number().required(),
    tierBuyingHouse: Joi.number().required(),
    tierIntegratedPlayer: Joi.number().required(),
    tierYarnDyer: Joi.number().required(),
    userId: Joi.number().required(),
   
}).options({abortEarly: false});


export default {
    auditDisplay,
    auditListing,
    updateAuditListing
}