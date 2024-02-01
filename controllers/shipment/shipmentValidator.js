import JoiBase from 'joi'
import JoiDate from '@joi/date'

const Joi = JoiBase.extend(JoiDate);

const getNewShipmentCount = Joi.object().keys({
    buyerCompanyKeyId: Joi.number().required(),
});
const viewShipment = Joi.object().keys({
    shipmentId: Joi.number().required(),
});
const patchShipment = Joi.object().keys({
    shipmentId: Joi.number().required(),
});
const deleteShipment = Joi.object().keys({
    shipmentId: Joi.number().required(),
    userId: Joi.number().required(),
});
const linkUnlinkShipment = Joi.object().keys({
    action: Joi.required(),
    shipmentId: Joi.number().required(),
    orderId: Joi.number().required(),
    userId: Joi.number().required(),
});
const addShipmentProduct = Joi.object().keys({
    shipmentId: Joi.number().required(),
    productLotNumber: Joi.number().allow(''),
    productId: Joi.number().required(),
    productDescription: Joi.string().allow(''),
    productQty: Joi.number().required(),
    productUom: Joi.string().required(),
    blendPercentage: Joi.number().required(),
    userId: Joi.number().required(),
});
const deleteShipmentProduct = Joi.object().keys({
    shipmentId: Joi.number().required(),
    shipmentProductId: Joi.number().required(),
    userId: Joi.number().required(),
});
const createExtShipment = Joi.object().keys({
    shipmentId: Joi.number().required(),
    invoiceNumber: Joi.string().required(),
    invoiceDate: Joi.string().required(),
    orderNumber: Joi.number().required(),
    shipmentTransportMode: Joi.string().required(),
    shipmentDescription: Joi.string().allow(''),
    buyerCompanyKeyId: Joi.number().required(),
    sellerCompanyKeyId: Joi.number().required(),
    sellerCompanyTypeName: Joi.string().required(),
    shipmentDate: Joi.string().required(),
    userId: Joi.number().required(),
});
const viewExtShipment = Joi.object().keys({
    shipmentProductId: Joi.number().required(),
});
// const viewExtShipment = Joi.object().keys({
//     shipmentId: Joi.number().required(),
//     invoiceNumber: Joi.string().required(),
//     invoiceDate: Joi.number().required(),
//     orderNumber: Joi.number().required(),
//     shipmentTransportMode: Joi.string().required(),
//     shipmentDescription:Joi.string().allow(''),
//     buyerCompanyKeyId:Joi.number().required(),
//     sellerCompanyKeyId: Joi.number().required(),
//     sellerCompanyTypeName: Joi.string().required(),
//     shipmentDate: Joi.string().required(),
//     userId: Joi.number().required(),
// });
const createShipment = Joi.object().keys({
    invoiceNumber: Joi.string().required(),
    invoiceDate: Joi.string().required(),
    shipmentTransportMode: Joi.string().required(),
    shipmentDescription: Joi.string().allow(''),
    buyerCompanyKeyId: Joi.number().required(),
    sellerCompanyKeyId: Joi.number().required(),
    sellerCompanyTypeName: Joi.string().required(),
    buyerCompanyBuId: Joi.number().required(),
    sellerCompanyBuId: Joi.number().required(),
    forestCompanyKeyId: Joi.number().required(),
    userId: Joi.number().required(),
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

export default {
    getNewShipmentCount, viewShipment, patchShipment, deleteShipment, deleteShipment, linkUnlinkShipment, addShipmentProduct, deleteShipmentProduct
    , createExtShipment, viewExtShipment, createShipment,
    getNewShipmentCount, receiveShipmentValidator, receiveMultipleShipmentValidator, downloadShipmentsValidator, getShipmentsValidator, shipmentIdValidator, deleteShipmentProductLotsValidator, generateForestShipmentValidator
}