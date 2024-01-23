import httpStatus from "http-status";
import { LoggerMessages, orderErrorMessage } from '../../../utils/Messages.js'
import { logger } from "../../../config/logger.js"; 
import { fileURLToPath } from "url";
import  lookupsServices  from "./lookupsServices.js"
// import create

/**
 * User controller entry function
 *
 * @param {*} req - express HTTP request object
 * @param {*} res - express HTTP response object
 */

  var filePath = fileURLToPath(import.meta.url);


const getAllLabels = async (req, res) => {
      logger.info(`${LoggerMessages.infoMessages.entered} getAllLabels`,{filepath: filePath})
      const result = await lookupsServices.getAllLabels();
      res
        .status(httpStatus.OK)
        .send({ error: 0, msg: "Lable list extracted sucessfully", data: result })
        logger.info(`${LoggerMessages.infoMessages.exited} getAllLabels`,{filepath: filePath})
  };

const getAllGarmentTypes = async (req, res) => {
        logger.info(`${LoggerMessages.infoMessages.entered} getAllGarmentTypes`,{filepath: filePath})
      const result = await lookupsServices.getAllGarmentTypes();
      res
        .status(httpStatus.OK)
        .send({ error: 0, msg: "Garment list extracted successfully", data: result });
    logger.info(`${LoggerMessages.infoMessages.exited} getAllGarmentTypes`,{filepath: filePath})
  };
  const getProductTypes = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.exited} getProductTypes`,{filepath: filePath})
      const result = await  lookupsServices.getProductTypes();
      res
        .status(httpStatus.OK)
        .send({ error: 0, msg: "Products extracted successfully", data: result });
        logger.info(`${LoggerMessages.infoMessages.exited} getProductTypes`,{filepath: filePath})
  };
  export default {getAllGarmentTypes , getAllLabels, getProductTypes}