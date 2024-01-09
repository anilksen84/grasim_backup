import httpStatus from "http-status";
import { LoggerMessages, orderErrorMessage } from '../../utils/Messages.js'
import { logger } from "../../config/logger.js"; 
import { fileURLToPath } from "url";
import shipmentServices from './shipmentService.js'
import shipmentValidator from './shipmentValidator.js'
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

  const viewShipment = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} viewShipment`,{filepath: filePath})
      const validationData = await shipmentValidator.getNewShipmentCount.validateAsync(req.body);
      const result = await shipmentServices.getNewShipmentCount(validationData);
      res.status(httpStatus.OK).send({
        error: 0,
        msg: "Shipment details extracted successfully",
        data: result,
      });
    logger.info(`${LoggerMessages.infoMessages.exited} viewShipment`,{filepath: filePath})
  };

export default {getNewShipmentCount};