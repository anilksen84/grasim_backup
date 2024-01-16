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
      const result = await shipmentValidator.downloadShipmentsValidator.validateAsync({ id: action.company_id, search_text: action.search_text, shipment_status: action.shipment_status })
      const data = await shipmentServices.downloadIncomingShipments(result.id, result.search_text, result.shipment_status)
      res.send({
        success: true,
        msg: "Incoming Shipment Download",
        data: data
      })
    }
    if (action.type == "outgoing") {
      const result = await shipmentValidator.downloadShipmentsValidator.validateAsync({ id: action.company_id, search_text: action.search_text, shipment_status: action.shipment_status })
      const data = await shipmentServices.downloadOutgoingShipments(result.id, result.search_text, result.shipment_status)
      res.send({
        success: true,
        msg: "Outgoing Shipment Download",
        data: data
      })
    }
  } else {
    if (action.type == "incoming") {
      const result = await shipmentValidator.getShipmentsValidator.validateAsync({ id: action.company_id, search_text: action.search_text, from_date: action.from_date, to_date: action.to_date, page_size: action.page_size, page_number: action.page_number, shipment_status: action.shipment_status })
      const data = await shipmentServices.getIncomingShipments(result.id, result.search_text, result.from_date, result.to_date, result.page_size, result.page_number, result.shipment_status)
      res.send({
        success: true,
        msg: "Outgoing Shipment Download",
        data: data
      })
    }
    if (action.type == "outgoing") {
      const result = await shipmentValidator.getShipmentsValidator.validateAsync({ id: action.company_id, search_text: action.search_text, from_date: action.from_date, to_date: action.to_date, page_size: action.page_size, page_number: action.page_number, shipment_status: action.shipment_status })
      const data = await shipmentServices.getOutgoingShipments(result.id, result.search_text, result.from_date, result.to_date, result.page_size, result.page_number, result.shipment_status)
      res.send({
        success: true,
        msg: "Outgoing Shipment Download",
        data: data
      })
    }
  }
}

export default { getNewShipmentCount, getShipments };