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

import {getAllGarmentTypeServices,getAllLableListServices,getProductTypeServices} from "./lookupsServices.js"

  var filePath = fileURLToPath(import.meta.url);


const getAllLableList = async (req, res) => {
    try {
      const result = await getAllLableListServices();
      res
        .status(httpStatus.OK)
        .send({ error: 0, msg: "Lable list extracted sucessfully", data: result });
    } catch (err) {
      // console.error(":==================:", err, ":==========:");
      if (err.isJoi) {
        const errorMessage =
          err.details && err.details.length > 0
            ? `${err.details[0].path.join(".")} ${err.details[0].message}`
            : "Validation error";
        console.log("errorMessage", errorMessage);
        res
          .status(httpStatus.INTERNAL_SERVER_ERROR)
          .send({ error: 1, msg: errorMessage, data: null });
      } else {
        // For other types of errors, use a generic error message.
        console.log("errorMessage last else", err.message);
        res
          .status(httpStatus.INTERNAL_SERVER_ERROR)
          .send({ error: 1, msg: err.message, data: null });
      }
    }
  };

const getAllGarmentType = async (req, res) => {
    try {
        logger.info(`${LoggerMessages.infoMessages.entered} vieworder`,{filepath: filePath})
      //const { order_number, order_companykeyid } = req.query;
      // console.log("req.body",req.body);
      // console.log("order_number",order_number,"order_companykeyid",order_companykeyid);
      // console.log("validationData",validationData);
      const result = await getAllGarmentTypeServices();
      res
        .status(httpStatus.OK)
        .send({ error: 0, msg: "Garment list extracted sucessfully", data: result });
    } catch (err) {
      // console.error(":==================:", err, ":==========:");
      if (err.isJoi) {
        const errorMessage =
          err.details && err.details.length > 0
            ? `${err.details[0].path.join(".")} ${err.details[0].message}`
            : "Validation error";
            logger.error(`${LoggerMessages.errorMessages.validationError}${errorMessage}`,{filepath: filePath});
        console.log("errorMessage", errorMessage);
        res
          .status(httpStatus.INTERNAL_SERVER_ERROR)
          .send({ error: 1, msg: errorMessage, data: null });
      } else {
        logger.error(`${LoggerMessages.errorMessages.otherError}${err.message}`,{filepath: filePath});
        // For other types of errors, use a generic error message.
        console.log("errorMessage last else", err.message);
        res
          .status(httpStatus.INTERNAL_SERVER_ERROR)
          .send({ error: 1, msg: err.message, data: null });
      }
    }
    logger.info(`${LoggerMessages.infoMessages.exited} vieworder`,{filepath: filePath})
  };
  const getProductType = async (req, res) => {
    try {
      //const { order_number, order_companykeyid } = req.query;
      // console.log("req.body",req.body);
      // console.log("order_number",order_number,"order_companykeyid",order_companykeyid);
      // console.log("validationData",validationData);
      const result = await getProductTypeServices();
      res
        .status(httpStatus.OK)
        .send({ error: 0, msg: "Products extracted successfully", data: result });
    } catch (err) {
      // console.error(":==================:", err, ":==========:");
      if (err.isJoi) {
        const errorMessage =
          err.details && err.details.length > 0
            ? `${err.details[0].path.join(".")} ${err.details[0].message}`
            : "Validation error";
        console.log("errorMessage", errorMessage);
        res
          .status(httpStatus.INTERNAL_SERVER_ERROR)
          .send({ error: 1, msg: errorMessage, data: null });
      } else {
        // For other types of errors, use a generic error message.
        console.log("errorMessage last else", err.message);
        res
          .status(httpStatus.INTERNAL_SERVER_ERROR)
          .send({ error: 1, msg: err.message, data: null });
      }
    }
  };
  export {getAllGarmentType , getAllLableList, getProductType}
