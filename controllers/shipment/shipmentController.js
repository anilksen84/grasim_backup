import httpStatus from "http-status";
import { LoggerMessages } from '../../utils/Messages.js'
import { logger } from "../../config/logger.js";
import { fileURLToPath } from "url";
import shipmentServices from './shipmentService.js'
import shipmentValidator from './shipmentValidator.js'
import { SHIPMENTS } from "../../helpers/commonStrings.js";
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

const viewShipment = async (req, res) => {
  logger.info(`${LoggerMessages.infoMessages.entered} viewShipment`, { filepath: filePath })
  const validationData = await shipmentValidator.getNewShipmentCount.validateAsync(req.body);
  const result = await shipmentServices.getNewShipmentCount(validationData);
  res.status(httpStatus.OK).send({
    error: 0,
    msg: "Shipment details extracted successfully",
    data: result,
  });
  logger.info(`${LoggerMessages.infoMessages.exited} viewShipment`, { filepath: filePath })
};

const getShipments = async (req, res) => {
  const action = req.query;
  const { companyId, userId } = req.user
  logger.info(`${LoggerMessages.infoMessages.entered} getShipments`, { filepath: filePath })
  if (action.action == SHIPMENTS.DOWNLOAD) {
    if (action.type == SHIPMENTS.INCOMING) {
      logger.info(`${LoggerMessages.infoMessages.entered} downloadIncomingShipments`, { filepath: filePath })
      const result = await shipmentValidator.downloadShipmentsValidator.validateAsync({ companyId, searchText: action.searchText, shipmentStatus: action.shipmentStatus })
      const data = await shipmentServices.downloadIncomingShipments(result)
      res.status(httpStatus.OK)
        .send({
          success: true,
          msg: SHIPMENTS.FETCHED_SUCCESS_MESSAGE,
          data: data
        })
      logger.info(`${LoggerMessages.infoMessages.exited} downloadIncomingShipments`, { filepath: filePath })
    }
    if (action.type == SHIPMENTS.OUTGOING) {
      logger.info(`${LoggerMessages.infoMessages.entered} downloadOutgoingShipments`, { filepath: filePath })
      const result = await shipmentValidator.downloadShipmentsValidator.validateAsync({ companyId, searchText: action.searchText, shipmentStatus: action.shipmentStatus })
      const data = await shipmentServices.downloadOutgoingShipments(result)
      res.status(httpStatus.OK)
        .send({
          success: true,
          msg: SHIPMENTS.FETCHED_SUCCESS_MESSAGE,
          data: data
        })
      logger.info(`${LoggerMessages.infoMessages.exited} downloadOutgoingShipments`, { filepath: filePath })
    }
  }
  else {
    if (action.type == SHIPMENTS.INCOMING) {
      logger.info(`${LoggerMessages.infoMessages.entered} getIncomingShipments`, { filepath: filePath })
      const result = await shipmentValidator.getShipmentsValidator.validateAsync({ companyId, searchText: action.searchText, fromDate: action.fromDate, toDate: action.toDate, pageSize: action.pageSize, pageNumber: action.pageNumber, shipmentStatus: action.shipmentStatus })
      const data = await shipmentServices.getIncomingShipments(result)
      res.status(httpStatus.OK)
        .send({
          success: true,
          msg: SHIPMENTS.FETCHED_SUCCESS_MESSAGE,
          data: data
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
  logger.info(`${LoggerMessages.infoMessages.entered} createShipment`, { filepath: filePath })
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
    // TODO : ADD OTHER POST REQUESTS
    res.send({
      msg: "TODO"
    })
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
  res.status(httpStatus.OK)
    .send({
      success: true,
      msg: SHIPMENTS.FETCHED_SUCCESS_MESSAGE,
      data: data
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
  logger.info(`${LoggerMessages.infoMessages.entered} patchShipment`, { filepath: filePath })

  if (action.type == SHIPMENTS.BULK && req.body.receive == true) {
    logger.info(`${LoggerMessages.infoMessages.entered} receiveMultipleShipment`, { filepath: filePath })
    const result = await shipmentValidator.receiveMultipleShipmentValidator.validateAsync({ shipmentIds: req.body.shipmentIds, userId })

    const data = await shipmentServices.receiveMultipleShipment(result)
    res.send({
      success: true,
      msg: SHIPMENTS.RECEIVED_SUCCESS_MESSAGE,
      data: data
    })
    logger.info(`${LoggerMessages.infoMessages.exited} receiveMultipleShipment`, { filepath: filePath })
  } else {
    // TODO : ADD OTHER PATCH REQUESTS
    res.send({
      msg: "TODO"
    })
  }
  logger.info(`${LoggerMessages.infoMessages.exited} patchShipment`, { filepath: filePath })
}

const patchShipmentById = async (req, res) => {
  const { companyId, userId } = req.user
  logger.info(`${LoggerMessages.infoMessages.entered} patchShipmentById`, { filepath: filePath })
  if (req.body.receive == true) {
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
  }
  else {
    // TODO : TO IMPLEMENT OTHER PATCH BY ID REQUEST
  }
  logger.info(`${LoggerMessages.infoMessages.exited} patchShipmentById`, { filepath: filePath })
}


export default { getNewShipmentCount, patchShipmentById, getExternalVendorShipment, addExternalShipmentProduct, getShipments, deleteShipmentProductLots, createShipment, getShipmentProducts, patchShipment };