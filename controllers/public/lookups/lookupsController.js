import { fileURLToPath } from "url";
import { logger } from "../../../config/logger.js";
import { LoggerMessages, lookupsMessage } from "../../../utils/Messages.js";
import apiError from "../../../utils/api-error.js";
import lookupsServices from "../lookups/lookupsServices.js";
import httpStatus from 'http-status';
/*------------------------to fetch file path from where the log is logged and pass it to logger ----------------------------*/
var errorContext = fileURLToPath(import.meta.url);

/*---------------------------GET CONTROLLERS---------------------------*/
//CONTROLLER TO GET BIRLA FIBRE
const getBirlaFibre = async (req, res, next) => {
  logger.info(`${LoggerMessages.infoMessages.entered}getBirlaFibre`, {
    errorContext: errorContext,
  });
  //Variable Declration
  var data = "";
  var successMessage = "";
  //Service Call
  data = await lookupsServices.birlaFibre();
  //Setting Success Message
  successMessage = lookupsMessage.success.fetchData;
  // Send Responce
  res.send({
    error: 0,
    message: successMessage,
    data : data
  });
  logger.info(`${LoggerMessages.infoMessages.exited}getBirlaFibre`, {
    errorContext: errorContext,
  });
};

//CONTROLLER TO GET INDITEX BRANDS
const getInditexBrands = async (req, res, next) => {
    logger.info(`${LoggerMessages.infoMessages.entered}getInditexBrands`, {
      errorContext: errorContext,
    });
    //Variable Declration
    var data = "";
    var successMessage = "";
    //Service Call
    data = await lookupsServices.inditexBrands();
    //Setting Success Message
    successMessage = lookupsMessage.success.fetchData;
    // Send Responce
    res.send({
      error: 0,
      message: successMessage,
      data : data
    });
    logger.info(`${LoggerMessages.infoMessages.exited}getInditexBrands`, {
      errorContext: errorContext,
    });
};

//CONTROLLER TO GET LIST OF TRF PRODUCT TYPES
const getTrfProductTypes = async (req, res, next) => {
    logger.info(`${LoggerMessages.infoMessages.entered}getTrfProductTypes`, {
      errorContext: errorContext,
    });
    //Variable Declration
    var data = "";
    var successMessage = "";
    //Service Call
    data = await lookupsServices.trfProductTypes();
    //Setting Success Message
    successMessage = lookupsMessage.success.fetchData;
    // Send Responce
    res.send({
      error: 0,
      message: successMessage,
      data : data
    });
    logger.info(`${LoggerMessages.infoMessages.exited}getTrfProductTypes`, {
      errorContext: errorContext,
    });
};





export default {
  getBirlaFibre,
  getInditexBrands,
  getTrfProductTypes
};
