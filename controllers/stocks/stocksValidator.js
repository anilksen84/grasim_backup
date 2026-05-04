import Joi from 'joi';
// import JoiDate from'@joi/date';

const getAllstocksLotsforCompanyvalidator = Joi.object().keys({
    companyKeyid: Joi.number().required()
}).options({ abortEarly: false });

const getStocklotByidValidator = Joi.object().keys({
    stockLotId: Joi.number().required()
}).options({abortEarly: false});

const getStocklotsValidator = Joi.object().keys({
    companyKeyid : Joi.number().required(),
    // fromDate: Joi.date().format('YYYY-MM-DD').raw().allow(""),
    // toDate: Joi.date().format('YYYY-MM-DD').raw().allow(""),
    fromDate: Joi.date().allow(""),
    toDate: Joi.date().allow(""),
    searchText: Joi.string().required().allow("").default("").trim(),
    pageSize : Joi.number().required(),
    pageNumber: Joi.number().required(),
    birlaProduct: Joi.string().allow(""),
    productType: Joi.string().allow(""),
    blendPercent: Joi.number().allow(""),
}).options({abortEarly: false});

const getStockLotsByShipmentProductId = Joi.object().keys({
    companyKeyid : Joi.number().required(),
    shipmentProductId: Joi.number().required(),
    fromDate: Joi.date().allow(""),
    toDate: Joi.date().allow(""),
    searchText: Joi.string().required().allow("").default("").trim(),
    pageSize : Joi.number().required(),
    pageNumber: Joi.number().required(),
    blendPercentage: Joi.number().required(),
    attachedStockUom: Joi.string().required().allow("")
}).options({abortEarly: false});

export default {
    getAllstocksLotsforCompanyvalidator,
    getStocklotByidValidator,
    getStocklotsValidator,
    getStockLotsByShipmentProductId
}