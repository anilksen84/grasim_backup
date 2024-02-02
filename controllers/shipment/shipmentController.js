import httpStatus from "http-status";
import { LoggerMessages, orderErrorMessage } from '../../utils/Messages.js'
import { logger } from "../../config/logger.js";
import { fileURLToPath } from "url";

import shipmentServices from './shipmentService.js'
import shipmentValidator from './shipmentValidator.js'
import {SHIPMENTS} from "../../helpers/commonStrings.js"

// 1) MESSAGES TO BE SENT FROM A COMMON FILE
// 2) REMOVE CONSOLE LOGS

var filePath = fileURLToPath(import.meta.url); 

const getNewShipmentCount = async (req, res) => {
  logger.info(`${LoggerMessages.infoMessages.entered} getNewShipmentCount`, { filepath: filePath })
  const validationData = await shipmentValidator.getNewShipmentCount.validateAsync(req.body);
  const result = await shipmentServices.getNewShipmentCount(validationData);
  res.status(httpStatus.OK).send({
    error: 0,
    msg: SHIPMENTS.FETCHED_SUCCESS_MESSAGE,
    data: result,
  });
  logger.info(`${LoggerMessages.infoMessages.exited} getNewShipmentCount`, { filepath: filePath })
};



const patchShipmentProduct = async (req, res) => {
  logger.info(`${LoggerMessages.infoMessages.entered} updateShipmentProduct`, { filepath: filePath })
  const {userId} = req.user
  const {shipmentId,shipmentProductId} = req.params
  const { productId,productLotNumber,productDescription,productQty,productUom,blendPercentage} = req.body

  const validationData = await shipmentValidator.updateShipmentProduct.validateAsync({shipmentId,shipmentProductId,productId,productLotNumber,productDescription,productQty,productUom,blendPercentage,userId});

  const result = await shipmentServices.updateShipmentProductServices(validationData);
    
  res.status(httpStatus.OK).send({
    error: 0,
    msg: SHIPMENTS.UPDATED_SUCCESS_MESSAGE,
    data: result,
  });

  logger.info(`${LoggerMessages.infoMessages.exited} rejectShipmentDocument`, { filepath: filePath })

}

const updateShipment = async (req, res) => {
  logger.info(`${LoggerMessages.infoMessages.entered} updateShipment`, { filepath: filePath })

  const {userId} = req.user
  const {shipmentId} = req.params
  const {invoiceNumber,invoiceDate,shipmentTransportMode,shipmentDescription,buyerCompanykeyId,sellerCompanykeyId,buyerCompanybuId,sellerCompanybuId,forestKeyId} = req.body

  const validationData = await shipmentValidator.updateShipment.validateAsync({shipmentId,invoiceNumber,invoiceDate,shipmentTransportMode,shipmentDescription,buyerCompanykeyId,sellerCompanykeyId,buyerCompanybuId,sellerCompanybuId,forestKeyId,userId});

  const result = await shipmentServices.updateShipmentServices(validationData)
   
  res.status(httpStatus.OK).send({
    error: 0,
    msg: SHIPMENTS.UPDATED_SUCCESS_MESSAGE,
    data: result,
  });

  logger.info(`${LoggerMessages.infoMessages.exited} updateShipment`, { filepath: filePath })

}


const patchShipment = async (req, res) => {
  logger.info(`${LoggerMessages.infoMessages.entered} patchShipment`, { filepath: filePath })
  const {userId} = req.user
  const {reason,shipmentId,action} = req.body
  
  const validationData = await shipmentValidator.cancelShipment.validateAsync({userId,reason,shipmentId,action});

  if(req.body.action == SHIPMENTS.CANCEL_SHIPMENT){

    logger.info(`${LoggerMessages.infoMessages.entered} cancelShipment`, { filepath: filePath })

      const result = await shipmentServices.cancelShipmentServices(validationData);
      res.status(httpStatus.OK).send({
        error: 0,
        msg: SHIPMENTS.UPDATED_SUCCESS_MESSAGE,
        data: result,
      });

    }
    else if(req.body.action == SHIPMENTS.REJECT_SHIPMENT){
      logger.info(`${LoggerMessages.infoMessages.entered} rejectShipment`, { filepath: filePath })
      const result = await shipmentServices.rejectShipmentServices(validationData)
      res.status(httpStatus.OK).send({
        error: 0,
        msg: SHIPMENTS.UPDATED_SUCCESS_MESSAGE,
        data: result,
      });  

    }

    else if(req.body.action == SHIPMENTS.PLACE_SHIPMENT){
      logger.info(`${LoggerMessages.infoMessages.entered} placeShipment`, { filepath: filePath })
      const result = await shipmentServices.placeShipmentServices(validationData)
      res.status(httpStatus.OK).send({
        error: 0,
        msg: SHIPMENTS.ADDED_SUCCESS_MESSAGE,
        data: result,
      });
    }
    else if(req.body.action == SHIPMENTS.REVERSAL){

      logger.info(`${LoggerMessages.infoMessages.entered} reversalShipment`, { filepath: filePath })
  
        const result = await shipmentServices.updateReversalReceRejShipmentServices(validationData);
        res.status(httpStatus.OK).send({
          error: 0,
          msg: SHIPMENTS.UPDATED_SUCCESS_MESSAGE,
          data: result,
        });
  
      }

  logger.info(`${LoggerMessages.infoMessages.exited} patchShipment`, { filepath: filePath })

}


const addShipmentProductLots = async (req, res) => {
  logger.info(`${LoggerMessages.infoMessages.entered} addShipmentProductLots`, {
    filepath: filePath,
  });
  const {userId} = req.user  
  const {companyId:companyKeyId} = req.user
  const {shipmentProductId,stockLotId,consumeProductQty} = req.body
  const validationData =
    await shipmentValidator.addShipmentProductLots.validateAsync({shipmentProductId,stockLotId,consumeProductQty,companyKeyId,userId});
    
  const result = await shipmentServices.addShipmentProductLotsServices(validationData);
  res.status(httpStatus.OK).send({
    error: 0,
    msg: SHIPMENTS.ADDED_SUCCESS_MESSAGE,
    data: result,
  });
  logger.info(`${LoggerMessages.infoMessages.exited} addShipmentProductLots`, {
    filepath: filePath,
  });
};

const deleteExtVendorShipment = async (req, res) => {
  logger.info(`${LoggerMessages.infoMessages.entered} deleteExtVendorShipment`, {
    filepath: filePath,
  });
  const {userId} = req.user
  const {extVendorShipmentId,shipmentId} = req.body
  const validationData =
    await shipmentValidator.deleteExtVendorShipment.validateAsync({extVendorShipmentId,shipmentId,userId});
  const result = await shipmentServices.deleteExtVendorShipmentServices(validationData);
  res.status(httpStatus.OK).send({
    error: 0,
    msg: SHIPMENTS.DELETED_SUCCESS_MESSAGE,
    data: result,
  });
  logger.info(`${LoggerMessages.infoMessages.exited} deleteExtVendorShipment`, {
    filepath: filePath,
  });
};

const deleteExtVendorShipmentProduct = async (req, res) => {
  logger.info(`${LoggerMessages.infoMessages.entered} deleteExtVendorShipment`, {
    filepath: filePath,
  });
  const {userId} = req.user
  const {extVendorShipmentProductId} = req.body
  const validationData =
    await shipmentValidator.deleteExtVendorShipmentProduct.validateAsync({extVendorShipmentProductId,userId});
  const result = await shipmentServices.deleteExtVendorShipmentProductServices(validationData);
  res.status(httpStatus.OK).send({
    error: 0,
    msg: SHIPMENTS.DELETED_SUCCESS_MESSAGE,
    data: result,
  });
  logger.info(`${LoggerMessages.infoMessages.exited} deleteExtVendorShipment`, {
    filepath: filePath,
  });
};


const getShipmentProductId = async (req, res) => {
  logger.info(`${LoggerMessages.infoMessages.entered} getShipmentProductId`, {
    filepath: filePath,
  });
  const validationData =
    await shipmentValidator.getShipmentProductId.validateAsync(req.query);
  const result = await shipmentServices.getShipmentProductIdServices(validationData);
  res.status(httpStatus.OK).send({
    error: 0,
    msg: SHIPMENTS.FETCHED_SUCCESS_MESSAGE,
    data: result,
  });
  logger.info(`${LoggerMessages.infoMessages.exited} getShipmentProductId`, {
    filepath: filePath,
  });
};

const shipmentLots = async (req, res) => {
  logger.info(`${LoggerMessages.infoMessages.entered} shipmentLots`, {
    filepath: filePath,
  });
  
  const result = await shipmentServices.shipmentLotsServices(req.params);
  
  res.status(httpStatus.OK).send({
    error: 0,
    msg: SHIPMENTS.FETCHED_SUCCESS_MESSAGE,
    data: result,
  });
  logger.info(`${LoggerMessages.infoMessages.exited} shipmentLots`, {
    filepath: filePath,
  });
};

const shipmentTraceByOrderId = async (req, res) => {
  logger.info(`${LoggerMessages.infoMessages.entered} shipmentTraceByOrderId`, {
    filepath: filePath,
  });
  const result = await shipmentServices.shipmentTraceByOrderIdServices(req.params);
  res.status(httpStatus.OK).send({
    error: 0,
    msg: SHIPMENTS.FETCHED_SUCCESS_MESSAGE,
    data: result,
  });
  logger.info(`${LoggerMessages.infoMessages.exited} shipmentTraceByOrderId`, {
    filepath: filePath,
  });
};


const getShipmentIdByInvoiceNumber = async (req, res) => {
  logger.info(`${LoggerMessages.infoMessages.entered} getShipmentIdByInvoiceNumber`, {
    filepath: filePath,
  });
  const {companyId: companyKeyId} = req.user
 // const companyKeyId = comapnyId
  const {invoiceNumber}= req.params
  const validationData =
    await shipmentValidator.getShipmentIdByInvoiceNumber.validateAsync({invoiceNumber,companyKeyId});

  const result = await shipmentServices.getShipmentIdByInvoiceNumberServices(validationData);
  res.status(httpStatus.OK).send({
    error: 0,
    msg: SHIPMENTS.FETCHED_SUCCESS_MESSAGE,
    data: result,
  });
  logger.info(`${LoggerMessages.infoMessages.exited} getShipmentIdByInvoiceNumber`, {
    filepath: filePath,
  });
};

const checkProductLotsDuplicate = async (req, res) => {
  logger.info(`${LoggerMessages.infoMessages.entered} checkProductLotsDuplicate`, {
    filepath: filePath,
  });
  const validationData =
    await shipmentValidator.checkProductLotsDuplicate.validateAsync(req.body);
  const result = await shipmentServices.checkProductLotsDuplicateServices(validationData);
  res.status(httpStatus.OK).send({
    error: 0,
    msg: SHIPMENTS.FETCHED_SUCCESS_MESSAGE,
    data: result,
  });
  logger.info(`${LoggerMessages.infoMessages.exited} checkProductLotsDuplicate`, {
    filepath: filePath,
  });
};

const uploadShipmentCsv = async (req, res) => {
  logger.info(`${LoggerMessages.infoMessages.entered} uploadShipmentCsv`, {
    filepath: filePath,
  });
  const validationData =
    await shipmentValidator.uploadShipmentCsv.validateAsync(req.body);
  const result = await shipmentServices.uploadShipmentServices(validationData);
  res.status(httpStatus.OK).send({
    error: 0,
    msg: SHIPMENTS.FETCHED_SUCCESS_MESSAGE,
    data: result,
  });
  logger.info(`${LoggerMessages.infoMessages.exited} uploadShipmentCsv`, {
    filepath: filePath,
  });
};

const patchShipmentDocument = async (req, res) => {
  logger.info(`${LoggerMessages.infoMessages.entered} patchShipmentDocument`, {
    filepath: filePath,
  });

  const {userId} = req.user
  const {reason,documentId,action} = req.body
  const validationData = await shipmentValidator.rejectShipmentDocument.validateAsync({reason,documentId,action,userId});
  if(req.body.action == 'rejectDocument'){     
      
      const result = await shipmentServices.rejectShipmentDocumentServices(validationData)
        
      res.status(httpStatus.OK).send({
        error: 0,
        msg: SHIPMENTS.UPDATED_SUCCESS_MESSAGE,
        data: result,
      });
  }else{
      
      const result = await shipmentServices.updateShipmentDocumentServices(validationData);
      res.status(httpStatus.OK).send({
        error: 0,
        msg: SHIPMENTS.UPDATED_SUCCESS_MESSAGE,
        data: result,
      });
  }
  logger.info(`${LoggerMessages.infoMessages.exited} patchShipmentDocument`, {
    filepath: filePath,
  });
};

const updateReturnShipmentStock = async (req, res) => {
  logger.info(`${LoggerMessages.infoMessages.entered} updateShipmentDocument`, {
    filepath: filePath,
  });
  const {userId} = req.user
  const {shipmentId} = req.body
  const validationData =
    await shipmentValidator.updateReturnShipmentStock.validateAsync({shipmentId,userId});
  const result = await shipmentServices.updateReturnShipmentStockServices(validationData);
  res.status(httpStatus.OK).send({
    error: 0,
    msg: SHIPMENTS.UPDATED_SUCCESS_MESSAGE,
    data: result,
  });
  logger.info(`${LoggerMessages.infoMessages.exited} updateReturnShipmentStock`, {
    filepath: filePath,
  });
};

const patchShipmentProductLot = async (req, res) => {
  logger.info(`${LoggerMessages.infoMessages.entered} updateShipmentProductLot`, {
    filepath: filePath,
  });

  const {userId} = req.user
  const {shipmentProductlotId,consumeProductQty} = req.body

  const validationData =
    await shipmentValidator.updateShipmentProductLot.validateAsync({shipmentProductlotId,consumeProductQty,userId});
  const result = await shipmentServices.updateShipmentProductLotServices(validationData);
  res.status(httpStatus.OK).send({
    error: 0,
    msg: SHIPMENTS.UPDATED_SUCCESS_MESSAGE,
    data: result,
  });
  logger.info(`${LoggerMessages.infoMessages.exited} updateShipmentProductLot`, {
    filepath: filePath,
  });
};

const getShipmentById = async (req, res) => { 
  logger.info(`${LoggerMessages.infoMessages.entered} getShipmentById`, {filepath: filePath });

  const validationData =
    await shipmentValidator.shipmentById.validateAsync({shipmentId:req.params.shipmentId,type:req.query.type});

  if(req.query.type == SHIPMENTS.CERTIFICATE){
        logger.info(`${LoggerMessages.infoMessages.entered} getCertificateShipmentById`, {filepath: filePath });
        const result = await shipmentServices.getShipmentCertificateServices(validationData);
        res.status(httpStatus.OK).send({
        error: 0,
        msg: SHIPMENTS.FETCHED_SUCCESS_MESSAGE,
        data: result,
        });
  }
  if(req.query.type == SHIPMENTS.DOCUMENT){
      logger.info(`${LoggerMessages.infoMessages.entered} getShipmentDocument`, {
        filepath: filePath,
      });
  
      const result = await shipmentServices.getShipmentDocumentServices(validationData);
      res.status(httpStatus.OK).send({
        error: 0,
        msg: SHIPMENTS.FETCHED_SUCCESS_MESSAGE,
        data: result,
      });
  }

  if(req.query.type == SHIPMENTS.EMAIL){
    logger.info(`${LoggerMessages.infoMessages.entered} getShipmentEmailUsers`, {
      filepath: filePath,
    });
    const validationData =
      await shipmentValidator.getShipmentEmailUsers.validateAsync(req.params);
    const result = await shipmentServices.getShipmentEmailUsersServices(validationData);
    res.status(httpStatus.OK).send({
      error: 0,
      msg: SHIPMENTS.FETCHED_SUCCESS_MESSAGE,
      data: result,
    });
  }

  if(req.query.type == SHIPMENTS.SHIPMENT_TRACE){
    logger.info(`${LoggerMessages.infoMessages.entered} shipmentTraceByShipmentId`, {
      filepath: filePath,
    });
    const result = await shipmentServices.getShipmentTraceService(req.params);
    res.status(httpStatus.OK).send({
      error: 0,
      msg: SHIPMENTS.FETCHED_SUCCESS_MESSAGE,
      data: result,
    });
  }
  
  if(req.query.type == SHIPMENTS.CERTIFICATE_TRACE){
    logger.info(`${LoggerMessages.infoMessages.entered} shipmentTraceByShipmentId`, {
      filepath: filePath,
    });
    const result = await shipmentServices.getShipmentTraceService(req.params);
    res.status(httpStatus.OK).send({
      error: 0,
      msg: SHIPMENTS.FETCHED_SUCCESS_MESSAGE,
      data: result,
    });
  }

  if(req.query.type == SHIPMENTS.GEO_TRACE){
    logger.info(`${LoggerMessages.infoMessages.entered} geoTraceByShipmentId`, {
      filepath: filePath,
    });
    const result = await shipmentServices.getShipmentGeoTraceService(req.params);
    res.status(httpStatus.OK).send({
      error: 0,
      msg: SHIPMENTS.FETCHED_SUCCESS_MESSAGE,
      data: result,
    });
  }

  if(req.query.type == SHIPMENTS.CHECK_SHIPMENT_LOTS){
    logger.info(`${LoggerMessages.infoMessages.entered} shipmentLots`, {
      filepath: filePath,
    });

    const result = await shipmentServices.checkShipmentLotsServices(req.params);

    res.status(httpStatus.OK).send({
      error: 0,
      msg: SHIPMENTS.FETCHED_SUCCESS_MESSAGE,
      data: result,
    });
  }
  if(req.query.type == SHIPMENTS.GET_PRODUCTS){
    logger.info(`${LoggerMessages.infoMessages.entered} getShipmentProductByShipmentId`, {
      filepath: filePath,
    });
    
    const result = await shipmentServices.getShipmentProductByShipmentIdServices(req.params);
    res.status(httpStatus.OK).send({
      error: 0,
      msg: SHIPMENTS.FETCHED_SUCCESS_MESSAGE,
      data: result,
    });
  }

  if(req.query.type == SHIPMENTS.VALIDATE_STOCK){
    logger.info(`${LoggerMessages.infoMessages.entered} validateStock`, {
      filepath: filePath,
    });
    const result = await shipmentServices.validateStockServices(validationData);
    res.status(httpStatus.OK).send({
      error: 0,
      msg: SHIPMENTS.FETCHED_SUCCESS_MESSAGE,
      data: result,
    });
  }
  logger.info(`${LoggerMessages.infoMessages.exited} getShipmentCertificate`, {
    filepath: filePath,
  });
};


const extVendorProductUpdate = async (req, res) => {
  logger.info(`${LoggerMessages.infoMessages.entered} extVendorProductUpdate`, {
    filepath: filePath,
  });
  const {userId} = req.user
  const {extVendorShipmentProductId,productId,productQty,productUom,productDescription,blendPercentage} = req.body
  const validationData =
    await shipmentValidator.extVendorProductUpdate.validateAsync({extVendorShipmentProductId,productId,productQty,productUom,productDescription,blendPercentage,userId});
  const result = await shipmentServices.extVendorProductUpdateServices(validationData);
  res.status(httpStatus.OK).send({
    error: 0,
    msg: SHIPMENTS.UPDATED_SUCCESS_MESSAGE,
    data: result,
  });
  logger.info(`${LoggerMessages.infoMessages.exited} extVendorProductUpdate`, {
    filepath: filePath,
  });
};

const extVendorUpdate = async (req, res) => {
  logger.info(`${LoggerMessages.infoMessages.entered} extVendorUpdate`, {
    filepath: filePath,
  });
  const {userId} = req.user
  const {extVendorShipmentId,shipmentId,invoiceNumber,invoiceDate,orderNumber,shipmentTransportMode,shipmentDescription,sellerCompanyKeyId,sellerCompanyTypeName,shipmentDate} = req.body
  const validationData =
    await shipmentValidator.extVendorUpdate.validateAsync({extVendorShipmentId,shipmentId,invoiceNumber,invoiceDate,orderNumber,shipmentTransportMode,shipmentDescription,sellerCompanyKeyId,sellerCompanyTypeName,shipmentDate,userId});
  const result = await shipmentServices.extVendorUpdateServices(validationData);
  res.status(httpStatus.OK).send({
    error: 0,
    msg: SHIPMENTS.UPDATED_SUCCESS_MESSAGE,
    data: result,
  });
  logger.info(`${LoggerMessages.infoMessages.exited} extVendorUpdate`, {
    filepath: filePath,
  });
};

const getExportDocumentShipmentId = async (req, res) => {
  logger.info(`${LoggerMessages.infoMessages.entered} getExportDocumentShipmentId`, {
    filepath: filePath,
  });
  const validationData =
    await shipmentValidator.getExportDocumentShipmentId.validateAsync(req.params);
  const result = await shipmentServices.getExportDocumentShipmentIdServices(validationData);
  res.status(httpStatus.OK).send({
    error: 0,
    msg: SHIPMENTS.FETCHED_SUCCESS_MESSAGE,
    data: result,
  });
  logger.info(`${LoggerMessages.infoMessages.exited} getExportDocumentShipmentId`, {
    filepath: filePath,
  });
};


const updateReversalReceRejShipment = async (req, res) => {
  logger.info(`${LoggerMessages.infoMessages.entered} updateReversalReceRejShipment`, {
    filepath: filePath,
  });
  const validationData =
    await shipmentValidator.updateReversalReceRejShipment.validateAsync(req.body);
  const result = await shipmentServices.updateReversalReceRejShipmentServices(validationData);
  res.status(httpStatus.OK).send({
    error: 0,
    msg: SHIPMENTS.FETCHED_SUCCESS_MESSAGE,
    data: result,
  });
  logger.info(`${LoggerMessages.infoMessages.exited} updateReversalReceRejShipment`, {
    filepath: filePath,
  });
};

const updateShipmentProductReceQty = async (req, res) => {
  logger.info(`${LoggerMessages.infoMessages.entered} updateShipmentProductReceQty`, {
    filepath: filePath,
  });
  const {userId} = req.user
  const {shipmentProductId,productReceiveQty,productDescription} = req.body
  const validationData =
    await shipmentValidator.updateShipmentProductReceQty.validateAsync({shipmentProductId,productReceiveQty,productDescription,userId});
  const result = await shipmentServices.updateShipmentProductReceQtyServices(validationData);
  res.status(httpStatus.OK).send({
    error: 0,
    msg: SHIPMENTS.UPDATED_SUCCESS_MESSAGE,
    data: result,
  });
  logger.info(`${LoggerMessages.infoMessages.exited} updateShipmentProductReceQty`, {
    filepath: filePath,
  });
};

const validateShipmentLotExistence = async (req, res) => {
  logger.info(`${LoggerMessages.infoMessages.entered} validateShipmentLotExistence`, {
    filepath: filePath,
  });
  const validationData =
    await shipmentValidator.validateShipmentLotExistence.validateAsync(req.params);
  const result = await shipmentServices.validateShipmentLotExistenceServices(validationData);
  res.status(httpStatus.OK).send({
    error: 0,
    msg: SHIPMENTS.FETCHED_SUCCESS_MESSAGE,
    data: result,
  });
  logger.info(`${LoggerMessages.infoMessages.exited} validateShipmentLotExistence`, {
    filepath: filePath,
  });
};

const getShipmentIdByAssetsId = async (req, res) => {
  logger.info(`${LoggerMessages.infoMessages.entered} getShipmentIdByAssetsId`, {
    filepath: filePath,
  });
  const validationData =
    await shipmentValidator.getShipmentIdByAssetsId.validateAsync(req.params);
  const result = await shipmentServices.getShipmentIdByAssetsIdServices(validationData);
  res.status(httpStatus.OK).send({
    error: 0,
    msg: SHIPMENTS.FETCHED_SUCCESS_MESSAGE,
    data: result,
  });
  logger.info(`${LoggerMessages.infoMessages.exited} getShipmentIdByAssetsId`, {
    filepath: filePath,
  });
};

const getShipmentProductsByOrderId = async (req, res) => {
  logger.info(`${LoggerMessages.infoMessages.entered} getShipmentProductsByOrderId`, {
    filepath: filePath,
  });
  const dataVal = { shipmentId: req.params.shipmentId, orderId: req.query.orderId }
  const validationData =
    await shipmentValidator.ShipmentProductsByOrderId.validateAsync(dataVal);
  const result = await shipmentServices.getShipmentProductsByOrderIdServices(validationData);
  res.status(httpStatus.OK).send({
    error: 0,
    msg: SHIPMENTS.FETCHED_SUCCESS_MESSAGE,
    data: result,
  });
  logger.info(`${LoggerMessages.infoMessages.exited} getShipmentProductsByOrderId`, {
    filepath: filePath,
  });
};



export default {
  patchShipmentDocument, getNewShipmentCount, patchShipmentProduct, updateShipment, addShipmentProductLots, deleteExtVendorShipment, deleteExtVendorShipmentProduct, getShipmentProductId,
  shipmentLots, shipmentTraceByOrderId, getShipmentIdByInvoiceNumber, checkProductLotsDuplicate, uploadShipmentCsv, updateReturnShipmentStock, patchShipmentProductLot, extVendorProductUpdate, extVendorUpdate, getExportDocumentShipmentId, updateReversalReceRejShipment, updateShipmentProductReceQty, validateShipmentLotExistence, getShipmentIdByAssetsId, getShipmentProductsByOrderId,getShipmentById,patchShipment
}

