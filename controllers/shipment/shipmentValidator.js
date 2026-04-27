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
    shipment_id: Joi.number().required(),
    orderId: Joi.number().required(),
    userId: Joi.number().required(),
});
const addShipmentProduct = Joi.object().keys({
    shipmentId: Joi.number().required(),
    shipmentProductLotNo: Joi.string().max(100).allow('').trim(),
    productId: Joi.number().required(),
    productDescription: Joi.string().max(300).allow('').trim(),
    productQty: Joi.number().required(),
    productUom: Joi.string().required(),
    blendPercentage: Joi.number().required().min(1).max(100),
    userId: Joi.number().required(),
    mpg: Joi.number().allow(null).empty(''),
    glm: Joi.number().allow(null).empty(''),
    fabricGsm: Joi.number().allow(null).empty(''),
    fabricWidth: Joi.number().allow(null).empty(''),
    epi: Joi.number().allow(null).empty(''),
    ppi: Joi.number().allow(null).empty(''),
    gpg: Joi.number().allow(null).empty(''),
    gauge: Joi.number().allow(null).empty(''),
    yarnCount: Joi.number().allow(null).empty(''),
    diameter: Joi.number().allow(null).empty(''),
    stitchLength: Joi.number().allow(null).empty(''),
    courseLength: Joi.number().allow(null).empty(''),
    selectedProcess: Joi.string().allow(''),
    processLossGarmenter: Joi.number().allow(null).empty(''),
    processLossFfm: Joi.number().allow(null).empty(''),
    processLossGfm: Joi.number().allow(null).empty(''),
    processLossSpinner: Joi.number().allow(null).empty(''),
    processLossFlatknitting: Joi.number().allow(null).empty(''),
});
const deleteShipmentProduct = Joi.object().keys({
    shipmentId: Joi.number().required(),
    shipmentProductId: Joi.number().required(),
    userId: Joi.number().required(),
});
const createExtShipment = Joi.object().keys({
    shipmentId: Joi.number().required(),
    invoiceNumber: Joi.string().required().trim(),
    invoiceDate: Joi.string().required(),
    orderNumber: Joi.string().default('').allow('').trim(),
    shipmentTransportMode: Joi.string().required(),
    shipmentDescription: Joi.string().max(300).allow('').trim(),
    buyerCompanyKeyId: Joi.number().required(),
    sellerCompanyKeyId: Joi.number().required(),
    sellerCompanyTypeName: Joi.string().required().trim(),
    shipmentDate: Joi.string().required(),
    userId: Joi.number().required(),
    companyKeyId: Joi.number().required(),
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
    invoiceNumber: Joi.string().max(100).required().trim(),
    invoiceDate: Joi.string().required(),
    shipmentTransportMode: Joi.string().allow(''),
    shipmentDescription: Joi.string().max(300).allow('').trim(),
    buyerCompanyKeyId: Joi.number().required(),
    sellerCompanyKeyId: Joi.number().required(),
    //sellerCompanyTypeName: Joi.string().required(),
    buyerCompanyBuId: Joi.number().required().allow(""),
    sellerCompanyBuId: Joi.number().required().allow(""),
    forestCompanyKeyId: Joi.number().required().allow(""),
    userId: Joi.number().required(),
}).options({ abortEarly: false });

const downloadShipmentsValidator = Joi.object().keys({
    companyId: Joi.number().required(), // TODO : TO REMOVE THIS VALIDATION AND GET COMPANY ID FROM LOGIN INFO 
    searchText: Joi.string().allow("").required().trim(),
    shipmentStatus: Joi.string().allow(""),
    birlaProduct: Joi.string().allow(""),
    blendPercent: Joi.number().allow(""),
    fromDate: Joi.date().format('YYYY-MM-DD').raw().allow(""),
    toDate: Joi.date().format('YYYY-MM-DD').raw().allow(""),
}).options({ abortEarly: false });

const getShipmentsValidator = Joi.object().keys({
    companyId: Joi.number().required(), // TODO : TO REMOVE THIS VALIDATION AND GET COMPANY ID FROM LOGIN INFO 
    searchText: Joi.string().allow("").required().trim(),
    pageSize: Joi.number().required(),
    pageNumber: Joi.number().required(),
    searchText: Joi.string().required().allow("").default("").trim(),
    fromDate: Joi.date().format('YYYY-MM-DD').raw().allow(""),
    toDate: Joi.date().format('YYYY-MM-DD').raw().allow(""),
    shipmentStatus: Joi.string().allow(""),
    birlaProduct: Joi.string().allow(""),
    blendPercent: Joi.number().allow(""),
}).options({ abortEarly: false });

const addExternalShipmentProductValidator = Joi.object().keys({
    extVendorShipmentId: Joi.number().required(),
    shipmentId: Joi.number().required(),
    blendPercentage: Joi.number().required().min(1).max(100),
    productId: Joi.number().required(),
    productDescription: Joi.string().max(300).allow("").required().trim(),
    productQty: Joi.number().required(),
    productUom: Joi.string().required(),
    userId: Joi.number().required()
})

const deleteShipmentProductLotsValidator = Joi.object().keys({
    shipmentProductLotId: Joi.number().required(),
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
    receive:Joi.string().required(),
    shipmentId: Joi.number().required(),
    shipmentProducts: Joi.array().items({
        shipmentProductId: Joi.number().required(),
        productQtyReceived: Joi.number().required()
    }).required(),
    userId: Joi.number().required() // TODO : TO REMOVE THIS VALIDATION AND GET IT FROM LOGIN INFO
}).options({ abortEarly: false });

const updateShipmentProduct = Joi.object().keys({
    shipmentProductLotNo: Joi.string().default('').allow('').trim(),
    productId: Joi.number().required(),
    productQty: Joi.number().required(),
    productUom: Joi.string().required(),
    productDescription: Joi.string().max(300).default('').allow('').trim(),
    blendPercentage: Joi.number().required().min(1).max(100),
    userId: Joi.number().required(),
    shipmentId: Joi.number().required(),
    shipmentProductId: Joi.number().required(),
    mpg: Joi.number().allow(null).empty(''),
    glm: Joi.number().allow(null).empty(''),
    fabricGsm: Joi.number().allow(null).empty(''),
    fabricWidth: Joi.number().allow(null).empty(''),
    epi: Joi.number().allow(null).empty(''),
    ppi: Joi.number().allow(null).empty(''),
    gpg: Joi.number().allow(null).empty(''),
    gauge: Joi.number().allow(null).empty(''),
    yarnCount: Joi.number().allow(null).empty(''),
    diameter: Joi.number().allow(null).empty(''),
    stitchLength: Joi.number().allow(null).empty(''),
    courseLength: Joi.number().allow(null).empty(''),
    selectedProcess: Joi.string().allow(''),
    processLossGarmenter: Joi.number().allow(null).empty(''),
    processLossFfm: Joi.number().allow(null).empty(''),
    processLossGfm: Joi.number().allow(null).empty(''),
    processLossSpinner: Joi.number().allow(null).empty(''),
    processLossFlatknitting: Joi.number().allow(null).empty(''),
});

const updateShipment = Joi.object().keys({
    invoiceNumber: Joi.string().max(100).required().trim(),
    buyerCompanyKeyId: Joi.number().required(),
    sellerCompanyKeyId: Joi.number().required(),
    sellerCompanyBuId: Joi.number().default('').allow(''),
    invoiceDate: Joi.string().default('').allow(''),
    shipmentTransportMode: Joi.string().required().allow(''),
    shipmentDescription: Joi.string().max(300).default('').allow('').trim(),
    buyerCompanyBuId: Joi.number().default('').allow(''),
    forestCompanyKeyId: Joi.number().default('').allow(''),
    userId: Joi.number().required(),
    shipmentId: Joi.number().required(),
});

const cancelShipment = Joi.object().keys({
    reason: Joi.string().default('').allow(''),
    userId: Joi.number().required(),
    shipmentId: Joi.number().required(),
    action: Joi.string().required()
});

const placeShipment = Joi.object().keys({
    isLinked: Joi.number().required(),
    userId: Joi.number().required(),
    companyId: Joi.number().required(),
    companyTypeId: Joi.number().required(),
    shipmentId: Joi.number().required(),
    action: Joi.string().required()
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
    invoiceNumber: Joi.string().max(100).required(),
    companyKeyId: Joi.number().required(),
});

const checkProductLotsDuplicate = Joi.object().keys({
    shipmentId: Joi.number().required(),
    productLotNumber: Joi.string().required(),
    shipmentProductId: Joi.number().required(),
});

const uploadShipmentCsv = Joi.object().keys({
    companyKeyId: Joi.number().required(),
    userId: Joi.number().required(),
});

const updateShipmentDocument = Joi.object().keys({
    documentId: Joi.number().required(),
    userId: Joi.number().required(),
    action: Joi.string().required()
});

const updateReturnShipmentStock = Joi.object().keys({
    shipmentId: Joi.number().required(),
    userId: Joi.number().required()
});

const updateShipmentProductLot = Joi.object().keys({
    stockLotId: Joi.number().required(),
    shipmentProductLotId: Joi.number().required(),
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
    invoiceNumber: Joi.string().max(100).required().trim(),
    invoiceDate: Joi.string().required(),
    orderNumber: Joi.string().default('').allow('').trim(),
    shipmentTransportMode: Joi.string().required(),
    shipmentDescription: Joi.string().max(300).default('').allow('').trim(),
    sellerCompanyKeyId: Joi.number().required(),
    sellerCompanyTypeName: Joi.string().required(),
    shipmentDate: Joi.string().required(),
    userId: Joi.number().required(),
});

const extVendorProductUpdate = Joi.object().keys({
    extVendorShipmentId: Joi.number().required(),
    extVendorShipmentProductId: Joi.number().required(),
    productId: Joi.number().required(),
    productQty: Joi.number().required(),
    productUom: Joi.string().required(),
    productDescription: Joi.string().default('').allow('').trim(),
    blendPercentage: Joi.number().required().min(1).max(100),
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
    productQtReceived: Joi.number().required(),
    productDescription: Joi.string().default('').allow('').trim(),
    userId: Joi.number().required()
});
const rejectShipmentDocument = Joi.object().keys({
    reason: Joi.string().default('').allow('').trim(),
    userId: Joi.number().required(),
    documentId: Joi.number().required(),
    action: Joi.string().required()
});
const getBuyerOrders = Joi.object().keys({
    companyKeyId: Joi.number().required(),
    buyerCompanyKeyId: Joi.number().required(), 
    pageSize: Joi.number().required(),
    pageNumber: Joi.number().required(),
    searchText: Joi.string().required().allow("").default("").trim(),
    fromDate: Joi.date().format('YYYY-MM-DD').raw().allow(""),
    toDate: Joi.date().format('YYYY-MM-DD').raw().allow(""), 
});

const getShipmentIdByAssetsId = Joi.object().keys({
    assetsId: Joi.string().required(),
    orderId: Joi.string()
});

const deleteStockLotsByShipmentProductId = Joi.object().keys({
    shipmentProductId: Joi.number().required(),
    userId: Joi.number().required()
}).options({ abortEarly: false });

// To check for the duplicate Invoice Number while creating or editing shipment
const checkDuplicateInvoiceNumber = Joi.object().keys({
    invoiceNumber: Joi.string().max(100).required(),
    sellerCompanyId: Joi.number().required()
  });

  const uploadShipmentQADocument = Joi.object().keys({
    shipmentId: Joi.number().required(),
    documentName: Joi.string().max(100).required(),
    documentFileName: Joi.string().max(100).required(),
    userId: Joi.number().required()
});

export default {getShipmentIdByAssetsId,
    viewShipment, patchShipment, deleteShipment,
    addExternalShipmentProductValidator, linkUnlinkShipment, addShipmentProduct, deleteShipmentProduct
    , createExtShipment, viewExtShipment, createShipment,
    receiveShipmentValidator, receiveMultipleShipmentValidator, downloadShipmentsValidator, getShipmentsValidator, shipmentIdValidator, deleteShipmentProductLotsValidator, generateForestShipmentValidator, getNewShipmentCount, rejectShipmentDocument, updateShipmentProduct, updateShipment, cancelShipment, addShipmentProductLots, deleteExtVendorShipment, deleteExtVendorShipmentProduct, getShipmentProductId, getShipmentIdByInvoiceNumber, checkProductLotsDuplicate, uploadShipmentCsv, updateShipmentDocument, updateReturnShipmentStock, updateShipmentProductLot, getShipmentCertificate, extVendorProductUpdate, extVendorUpdate, getExportDocumentShipmentId, shipmentById, ShipmentProductsByOrderId, updateShipmentProductReceQty
,getBuyerOrders, deleteStockLotsByShipmentProductId, placeShipment, checkDuplicateInvoiceNumber, uploadShipmentQADocument
}