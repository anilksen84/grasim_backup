import JoiBase from 'joi'
import JoiDate from '@joi/date'
import { exceptions } from 'winston';

const myJoi = JoiBase.extend(JoiDate);
const Joi = JoiBase.extend(JoiDate);

const getNewShipmentCount = Joi.object().keys({
    buyer_company_keyid: myJoi.number().required(),
}).options({ abortEarly: false });

const downloadShipmentsValidator = Joi.object().keys({
    id: Joi.number().required(),
    searchText: Joi.string().allow("").required(),
    shipmentStatus: Joi.string().allow("").required()
}).options({ abortEarly: false });

const getShipmentsValidator = Joi.object().keys({
    id: Joi.number().required(),
    searchText: Joi.string().allow("").required(),
    pageSize: Joi.number().required(),
    pageNumber: Joi.number().required(),
    searchText: Joi.string().required().allow("").default(""),
    fromDate: Joi.date().format('YYYY-MM-DD').raw().allow(""),
    toDate: Joi.date().format('YYYY-MM-DD').raw().allow(""),
    shipmentStatus: Joi.string().allow("").required()
}).options({ abortEarly: false });

const deleteShipmentProductLotsValidator = Joi.object().keys({
    productLotId: Joi.number().required(),
    id: Joi.number().required(),
    userId: Joi.number().required()
}).options({ abortEarly: false });

const generateForestShipmentValidator = Joi.object().keys({
    shipmentId: Joi.number().required(),
    forestId: Joi.number().required(),
    companyKeyId: Joi.number().required(),
    userId: Joi.number().required(),
})

const shipmentIdValidator = Joi.object().keys({
    id: Joi.number().required(),
}).options({ abortEarly: false });

// TODO : ADD A VALIDATOR FOR ADD EXTERNAL SHIPMENT

export default { getNewShipmentCount, downloadShipmentsValidator, getShipmentsValidator, shipmentIdValidator, deleteShipmentProductLotsValidator, generateForestShipmentValidator }