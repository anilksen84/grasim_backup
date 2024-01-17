import httpStatus from "http-status";
import { LoggerMessages, orderErrorMessage } from '../../../utils/Messages.js'
import { logger } from "../../../config/logger.js"; 
import { fileURLToPath } from "url";
// import create

/**
 * User controller entry function
 *
 * @param {*} req - express HTTP request object
 * @param {*} res - express HTTP response object
 */

import {getAllGarmentTypesServices,getAllLabelsServices,getProductTypesServices} from "./lookUpsServices.js"

  var filePath = fileURLToPath(import.meta.url);


const getAllLabels = async (req, res) => {
      logger.info(`${LoggerMessages.infoMessages.entered} getAllLabels`,{filepath: filePath})
      const result = await getAllLabelsServices();
      res
        .status(httpStatus.OK)
        .send({ error: 0, msg: "Lable list extracted sucessfully", data: result })
        logger.info(`${LoggerMessages.infoMessages.exited} getAllLabels`,{filepath: filePath})
  };

const getAllGarmentTypes = async (req, res) => {
        logger.info(`${LoggerMessages.infoMessages.entered} getAllGarmentTypes`,{filepath: filePath})
      //const { order_number, order_companykeyid } = req.query;
      // console.log("req.body",req.body);
      // console.log("order_number",order_number,"order_companykeyid",order_companykeyid);
      // console.log("validationData",validationData);
      const result = await getAllGarmentTypesServices();
      res
        .status(httpStatus.OK)
        .send({ error: 0, msg: "Garment list extracted sucessfully", data: result });
    logger.info(`${LoggerMessages.infoMessages.exited} getAllGarmentTypes`,{filepath: filePath})
  };
  const getProductTypes = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.exited} getProductTypes`,{filepath: filePath})

      //const { order_number, order_companykeyid } = req.query;
      // console.log("req.body",req.body);
      // console.log("order_number",order_number,"order_companykeyid",order_companykeyid);
      // console.log("validationData",validationData);
      const result = await getProductTypesServices();
      res
        .status(httpStatus.OK)
        .send({ error: 0, msg: "Products extracted successfully", data: result });
        logger.info(`${LoggerMessages.infoMessages.exited} getProductTypes`,{filepath: filePath})
  };
  export {getAllGarmentTypes , getAllLabels, getProductTypes}