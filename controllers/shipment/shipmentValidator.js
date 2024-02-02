import JoiBase from 'joi'
import JoiDate from '@joi/date'
import { exceptions } from 'winston';

const myJoi = JoiBase.extend(JoiDate);
const Joi = JoiBase.extend(JoiDate);

const getNewShipmentCount = Joi.object().keys({
    buyer_company_keyid: myJoi.number().required(),
});

const rejectShipmentDocument = Joi.object().keys({
    reason: Joi.string().default('').allow(''),
    userId: Joi.number().required(),
    documentId: Joi.number().required(),
    action: Joi.string().required()
});

const updateShipmentProduct = Joi.object().keys({
    productLotNumber: Joi.string().default('').allow(''),
    productId: Joi.number().required(),
    productQty: Joi.number().required(),
    productUom: Joi.string().required(),
    productDescription: Joi.string().default('').allow(''),
    blendPercentage: Joi.number().required(),
    userId: Joi.number().required(),
    shipmentId: Joi.number().required(),
    shipmentProductId: Joi.number().required(),
});

const updateShipment = Joi.object().keys({
    invoiceNumber: Joi.string().required(),
    buyerCompanykeyId: Joi.number().required(),
    sellerCompanykeyId: Joi.number().required(),
    sellerCompanybuId: Joi.number().default('').allow(''),
    invoiceDate: Joi.string().default('').allow(''),
    shipmentTransportMode:Joi.string().required(),
    shipmentDescription:Joi.string().default('').allow(''),
    buyerCompanybuId: Joi.number().default('').allow(''),
    forestKeyId:Joi.number().default('').allow(''),
    userId: Joi.number().required(),
    shipmentId: Joi.number().required(),
});

const cancelShipment = Joi.object().keys({
    reason: Joi.string().default('').allow(''),
    userId: Joi.number().required(),
    shipmentId:Joi.number().required(),
    action:Joi.string().required()
});

const addShipmentProductLots = Joi.object().keys({
    shipmentProductId: Joi.number().required(),
    companyKeyId: Joi.number().required(),
    stockLotId: Joi.number().required(),
    consumeProductQty: Joi.number().required(),
    userId: Joi.number().required(),
  });

const deleteExtVendorShipment = Joi.object().keys({
    extVendorShipmentId: Joi.number().required(),
    shipmentId: Joi.number().required(),
    userId: Joi.number().required(),
 });

 const deleteExtVendorShipmentProduct = Joi.object().keys({
    extVendorShipmentProductId: Joi.number().required(),
    userId: Joi.number().required(),
 });

 
 const getShipmentProductId = Joi.object().keys({
    shipmentId: Joi.number().required(),
    productId: Joi.number().required(),
 });

 const getShipmentIdByInvoiceNumber = Joi.object().keys({
    invoiceNumber: Joi.string().required(),
    companyKeyId: Joi.number().required(),
 });

 const checkProductLotsDuplicate = Joi.object().keys({
    shipmentId: Joi.number().required(),
    productLotNumber: Joi.string().required(),
    shipmentProductId: Joi.number().required(),
 });

 const uploadShipmentCsv = Joi.object().keys({
    companykey_id: Joi.number().required(),
    userId: Joi.number().required(),
 });

 const updateShipmentDocument = Joi.object().keys({
    documentId: Joi.number().required(),
    userId: Joi.number().required(),
    action:Joi.string().required()
 });

 const updateReturnShipmentStock = Joi.object().keys({
   shipmentId: Joi.number().required(),
   userId: Joi.number().required()
});

const updateShipmentProductLot = Joi.object().keys({
   shipmentProductlotId: Joi.number().required(),
   consumeProductQty: Joi.number().required(),
   userId: Joi.number().required()
});

const getShipmentCertificate = Joi.object().keys({
   shipmentId: Joi.number().required(),
});

const shipmentById = Joi.object().keys({
   shipmentId: Joi.number().required(),
   type: Joi.string().required()
});

const extVendorUpdate = Joi.object().keys({
   extVendorShipmentId: Joi.number().required(),
   shipmentId: Joi.number().required(),
   invoiceNumber: Joi.string().required(),
   invoiceDate: Joi.string().required(),
   orderNumber: Joi.string().default('').allow(''),
   shipmentTransportMode: Joi.string().required(),
   shipmentDescription: Joi.string().default('').allow(''),
   sellerCompanyKeyId: Joi.number().required(),
   sellerCompanyTypeName: Joi.string().required(),
   shipmentDate: Joi.string().required(),
   userId: Joi.number().required(),
 });

 const extVendorProductUpdate = Joi.object().keys({
   extVendorShipmentProductId: Joi.number().required(),
   productId: Joi.number().required(),
   productQty: Joi.number().required(),
   productUom: Joi.string().required(),
   productDescription: Joi.string().default('').allow(''),
   blendPercentage: Joi.number().required(),
   userId: Joi.number().required(),
 });

 const getExportDocumentShipmentId = Joi.object().keys({
   shipmentId: Joi.number().required(),
});

const ShipmentProductsByOrderId = Joi.object().keys({
   shipmentId: Joi.number().required(),
   orderId: Joi.number().required()
});

const updateShipmentProductReceQty = Joi.object().keys({
   shipmentProductId: Joi.number().required(),
   productReceiveQty: Joi.number().required(),
   productDescription: Joi.string().default('').allow(''),
   userId: Joi.number().required()
});


export default {getNewShipmentCount,rejectShipmentDocument,updateShipmentProduct,updateShipment,cancelShipment,addShipmentProductLots,deleteExtVendorShipment, deleteExtVendorShipmentProduct, getShipmentProductId,getShipmentIdByInvoiceNumber,checkProductLotsDuplicate,uploadShipmentCsv,updateShipmentDocument,updateReturnShipmentStock,updateShipmentProductLot,getShipmentCertificate,extVendorProductUpdate,extVendorUpdate,getExportDocumentShipmentId,shipmentById,ShipmentProductsByOrderId,updateShipmentProductReceQty
}