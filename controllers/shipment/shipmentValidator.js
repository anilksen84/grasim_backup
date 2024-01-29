import JoiBase from 'joi'
import JoiDate from '@joi/date'
import { exceptions } from 'winston';

const myJoi = JoiBase.extend(JoiDate);
const Joi = JoiBase.extend(JoiDate);

const getNewShipmentCount = Joi.object().keys({
    buyer_company_keyid: myJoi.number().required(),
}).options({ abortEarly: false });

const downloadShipmentsValidator = Joi.object().keys({
    companyId: Joi.number().required(), // TODO : TO REMOVE THIS VALIDATION AND GET COMPANY ID FROM LOGIN INFO 
    searchText: Joi.string().allow("").required(),
    shipmentStatus: Joi.string().allow("").required()
}).options({ abortEarly: false });

const getShipmentsValidator = Joi.object().keys({
    companyId: Joi.number().required(), // TODO : TO REMOVE THIS VALIDATION AND GET COMPANY ID FROM LOGIN INFO 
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
    shipmentId: Joi.number().required(),
    userId: Joi.number().required()
}).options({ abortEarly: false });

const generateForestShipmentValidator = Joi.object().keys({
    shipmentId: Joi.number().required(),
    forestId: Joi.number().required(),
    companyId: Joi.number().required(), // TODO : FETCH COMPANY KEY ID FROM LOGIN DETAILS
    userId: Joi.number().required(),// TODO : FETCH USER ID FROM LOGIN DETAILS
})

const shipmentIdValidator = Joi.object().keys({
    shipmentId: Joi.number().required(),
}).options({ abortEarly: false });

// TODO : ADD A VALIDATOR FOR ADD EXTERNAL SHIPMENT

const receiveMultipleShipmentValidator = Joi.object().keys({
    shipmentIds: Joi.array().items(Joi.number()).required(),
    userId: Joi.number().required() // TODO : TO REMOVE THIS VALIDATION AND GET IT FROM LOGIN INFO
}).options({ abortEarly: false });

const receiveShipmentValidator = Joi.object().keys({
    shipmentId: Joi.number().required(),
    userId: Joi.number().required() // TODO : TO REMOVE THIS VALIDATION AND GET IT FROM LOGIN INFO
}).options({ abortEarly: false });

export default { getNewShipmentCount, receiveShipmentValidator, receiveMultipleShipmentValidator, downloadShipmentsValidator, getShipmentsValidator, shipmentIdValidator, deleteShipmentProductLotsValidator, generateForestShipmentValidator }