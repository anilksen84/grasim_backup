import httpStatus from "http-status";
import { LoggerMessages } from '../../utils/Messages.js'
import { logger } from "../../config/logger.js";
import { fileURLToPath } from "url";
import shipmentServices from './shipmentService.js'
import shipmentValidator from './shipmentValidator.js'
var filePath = fileURLToPath(import.meta.url);

const getNewShipmentCount = async (req, res) => {
  logger.info(`${LoggerMessages.infoMessages.entered} getNewShipmentCount`, { filepath: filePath })
  const validationData = await shipmentValidator.getNewShipmentCount.validateAsync(req.body);
  const result = await shipmentServices.getNewShipmentCount(validationData);
  res.status(httpStatus.OK).send({
    error: 0,
    msg: "New Shipment extracted successfully",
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
  if (action.action == "download") {
    if (action.type == "incoming") {
      const result = await shipmentValidator.downloadShipmentsValidator.validateAsync({ id: action.companyId, searchText: action.searchText, shipmentStatus: action.shipmentStatus })
      const data = await shipmentServices.downloadIncomingShipments(result)
      res.send({
        success: true,
        msg: "Incoming Shipment Download",
        data: data
      })
    }
    if (action.type == "outgoing") {
      const result = await shipmentValidator.downloadShipmentsValidator.validateAsync({ id: action.companyId, searchText: action.searchText, shipmentStatus: action.shipmentStatus })
      const data = await shipmentServices.downloadOutgoingShipments(result)
      res.send({
        success: true,
        msg: "Outgoing Shipment Download",
        data: data
      })
    }
  }
  else {
    if (action.type == "incoming") {
      const result = await shipmentValidator.getShipmentsValidator.validateAsync({ id: action.companyId, searchText: action.searchText, fromDate: action.fromDate, toDate: action.toDate, pageSize: action.pageSize, pageNumber: action.pageNumber, shipmentStatus: action.shipmentStatus })
      const data = await shipmentServices.getIncomingShipments(result)
      res.send({
        success: true,
        msg: "Outgoing Shipment Download",
        data: data
      })
    }
    if (action.type == "outgoing") {
      const result = await shipmentValidator.getShipmentsValidator.validateAsync({ id: action.companyId, searchText: action.searchText, fromDate: action.fromDate, toDate: action.toDate, pageSize: action.pageSize, pageNumber: action.pageNumber, shipmentStatus: action.shipmentStatus })
      const data = await shipmentServices.getOutgoingShipments(result)
      res.send({
        success: true,
        msg: "Outgoing Shipment Download",
        data: data
      })
    }
  }
}

const deleteShipmentProductLots = async (req, res) => {
  const result = await shipmentValidator.deleteShipmentProductLotsValidator.validateAsync({ shipmentId: req.params.id, productLotId: req.params.productLotId, userId: req.body.userId })
  const data = await shipmentServices.deleteShipmentProductLots(result)
  res.send({
    success: true,
    msg: "Shipment Product Lot Deleted Successfully",
    data: {
      id: result.productLotId
    }
  })
}

const addShipment = async (req, res) => {
  const action = req.body
  // if (action.type == "Forest") {
  const result = await shipmentValidator.generateForestShipmentValidator.validateAsync(req.body);
  const data = await shipmentServices.generateForestShipment(result)
  res.send({
    success: true,
    msg: "Shipment Added Successfully",
    data: 1
  })
  // }
}

const getShipmentProducts = async (req, res) => {
  // TODO : GET COMPANY ID FROM LOGIN INFO
  //  Validator not required as company_key_id will be extracted from login info
  const data = await shipmentServices.getShipmentProducts(req.body)
  res.send({
    success: true,
    msg: "Shipment Products Fetched",
    data: data
  })
}

const getExternalVendorShipment = async (req, res) => {
  const result = await shipmentValidator.shipmentIdValidator.validateAsync({ shipmentId: req.query.shipmentId });
  const data = await shipmentServices.getExternalVendorShipmentFromShipmentId(result)
  res.send({
    success: true,
    msg: "External Shipment Products Fetched",
    data: data
  })

}

const addExternalShipmentProduct = async (req, res) => {
  // TODO : ADD VALIDATOR FUNCTION
  const id = await shipmentServices.addExternalShipmentProduct(req.body)
  res.send({
    success: true,
    msg: "Added External Shipment",
    data: {
      id
    }
  })
}

const receiveShipment = async (req, res) => {
  const action = req.body
  if (action.type == "multiple") {
    const result = await shipmentValidator.receiveMultipleShipmentValidator.validateAsync({ shipmentIds: req.body.shipmentIds, userId: req.body.userId })
    const data = await shipmentServices.receiveMultipleShipment(result)
    res.send({
      success: true,
      msg: "Shipments received successfully",
      data: data
    })
  } else {
    const result = await shipmentValidator.receiveShipmentValidator.validateAsync({ shipmentId: req.params.shipmentId, userId: req.body.userId })
    const data = await shipmentServices.receiveShipment(result)
    res.send({
      success: true,
      msg: "Shipment received successfully",
      data: data
    })
  }
}


export default { getNewShipmentCount, getExternalVendorShipment, addExternalShipmentProduct, getShipments, deleteShipmentProductLots, addShipment, getShipmentProducts, receiveShipment };