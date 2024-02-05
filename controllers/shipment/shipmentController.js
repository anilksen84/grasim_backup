import httpStatus from "http-status";
import { LoggerMessages, orderErrorMessage } from '../../utils/Messages.js'
import { logger } from "../../config/logger.js";
import { fileURLToPath } from "url";

import shipmentServices from './shipmentService.js'
import shipmentValidator from './shipmentValidator.js'
import { SHIPMENTS } from "../../helpers/commonStrings.js";
import ShipmentEntityMapper from "../../utils/entityMapper/ShipmentEntityMapper.js";
import ShipmentDTOMapper from "../../utils/dtoMapper/ShipmentDTOMapper.js";
import ExternalVendorShipmentDTOMapper from "../../utils/dtoMapper/ExternalVendorShipmentDTOMapper.js";
import { getNextIdToInsert, getStatus } from "../../helpers/commonFunctions.js";
var filePath = fileURLToPath(import.meta.url);


const viewShipment = async (req, res) => {
  logger.info(`${LoggerMessages.infoMessages.entered} viewShipment`, { filepath: filePath })
  if (req.query.type == SHIPMENTS.PRODUCT_LOTS) // TODO in query
  {
    const validationData = await shipmentValidator.viewShipment.validateAsync({ shipmentId: req.params.shipmentId });
    const result = await shipmentServices.getShipmentProductLotsByShipmentId(validationData);
    res.status(httpStatus.OK).send({
      error: 0,
      msg: SHIPMENTS.SHIPMENT_PRODUCTS,
      data: result,
    });
  }
  else if (req.query.type == SHIPMENTS.EXTERNAL_SHIPMENT) {
    const validationData = await shipmentValidator.viewShipment.validateAsync({ shipmentId: req.params.shipmentId });
    const result = await shipmentServices.getExternalShipmentDetails(validationData);
    // const responseData = new ExternalVendorShipmentDTOMapper().map(result)
    
    res.status(httpStatus.OK).send({
      error: 0,
      msg: SHIPMENTS.EXTERNAL_SHIPMENT_DETAILS,
      data: result,
    });
  }
  else {
    const validationData = await shipmentValidator.viewShipment.validateAsync({ shipmentId: req.params.shipmentId });
    const data = await shipmentServices.viewShipment(validationData);
    const responseData = new ShipmentDTOMapper().map(data.shipment[0],data.products)
    console.log("data.shipment[0]",data.shipment[0],"data.products",data.products)
    console.log("responseData",responseData)
    res.status(httpStatus.OK).send({
      error: 0,
      msg: SHIPMENTS.SHIPMENT_VIEW,
      data: responseData,
    });
  }
  logger.info(`${LoggerMessages.infoMessages.exited} viewShipment`, { filepath: filePath })
};

const getShipments = async (req, res) => {
  const action = req.query;
  const { companyId, userId } = req.user
  logger.info(`${LoggerMessages.infoMessages.entered} getShipments`, { filepath: filePath })
  if (action.type == SHIPMENTS.COUNT) {
    const validationData = await shipmentValidator.getNewShipmentCount.validateAsync(req.query);
    const result = await shipmentServices.getNewShipmentCount(validationData);
    res.status(httpStatus.OK).send({
      error: 0,
      msg: SHIPMENTS.NEW_SHIPMENT_COUNT,
      data: result,
    });
  }
  else if (action.action == SHIPMENTS.DOWNLOAD) {
    if (action.type == SHIPMENTS.INCOMING) {
      logger.info(`${LoggerMessages.infoMessages.entered} downloadIncomingShipments`, { filepath: filePath })
      const result = await shipmentValidator.downloadShipmentsValidator.validateAsync({ companyId, searchText: action.searchText, shipmentStatus: action.shipmentStatus })
      const data = await shipmentServices.downloadIncomingShipments(result)
      console.log("data",data)
      const responseData = data.map(result=>new ShipmentDTOMapper().map(result))
      res.status(httpStatus.OK)
        .send({
          success: true,
          msg: SHIPMENTS.FETCHED_SUCCESS_MESSAGE,
          data: responseData
        })
      logger.info(`${LoggerMessages.infoMessages.exited} downloadIncomingShipments`, { filepath: filePath })
    }
    if (action.type == SHIPMENTS.OUTGOING) {
      logger.info(`${LoggerMessages.infoMessages.entered} downloadOutgoingShipments`, { filepath: filePath })
      const result = await shipmentValidator.downloadShipmentsValidator.validateAsync({ companyId, searchText: action.searchText, shipmentStatus: action.shipmentStatus })
      const data = await shipmentServices.downloadOutgoingShipments(result)
      console.log("data",data)
      const responseData = data.map(result=>new ShipmentDTOMapper().map(result))
      console.log("responseData",responseData)
      res.status(httpStatus.OK)
        .send({
          success: true,
          msg: SHIPMENTS.FETCHED_SUCCESS_MESSAGE,
          data: responseData
        })
      logger.info(`${LoggerMessages.infoMessages.exited} downloadOutgoingShipments`, { filepath: filePath })
    }
  }
  else {
    if (action.type == SHIPMENTS.INCOMING) {
      logger.info(`${LoggerMessages.infoMessages.entered} getIncomingShipments`, { filepath: filePath })
      const result = await shipmentValidator.getShipmentsValidator.validateAsync({ companyId, searchText: action.searchText, fromDate: action.fromDate, toDate: action.toDate, pageSize: action.pageSize, pageNumber: action.pageNumber, shipmentStatus: action.shipmentStatus })
      const data = await shipmentServices.getIncomingShipments(result)
      console.log("getIncomingShipments",data)
      const responseData = data.filter((result) => getStatus(data.status, result.shipmentStatus)).map((result)=>new ShipmentDTOMapper().map(result))
  //.filter((shipment) => getStatus(shipment.status, result.shipmentStatus)).map((shipment) => 
  //new ShipmentDTOMapper().map(shipment))
      res.status(httpStatus.OK)
        .send({
          success: true,
          msg: SHIPMENTS.FETCHED_SUCCESS_MESSAGE,
          data: responseData
        })
      logger.info(`${LoggerMessages.infoMessages.exited} getIncomingShipments`, { filepath: filePath })
    }
    if (action.type == SHIPMENTS.OUTGOING) {
      logger.info(`${LoggerMessages.infoMessages.entered} getOutgoingShipments`, { filepath: filePath })
      const result = await shipmentValidator.getShipmentsValidator.validateAsync({ companyId, searchText: action.searchText, fromDate: action.fromDate, toDate: action.toDate, pageSize: action.pageSize, pageNumber: action.pageNumber, shipmentStatus: action.shipmentStatus })
      const data = await shipmentServices.getOutgoingShipments(result)
      res.status(httpStatus.OK)
        .send({
          success: true,
          msg: SHIPMENTS.FETCHED_SUCCESS_MESSAGE,
          data: data
        })
      logger.info(`${LoggerMessages.infoMessages.exited} getOutgoingShipments`, { filepath: filePath })
    }
  }
  logger.info(`${LoggerMessages.infoMessages.exited} getShipments`, { filepath: filePath })
}

const deleteShipmentProductLots = async (req, res) => {
  logger.info(`${LoggerMessages.infoMessages.entered} deleteShipmentProductLots`, { filepath: filePath })
  const { companyId, userId } = req.user
  const result = await shipmentValidator.deleteShipmentProductLotsValidator.validateAsync({ shipmentId: req.params.shipmentId, productLotId: req.params.productLotId, userId })
  await shipmentServices.deleteShipmentProductLots(result)
  res.status(httpStatus.OK)
    .send({
      success: true,
      msg: SHIPMENTS.DELETED_SUCCESS_MESSAGE,
      data: {
        id: result.productLotId
      }
    })
  logger.info(`${LoggerMessages.infoMessages.exited} deleteShipmentProductLots`, { filepath: filePath })
}

const createShipment = async (req, res) => {
  const action = req.body
  logger.info(`${LoggerMessages.infoMessages.entered} createShipment1`, { filepath: filePath })
  const { companyId, userId } = req.user
  if (action.type == SHIPMENTS.FOREST) {
    logger.info(`${LoggerMessages.infoMessages.entered} generateForestShipment`, { filepath: filePath })
    const result = await shipmentValidator.generateForestShipmentValidator.validateAsync({
      shipmentId: req.body.shipmentId,
      forestId: req.body.forestId,
      companyId,// TODO : TO EXTRACT COMPANY ID FROM LOGIN DETAILS
      userId// TODO : TO EXTRACT USER ID FROM LOGIN DETAILS
    });
    await shipmentServices.createForestShipment(result)
    res.status(httpStatus.OK)
      .send({
        success: true,
        msg: SHIPMENTS.ADDED_SUCCESS_MESSAGE,
        data: 1
      })
    logger.info(`${LoggerMessages.infoMessages.exited} generateForestShipment`, { filepath: filePath })
  } else {
    logger.info(`${LoggerMessages.infoMessages.entered} createShipment`, { filePath: filePath })
    // const shipmentProductId = req.params.productId;
    const { invoiceNumber, invoiceDate, shipmentTransportMode, shipmentDescription, buyerCompanyKeyId
      , sellerCompanyKeyId, sellerCompanyTypeName, buyerCompanyBuId, sellerCompanyBuId, forestCompanyKeyId, userId } = req.body
    const validationData = await shipmentValidator.createShipment.validateAsync({
      invoiceNumber, invoiceDate, shipmentTransportMode, shipmentDescription, buyerCompanyKeyId
      , sellerCompanyKeyId, sellerCompanyTypeName, buyerCompanyBuId, sellerCompanyBuId, forestCompanyKeyId, userId
    });
    const entityData = new ShipmentEntityMapper().map(validationData)
    console.log("entityData",entityData)
    const result = await shipmentServices.createShipment(entityData)
    res.status(httpStatus.OK).send({
      error: 0,
      msg: SHIPMENTS.SHIPMENT_CREATED,
      data: result,
    });
    logger.info(`${LoggerMessages.infoMessages.exited} createShipment`, { filePath: filePath })
  }
  logger.info(`${LoggerMessages.infoMessages.exited} createShipment`, { filepath: filePath })
}

const getShipmentProducts = async (req, res) => {
  // TODO : GET COMPANY ID FROM LOGIN INFO
  //  Validator not required as company_key_id will be extracted from login info
  logger.info(`${LoggerMessages.infoMessages.entered} getShipmentProducts`, { filepath: filePath })
  const data = await shipmentServices.getShipmentProducts(req.user)
  res.status(httpStatus.OK)
    .send({
      success: true,
      msg: SHIPMENTS.FETCHED_SUCCESS_MESSAGE,
      data: data
    })
  logger.info(`${LoggerMessages.infoMessages.exited} getShipmentProducts`, { filepath: filePath })
}

const getExternalVendorShipment = async (req, res) => {
  logger.info(`${LoggerMessages.infoMessages.entered} getExternalVendorShipment`, { filepath: filePath })
  const result = await shipmentValidator.shipmentIdValidator.validateAsync({ shipmentId: req.query.shipmentId });
  const data = await shipmentServices.getExternalVendorShipmentFromShipmentId(result)
  console.log("DATA", data)
  const responseData = new ExternalVendorShipmentDTOMapper().map(data[0])
  res.status(httpStatus.OK)
    .send({
      success: true,
      msg: SHIPMENTS.FETCHED_SUCCESS_MESSAGE,
      data: responseData
    })
  logger.info(`${LoggerMessages.infoMessages.exited} getExternalVendorShipment`, { filepath: filePath })

}

const addExternalShipmentProduct = async (req, res) => {
  // TODO : ADD VALIDATOR FUNCTION AFTER IMPLEMENTING ENTITY AND DTO
  const { companyId, userId } = req.user
  req.body.created_by = userId
  logger.info(`${LoggerMessages.infoMessages.entered} addExternalShipmentProduct`, { filepath: filePath })
  const id = await shipmentServices.addExternalShipmentProduct(req.body)
  res.status(httpStatus.OK)
    .send({
      success: true,
      msg: SHIPMENTS.ADDED_SUCCESS_MESSAGE,
      data: {
        id
      }
    })
  logger.info(`${LoggerMessages.infoMessages.exited} addExternalShipmentProduct`, { filepath: filePath })
}

const patchShipment = async (req, res) => {
 const action = req.query
  const { companyId, userId } = req.user
  
  //const {reason,shipmentId,type} = req.body
  
  logger.info(`${LoggerMessages.infoMessages.entered} patchShipment`, { filepath: filePath })

  const validationData = await shipmentValidator.cancelShipment.validateAsync({userId,reason,shipmentId,type});

  if(req.body.type == SHIPMENTS.CANCEL_SHIPMENT){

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


  else if (action.type == SHIPMENTS.BULK && req.body.receive == true) {
    logger.info(`${LoggerMessages.infoMessages.entered} receiveMultipleShipment`, { filepath: filePath })
    const result = await shipmentValidator.receiveMultipleShipmentValidator.validateAsync({ shipmentIds: req.body.shipmentIds, userId })
    const data = await shipmentServices.receiveMultipleShipment(result)
    res.send({
      success: true,
      msg: SHIPMENTS.RECEIVED_SUCCESS_MESSAGE,
      data: data
    })
    logger.info(`${LoggerMessages.infoMessages.exited} receiveMultipleShipment`, { filepath: filePath })
  }
  else if (req.body.action == SHIPMENTS.LINK) {
    const validationData = await shipmentValidator.linkUnlinkShipment.validateAsync({action,shipmentId: req.body.shipmentId,orderId: req.body.orderId,userId});
    const result = await shipmentServices.linkShipment(validationData);
    res.status(httpStatus.OK).send({
      error: 0,
      msg: SHIPMENTS.SHIPMENT_LINK,
      data: result,
    });
  }
  else if (req.body.action == SHIPMENTS.UNLINK) {
    console.log("HERE",req.body)
    const validationData = await shipmentValidator.linkUnlinkShipment.validateAsync({action,shipmentId: req.body.shipmentId,orderId: req.body.orderId,userId});
    const result = await shipmentServices.unlinkShipment(validationData);
    res.status(httpStatus.OK).send({
      error: 0,
      msg: SHIPMENTS.SHIPMENT_UNLINK,
      data: result[0],
    });
  }
  else {
    const validationData = await shipmentValidator.patchShipment.validateAsync(req.body);
    const result = await shipmentServices.patchShipment(validationData);
    res.status(httpStatus.OK).send({
      error: 0,
      msg: SHIPMENTS.PATCH_SHIPMENT,
      data: result,
    });
  }

  logger.info(`${LoggerMessages.infoMessages.exited} patchShipment`, { filepath: filePath })
}

const patchShipmentById = async (req, res) => {
  const { companyId, userId } = req.user
  logger.info(`${LoggerMessages.infoMessages.entered} patchShipmentById`, { filepath: filePath })
  logger.info(`${LoggerMessages.infoMessages.entered} receiveShipment`, { filepath: filePath })
  const result = await shipmentValidator.receiveShipmentValidator.validateAsync({ shipmentId: req.params.shipmentId, userId })
  const data = await shipmentServices.receiveShipment(result)
  res.status(httpStatus.OK)
    .send({
      success: true,
      msg: SHIPMENTS.RECEIVED_SUCCESS_MESSAGE,
      data: data
    })
  logger.info(`${LoggerMessages.infoMessages.exited} receiveShipment`, { filepath: filePath })
  logger.info(`${LoggerMessages.infoMessages.exited} patchShipmentById`, { filepath: filePath })
}



const deleteShipment = async (req, res) => {
  logger.info(`${LoggerMessages.infoMessages.entered} deleteShipment`, { filepath: filePath })
  // const shipmentId = req.params.id;
  const {userId } = req.user
  const validationData = await shipmentValidator.deleteShipment.validateAsync({shipmentId:req.body.shipmentId,userId});
  const result = await shipmentServices.deleteShipment(validationData);
  res.status(httpStatus.OK).send({
    error: 0,
    msg: SHIPMENTS.SHIPMENT_DELETED,
    data: result,
  });
  logger.info(`${LoggerMessages.infoMessages.exited} deleteShipment`, { filepath: filePath })
};
const addShipmentProduct = async (req, res) => {
  logger.info(`${LoggerMessages.infoMessages.entered} addShipmentProduct`, { filepath: filePath })
  const shipmentId = req.params.shipmentId
   const {userId } = req.user
  const { productLotNumber, productId, productDescription, productQty, productUom, blendPercentage } = req.body
  const validationData = await shipmentValidator.addShipmentProduct.validateAsync({ shipmentId, productLotNumber, productId, productDescription, productQty, productUom, blendPercentage, userId });
  const result = await shipmentServices.addShipmentProduct(validationData);
  res.status(httpStatus.OK).send({
    error: 0,
    msg: SHIPMENTS.ADDED_SHIPMENT_PRODUCT,
    data: result,
  });
  logger.info(`${LoggerMessages.infoMessages.exited} addShipmentProduct`, { filepath: filePath })
};

const deleteShipmentProduct = async (req, res) => {
  logger.info(`${LoggerMessages.infoMessages.entered} deleteShipmentProduct`, { filepath: filePath })
  const shipmentId = req.params.shipmentId;
  const shipmentProductId = req.params.productId
  const { userId } = req.user
  const validationData = await shipmentValidator.deleteShipmentProduct.validateAsync({ shipmentId, shipmentProductId, userId });
 // validationData.userId = req.user.userId;
  const result = await shipmentServices.deleteShipmentProduct(validationData);
  res.status(httpStatus.OK).send({
    error: 0,
    msg: SHIPMENTS.SHIPMENT_PRODUCT_DELETED,
    data: result,
  });
  logger.info(`${LoggerMessages.infoMessages.exited} deleteShipmentProduct`, { filepath: filePath })
};

// TODO : CREATE A EXTERNAL SHIPMENT ENTITY
const createExtShipment = async (req, res) => {
  const { userId } = req.user
  logger.info(`${LoggerMessages.infoMessages.entered} createExtShipment`, { filePath: filePath })
  const { shipmentId, invoiceNumber, invoiceDate, orderNumber, shipmentTransportMode, shipmentDescription, buyerCompanyKeyId, sellerCompanyKeyId, sellerCompanyTypeName, shipmentDate } = req.body;
  const validationData = await shipmentValidator.createExtShipment.validateAsync({
    shipmentId, invoiceNumber, invoiceDate, orderNumber, shipmentTransportMode, shipmentDescription, buyerCompanyKeyId, sellerCompanyKeyId, sellerCompanyTypeName, shipmentDate, userId
  });

  const result = await shipmentServices.createExtShipment(validationData);
  res.status(httpStatus.OK).send({
    error: 0,
    msg: SHIPMENTS.EXTERNAL_SHIPMENT_CREATED,
    data: result,
  });
  logger.info(`${LoggerMessages.infoMessages.exited} createExtShipment`, { filePath: filePath })
};

// TODO : CREATE EXTERNAL SHIPMENT DAO
const viewExtShipment = async (req, res) => {
  logger.info(`${LoggerMessages.infoMessages.entered} viewExtShipment`, { filePath: filePath })
  const shipmentProductId = req.params.productId;
  const validationData = await shipmentValidator.viewExtShipment.validateAsync({ shipmentProductId });
  const result = await shipmentServices.viewExtShipment(validationData)
  res.status(httpStatus.OK).send({
    error: 0,
    msg: SHIPMENTS.SHIPMENT_VIEW,
    data: result,
  });
  logger.info(`${LoggerMessages.infoMessages.exited} viewExtShipment`, { filePath: filePath })
}

// const viewTxnCertificate = async (req,res) =>{
//   logger.info(`${LoggerMessages.infoMessages.entered} viewExtShipment`, {filePath:filePath})
//   const shipmentId = req.params.id;
//   console.log("shipmentId",shipmentId)
//   const validationData = await shipmentValidator.viewShipment.validateAsync({shipmentId});
//   const result = await shipmentServices.viewTxnCertificate(validationData)
//   res.status(httpStatus.OK).send({
//       error:0,
//       msg:"successfully the details for external shipment",
//       data:result,
//   });
//   logger.info(`${LoggerMessages.infoMessages.exited} viewExtShipment`, {filePath:filePath})
// }
const getUom = async (req, res) => {
 const id = req.params.id;
 const unitMapType = req.query.type
 const companyKeyId = req.user.companyId
  logger.info(`${LoggerMessages.infoMessages.entered} getUom`,{filepath: filePath})
    const result = await shipmentServices.getUom({id,unitMapType,companyKeyId});
    res
      .status(httpStatus.OK)
      .send({ error: 0, msg: SHIPMENTS.UOM_LIST, data: result });
  logger.info(`${LoggerMessages.infoMessages.exited} getUom`,{filepath: filePath})
};
export default {
  getShipments, viewShipment, patchShipment, deleteShipment, addShipmentProduct, deleteShipmentProduct, createExtShipment,
  viewExtShipment, createShipment, patchShipmentById, getExternalVendorShipment, addExternalShipmentProduct, deleteShipmentProductLots, createShipment, getShipmentProducts
  // shipmentLots, shipmentTraceByOrderId, getShipmentIdByInvoiceNumber, checkProductLotsDuplicate, uploadShipmentCsv, updateReturnShipmentStock, patchShipmentProductLot, extVendorProductUpdate, extVendorUpdate, getExportDocumentShipmentId, updateReversalReceRejShipment, updateShipmentProductReceQty, validateShipmentLotExistence, getShipmentIdByAssetsId, getShipmentProductsByOrderId,getShipmentById,patchShipment //getNewShipmentCount
};
