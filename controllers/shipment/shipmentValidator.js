import JoiBase from 'joi'
import JoiDate from '@joi/date'

const myJoi = JoiBase.extend(JoiDate);
const Joi = JoiBase.extend(JoiDate);

const getNewShipmentCount = Joi.object().keys({
    buyerCompanyKeyId: myJoi.number().required(),
});
const viewShipment = Joi.object().keys({
    shipmentId: myJoi.number().required(),
});
const shipmentRead = Joi.object().keys({
    shipmentId: myJoi.number().required(),
});
const deleteShipment = Joi.object().keys({
    shipmentId: myJoi.number().required(),
    userId: myJoi.number().required(),
});
const linkUnlinkShipment = Joi.object().keys({
    action:myJoi.required(),
    shipmentId: myJoi.number().required(),
    orderId: myJoi.number().required(),
    userId: myJoi.number().required(),
});
const addShipmentProduct = Joi.object().keys({
    shipmentId: myJoi.number().required(),
    productLotNumber:myJoi.number().allow(''),
    productId: myJoi.number().required(),
    productDescription: myJoi.string().allow(''),
    productQty: myJoi.number().required(),
    productUom: myJoi.string().required(),
    blendPercentage: myJoi.number().required(),
    userId: myJoi.number().required(),
});
const deleteShipmentProduct = Joi.object().keys({
    shipmentId: myJoi.number().required(),
    shipmentProductId: myJoi.number().required(),
    userId: myJoi.number().required(),
});
const createExtShipment = Joi.object().keys({
    shipmentId: myJoi.number().required(),
    invoiceNumber: myJoi.string().required(),
    invoiceDate: myJoi.string().required(),
    orderNumber: myJoi.number().required(),
    shipmentTransportMode: myJoi.string().required(),
    shipmentDescription:myJoi.string().allow(''),
    buyerCompanyKeyId:myJoi.number().required(),
    sellerCompanyKeyId: myJoi.number().required(),
    sellerCompanyTypeName: myJoi.string().required(),
    shipmentDate: myJoi.string().required(),
    userId: myJoi.number().required(),
});
const viewExtShipment = Joi.object().keys({
    shipmentProductId: myJoi.number().required(),
});
// const viewExtShipment = Joi.object().keys({
//     shipmentId: myJoi.number().required(),
//     invoiceNumber: myJoi.string().required(),
//     invoiceDate: myJoi.number().required(),
//     orderNumber: myJoi.number().required(),
//     shipmentTransportMode: myJoi.string().required(),
//     shipmentDescription:myJoi.string().allow(''),
//     buyerCompanyKeyId:myJoi.number().required(),
//     sellerCompanyKeyId: myJoi.number().required(),
//     sellerCompanyTypeName: myJoi.string().required(),
//     shipmentDate: myJoi.string().required(),
//     userId: myJoi.number().required(),
// });
const createShipment = Joi.object().keys({
    invoiceNumber: myJoi.string().required(),
    invoiceDate: myJoi.string().required(),
    shipmentTransportMode: myJoi.string().required(),
    shipmentDescription:myJoi.string().allow(''),
    buyerCompanyKeyId:myJoi.number().required(),
    sellerCompanyKeyId: myJoi.number().required(),
    sellerCompanyTypeName: myJoi.string().required(),
    buyerCompanyBuId:myJoi.number().required(),
    sellerCompanyBuId: myJoi.number().required(),
    forestCompanyKeyId: myJoi.number().required(),
    userId: myJoi.number().required(),
});
export default {getNewShipmentCount,viewShipment,shipmentRead,deleteShipment,deleteShipment,linkUnlinkShipment,addShipmentProduct,deleteShipmentProduct
,createExtShipment,viewExtShipment,createShipment}