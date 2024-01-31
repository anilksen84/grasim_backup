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
});
export default {
    getNewShipmentCount, viewShipment, patchShipment, deleteShipment, deleteShipment, linkUnlinkShipment, addShipmentProduct, deleteShipmentProduct
    , createExtShipment, viewExtShipment, createShipment
}