import httpStatus from "http-status";
import { LoggerMessages, orderErrorMessage } from '../../utils/Messages.js'
import { logger } from "../../config/logger.js"; 
import { fileURLToPath } from "url";

import shipmentServices from './shipmentService.js'
import shipmentValidator from './shipmentValidator.js'

//import {SHIPMENT} from "../../helpers/commonStrings.js"

var filePath = fileURLToPath(import.meta.url);

const getNewShipmentCount = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} getNewShipmentCount`,{filepath: filePath})
      const validationData = await shipmentValidator.getNewShipmentCount.validateAsync(req.body);
      const result = await shipmentServices.getNewShipmentCount(validationData);
      res.status(httpStatus.OK).send({
        error: 0,
        msg: "New Shipment extracted successfully",
        data: result,
      });
    logger.info(`${LoggerMessages.infoMessages.exited} getNewShipmentCount`,{filepath: filePath})
  };

  

const rejectShipmentDocument = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} rejectShipmentDocument`,{filepath: filePath})

      const validationData = await shipmentValidator.rejectShipmentDocumnet.validateAsync(req.body);
     // console.log('validationData',validationData);
     // const orderid = validationData.id;
      const result = await shipmentServices.rejectShipmentDocumentServices(
        req.params.shipmentDocumentId,
        req.body.rejectRemarks,
        req.body.userId
      );
      res.status(httpStatus.OK).send({
        error: 0,
        msg: "Shipment Document rejected successfully",
        data: result,
      });

    logger.info(`${LoggerMessages.infoMessages.exited} rejectShipmentDocument`,{filepath: filePath})

}

const updateShipmentProduct = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} updateShipmentProduct`,{filepath: filePath})

      const validationData = await shipmentValidator.updateShipmentProduct.validateAsync(req.body);
     
      const result = await shipmentServices.updateShipmentProductServices(
        req.params.shipmentId,
        req.params.shipmentProductId,
        req.body.productId,
        req.body.productLotNumber,
        req.body.productDescription,
        req.body.productQty,
        req.body.productUom,
        req.body.blendPercentage,
        req.body.userId
      );
      res.status(httpStatus.OK).send({
        error: 0,
        msg: "Shipment Product updated successfully",
        data: result,
      });

    logger.info(`${LoggerMessages.infoMessages.exited} rejectShipmentDocument`,{filepath: filePath})

}

const updateShipment = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} updateShipment`,{filepath: filePath})

      const validationData = await shipmentValidator.updateShipment.validateAsync(req.body);
     
      const result = await shipmentServices.updateShipmentServices(
        req.params.shipmentId,
        req.body.invoiceNumber,
        req.body.invoiceDate,
        req.body.shipmentTransportMode,
        req.body.shipmentDescription,
        req.body.buyerCompanykeyId,
        req.body.sellerCompanykeyId,
        req.body.buyerCompanybuId,
        req.body.sellerCompanybuId,
        req.body.forestKeyId,
        req.body.userId
      );
      res.status(httpStatus.OK).send({
        error: 0,
        msg: "Shipment updated successfully",
        data: result,
      });

    logger.info(`${LoggerMessages.infoMessages.exited} updateShipment`,{filepath: filePath})

}

const cancelShipment = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} cancelShipment`,{filepath: filePath})

      const validationData = await shipmentValidator.cancelShipment.validateAsync(req.body);
     
      const result = await shipmentServices.cancelShipmentServices(
        req.params.shipmentId,
        req.body.cancelReason,
        req.body.userId
      );
      res.status(httpStatus.OK).send({
        error: 0,
        msg: "Shipment cancelled successfully",
        data: result,
      });

    logger.info(`${LoggerMessages.infoMessages.exited} cancelShipment`,{filepath: filePath})

}

const rejectShipment = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} rejectShipment`,{filepath: filePath})

      const validationData = await shipmentValidator.cancelShipment.validateAsync(req.body);
     console.log('here')
      const result = await shipmentServices.rejectShipmentServices(
        req.params.shipmentId,
        req.body.cancelReason,
        req.body.userId
      );
      res.status(httpStatus.OK).send({
        error: 0,
        msg: "Shipment rejected successfully",
        data: result,
      });

    logger.info(`${LoggerMessages.infoMessages.exited} rejectShipment`,{filepath: filePath})

}

const placeShipment = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} placeShipment`,{filepath: filePath})

      const validationData = await shipmentValidator.placeShipment.validateAsync(req.body);
     
      const result = await shipmentServices.placeShipmentServices(
        req.params.shipmentId,
        req.body.userId
      );
      res.status(httpStatus.OK).send({
        error: 0,
        msg: "Shipment Placed successfully",
        data: result,
      });

    logger.info(`${LoggerMessages.infoMessages.exited} placeShipment`,{filepath: filePath})

}

const addShipmentProductLots = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} addShipmentProductLots`, {
      filepath: filePath,
    });
    const validationData =
      await shipmentValidator.addShipmentProductLots.validateAsync(req.body);
    const result = await shipmentServices.addShipmentProductLotsServices(validationData);
    res.status(httpStatus.OK).send({
      error: 0,
      msg: "New Shipment extracted successfully",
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
    const validationData =
      await shipmentValidator.deleteExtVendorShipment.validateAsync(req.body);
    const result = await shipmentServices.deleteExtVendorShipmentServices(validationData);
    res.status(httpStatus.OK).send({
      error: 0,
      msg: "Ext Vendor Shipment deleted successfully",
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
    const validationData =
      await shipmentValidator.deleteExtVendorShipmentProduct.validateAsync(req.body);
    const result = await shipmentServices.deleteExtVendorShipmentProductServices(validationData);
    res.status(httpStatus.OK).send({
      error: 0,
      msg: "Ext Vendor Shipment Product deleted successfully",
      data: result,
    });
    logger.info(`${LoggerMessages.infoMessages.exited} deleteExtVendorShipment`, {
      filepath: filePath,
    });
  };

const validateStock = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} validateStock`, {
      filepath: filePath,
    });
    const validationData =
      await shipmentValidator.validateStock.validateAsync(req.query);
    const result = await shipmentServices.validateStockServices(validationData);
    res.status(httpStatus.OK).send({
      error: 0,
      msg: "Stock validate successfully",
      data: result,
    });
    logger.info(`${LoggerMessages.infoMessages.exited} validateStock`, {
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
      msg: " Shipment Product id fetch successfully",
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
    //if(Object.keys(req.query).length !== 0 && req.query.action === 'check') {
        //console.log('check',Object.keys(req.query).length);
    //const result = await shipmentServices.checkShipmentLotsServices(req.query);
   // }else{
    const result = await shipmentServices.shipmentLotsServices(req.params);
   // }
    res.status(httpStatus.OK).send({
      error: 0,
      msg: "Shipment lots fetch successfully",
      data: result,
    });
    logger.info(`${LoggerMessages.infoMessages.exited} shipmentLots`, {
      filepath: filePath,
    });
};

const checkShipmentLots = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} shipmentLots`, {
      filepath: filePath,
    });
    //if(Object.keys(req.query).length !== 0 && req.query.action === 'check') {
        //console.log('check',Object.keys(req.query).length);
    const result = await shipmentServices.checkShipmentLotsServices(req.params);
   // }else{
    //const result = await shipmentServices.shipmentLotsServices(req.params);
   // }
    res.status(httpStatus.OK).send({
      error: 0,
      msg: "Shipment lots fetch successfully",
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
      msg: "Shipment Trace By order Id fetch successfully",
      data: result,
    });
    logger.info(`${LoggerMessages.infoMessages.exited} shipmentTraceByOrderId`, {
      filepath: filePath,
    });
};

const shipmentTraceByShipmentId = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} shipmentTraceByShipmentId`, {
      filepath: filePath,
    });
    const result = await shipmentServices.getShipmentTraceService(req.params);
    res.status(httpStatus.OK).send({
      error: 0,
      msg: "Shipment Trace By shipment Id fetch successfully",
      data: result,
    });
    logger.info(`${LoggerMessages.infoMessages.exited} shipmentTraceByShipmentId`, {
      filepath: filePath,
    });
};

const shipmentTraceGeoByShipmentId = async (req, res) => {
  logger.info(`${LoggerMessages.infoMessages.entered} shipmentTraceGeoByShipmentId`, {
    filepath: filePath,
  });
  const result = await shipmentServices.getShipmentGeoTraceService(req.params);
  res.status(httpStatus.OK).send({
    error: 0,
    msg: "Shipment Trace for Geo fetch successfully",
    data: result,
  });
  logger.info(`${LoggerMessages.infoMessages.exited} shipmentTraceGeoByShipmentId`, {
    filepath: filePath,
  });
};

const getShipmentIdByInvoiceNumber = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} getShipmentIdByInvoiceNumber`, {
      filepath: filePath,
    });
    const validationData =
      await shipmentValidator.getShipmentIdByInvoiceNumber.validateAsync(req.body);
    
    const result = await shipmentServices.getShipmentIdByInvoiceNumberServices(validationData);
    res.status(httpStatus.OK).send({
      error: 0,
      msg: "Shipment Id fetch successfully",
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
      msg: " Shipment Product Lots fetch successfully",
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
      msg: "Shipment Upload successfully",
      data: result,
    });
    logger.info(`${LoggerMessages.infoMessages.exited} uploadShipmentCsv`, {
      filepath: filePath,
    });
};

const updateShipmentDocument = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} updateShipmentDocument`, {
      filepath: filePath,
    });
    const validationData =
      await shipmentValidator.updateShipmentDocument.validateAsync(req.body);
    const result = await shipmentServices.updateShipmentDocumentServices(validationData);
    res.status(httpStatus.OK).send({
      error: 0,
      msg: "Shipment Document Updated successfully",
      data: result,
    });
    logger.info(`${LoggerMessages.infoMessages.exited} updateShipmentDocument`, {
      filepath: filePath,
    });
};

const updateReturnShipmentStock = async (req, res) => {
  logger.info(`${LoggerMessages.infoMessages.entered} updateShipmentDocument`, {
    filepath: filePath,
  });
  const validationData =
    await shipmentValidator.updateReturnShipmentStock.validateAsync(req.body);
  const result = await shipmentServices.updateReturnShipmentStockServices(validationData);
  res.status(httpStatus.OK).send({
    error: 0,
    msg: "Shipment return Stock Updated successfully",
    data: result,
  });
  logger.info(`${LoggerMessages.infoMessages.exited} updateReturnShipmentStock`, {
    filepath: filePath,
  });
};

const updateShipmentProductLot = async (req, res) => {
  logger.info(`${LoggerMessages.infoMessages.entered} updateShipmentProductLot`, {
    filepath: filePath,
  });
  const validationData =
    await shipmentValidator.updateShipmentProductLot.validateAsync(req.body);
  const result = await shipmentServices.updateShipmentProductLotServices(validationData);
  res.status(httpStatus.OK).send({
    error: 0,
    msg: "Shipment product lots Updated successfully",
    data: result,
  });
  logger.info(`${LoggerMessages.infoMessages.exited} updateShipmentProductLot`, {
    filepath: filePath,
  });
};

const getShipmentCertificate = async (req, res) => {
  logger.info(`${LoggerMessages.infoMessages.entered} getShipmentCertificate`, {
    filepath: filePath,
  });
  const validationData =
    await shipmentValidator.getShipmentCertificate.validateAsync(req.params);
  const result = await shipmentServices.getShipmentCertificateServices(validationData);
  res.status(httpStatus.OK).send({
    error: 0,
    msg: "Shipment Certificate fatched successfully",
    data: result,
  });
  logger.info(`${LoggerMessages.infoMessages.exited} getShipmentCertificate`, {
    filepath: filePath,
  });
};

const extVendorProductUpdate = async (req, res) => {
  logger.info(`${LoggerMessages.infoMessages.entered} extVendorProductUpdate`, {
    filepath: filePath,
  });
  const validationData =
    await shipmentValidator.extVendorProductUpdate.validateAsync(req.body);
  const result = await shipmentServices.extVendorProductUpdateServices(validationData);
  res.status(httpStatus.OK).send({
    error: 0,
    msg: "Ext vendor product updated successfully",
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
  const validationData =
    await shipmentValidator.extVendorUpdate.validateAsync(req.body);
  const result = await shipmentServices.extVendorUpdateServices(validationData);
  res.status(httpStatus.OK).send({
    error: 0,
    msg: "Ext vendor data updated successfully",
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
    msg: "Export Document data fetched successfully",
    data: result,
  });
  logger.info(`${LoggerMessages.infoMessages.exited} getExportDocumentShipmentId`, {
    filepath: filePath,
  });
};

const getShipmentDocument = async (req, res) => {
  logger.info(`${LoggerMessages.infoMessages.entered} getShipmentDocument`, {
    filepath: filePath,
  });
  const validationData =
    await shipmentValidator.getShipmentDocument.validateAsync(req.params);
  const result = await shipmentServices.getShipmentDocumentServices(validationData);
  res.status(httpStatus.OK).send({
    error: 0,
    msg: "Shipment Document data fetched successfully",
    data: result,
  });
  logger.info(`${LoggerMessages.infoMessages.exited} getShipmentDocument`, {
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
    msg: "Shipment reversal successfully",
    data: result,
  });
  logger.info(`${LoggerMessages.infoMessages.exited} updateReversalReceRejShipment`, {
    filepath: filePath,
  });
};

const getShipmentEmailUsers = async (req, res) => {
  logger.info(`${LoggerMessages.infoMessages.entered} getShipmentEmailUsers`, {
    filepath: filePath,
  });
  const validationData =
    await shipmentValidator.getShipmentEmailUsers.validateAsync(req.params);
  const result = await shipmentServices.getShipmentEmailUsersServices(validationData);
  res.status(httpStatus.OK).send({
    error: 0,
    msg: "Shipment email user fetched successfully",
    data: result,
  });
  logger.info(`${LoggerMessages.infoMessages.exited} getShipmentEmailUsers`, {
    filepath: filePath,
  });
};

const updateShipmentProductReceQty = async (req, res) => {
  logger.info(`${LoggerMessages.infoMessages.entered} updateShipmentProductReceQty`, {
    filepath: filePath,
  });
  const validationData =
    await shipmentValidator.updateShipmentProductReceQty.validateAsync(req.body);
  const result = await shipmentServices.updateShipmentProductReceQtyServices(validationData);
  res.status(httpStatus.OK).send({
    error: 0,
    msg: "Shipment received Qty Updated successfully",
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
    msg: "Validate Shipment Lot Existance successfully",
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
    msg: "Shipment Id fetched successfully",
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
  const dataVal = { shipmentId:req.params.shipmentId, orderId:req.query.orderId}
  const validationData =
    await shipmentValidator.ShipmentProductsByOrderId.validateAsync(dataVal);
  const result = await shipmentServices.getShipmentProductsByOrderIdServices(validationData);
  res.status(httpStatus.OK).send({
    error: 0,
    msg: "Shipment Id fetched successfully",
    data: result,
  });
  logger.info(`${LoggerMessages.infoMessages.exited} getShipmentProductsByOrderId`, {
    filepath: filePath,
  });
};

const getShipmentProductByShipmentId = async (req, res) => {
  logger.info(`${LoggerMessages.infoMessages.entered} getShipmentProductByShipmentId`, {
    filepath: filePath,
  });
  const validationData =
    await shipmentValidator.ShipmentProductByShipmentId.validateAsync(req.params);
  const result = await shipmentServices.getShipmentProductByShipmentIdServices(validationData);
  res.status(httpStatus.OK).send({
    error: 0,
    msg: "Shipment Products fetched successfully",
    data: result,
  });
  logger.info(`${LoggerMessages.infoMessages.exited} getShipmentProductByShipmentId`, {
    filepath: filePath,
  });
};


export default {
    rejectShipmentDocument,getNewShipmentCount, updateShipmentProduct, updateShipment, cancelShipment,placeShipment, addShipmentProductLots,deleteExtVendorShipment,deleteExtVendorShipmentProduct, validateStock, getShipmentProductId,
    shipmentLots,shipmentTraceByOrderId,shipmentTraceByShipmentId, getShipmentIdByInvoiceNumber,checkShipmentLots, checkProductLotsDuplicate,rejectShipment,uploadShipmentCsv,updateShipmentDocument,updateReturnShipmentStock,updateShipmentProductLot,getShipmentCertificate,extVendorProductUpdate,extVendorUpdate,getExportDocumentShipmentId,getShipmentDocument,updateReversalReceRejShipment,getShipmentEmailUsers,updateShipmentProductReceQty,validateShipmentLotExistence,getShipmentIdByAssetsId,getShipmentProductsByOrderId,shipmentTraceGeoByShipmentId,getShipmentProductByShipmentId
}
  
