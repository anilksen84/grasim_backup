import httpStatus from "http-status";
import { LoggerMessages, lookupsMessage } from '../../../utils/Messages.js'
import { logger } from "../../../config/logger.js";
import { fileURLToPath } from "url";
import lookupsServices from "./lookupsServices.js"
import apiError from "../../../utils/api-error.js";
import CompanyDTOMapper from "../../../utils/dtoMapper/CompanyDTOMapper.js";
import CompanyRolesDTOMapper from  "../../../utils/dtoMapper/CompanyRolesDTOMapper.js";
/*------------------------to fetch file path from where the log is logged and pass it to logger ----------------------------*/
var errorContext = fileURLToPath(import.meta.url);
// import create

/**
 * User controller entry function
 *
 * @param {*} req - express HTTP request object
 * @param {*} res - express HTTP response object
 */

var filePath = fileURLToPath(import.meta.url);


const getAllLabels = async (req, res) => {
  logger.info(`${LoggerMessages.infoMessages.entered} getAllLabels`, { filepath: filePath })
  const result = await lookupsServices.getAllLabels();
  res
    .status(httpStatus.OK)
    .send({ error: 0, msg: "Lable list extracted sucessfully", data: result })
  logger.info(`${LoggerMessages.infoMessages.exited} getAllLabels`, { filepath: filePath })
};

const getAllGarmentTypes = async (req, res) => {
  logger.info(`${LoggerMessages.infoMessages.entered} getAllGarmentTypes`, { filepath: filePath })
  const result = await lookupsServices.getAllGarmentTypes();
  res
    .status(httpStatus.OK)
    .send({ error: 0, msg: "Garment list extracted successfully", data: result });
  logger.info(`${LoggerMessages.infoMessages.exited} getAllGarmentTypes`, { filepath: filePath })
};
const getProductTypes = async (req, res) => {
  logger.info(`${LoggerMessages.infoMessages.exited} getProductTypes`, { filepath: filePath })
  const result = await lookupsServices.getProductTypes();
  res
    .status(httpStatus.OK)
    .send({ error: 0, msg: "Products extracted successfully", data: result });
  logger.info(`${LoggerMessages.infoMessages.exited} getProductTypes`, { filepath: filePath })
};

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
    data: data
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
    data: data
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
    data: data
  });
  logger.info(`${LoggerMessages.infoMessages.exited}getTrfProductTypes`, {
    errorContext: errorContext,
  });
};


const getAllTracerMarketingRegion = async (req, res, next) => {
  logger.info(`${LoggerMessages.infoMessages.entered}getAllTracerMarketingRegion`, {
    errorContext: errorContext,
  });
  //Variable Decleration
  var data = "";
  var successMessage = "";
  //Service Call
  data = await lookupsServices.getAllTracerMarketingRegion();
  //Setting Success Message
  successMessage = lookupsMessage.success.fetchedTracerRegions;
  // Send Responce
  if (data.length > 0) {
    res.send({
      error: 0,
      message: successMessage,
      data: data,
      totalRecords: data.length,
    });
  } else {
    res.send({
      error: 0,
      message: commonMessage.noRecords,
      data: data,
      totalRecords: data.length,
    });
  }
  logger.info(`${LoggerMessages.infoMessages.exited}getAllTracerMarketingRegion`, {
    errorContext: errorContext,
  });
};

const getCompanyTypes = async (req, res) => {
  logger.info(`${LoggerMessages.infoMessages.entered}getCompanyTypes`, {
    errorContext: errorContext,
  });
  const data = await lookupsServices.getAllCompanyTypes()
  const companyTypes = data.map((company) => new CompanyDTOMapper().map(company))
  res.send({
    success: true,
    data: companyTypes
  })
  logger.info(`${LoggerMessages.infoMessages.exited}getCompanyTypes`, {
    errorContext: errorContext,
  });
}

const getCompanyTypesRegister = async (req, res) => {
  logger.info(`${LoggerMessages.infoMessages.entered}getCompanyTypes`, {
    errorContext: errorContext,
  });
  const data = await lookupsServices.getAllCompanyTypesRegister()
  const companyTypes = data.map((company) => new CompanyDTOMapper().map(company))
  res.send({
    success: true,
    data: companyTypes
  })
  logger.info(`${LoggerMessages.infoMessages.exited}getCompanyTypes`, {
    errorContext: errorContext,
  });
}

const getCompanyAccess = async (req, res) => {
  logger.info(`${LoggerMessages.infoMessages.entered}getCompanyTypes`, {
    errorContext: errorContext,
  });
  const data = await lookupsServices.getCompanyAccess()
  const companyTypes = data.map((company) => new CompanyRolesDTOMapper().map(company))
  res.send({
    success: true,
    data: companyTypes
  })
  logger.info(`${LoggerMessages.infoMessages.exited}getCompanyAccess`, {
    errorContext: errorContext,
  });
}

const getAllLivaLogos = async (req, res) => {
  logger.info(`${LoggerMessages.infoMessages.entered}getAllLivaLogos`, {
    errorContext: errorContext,
  });
  const data = await lookupsServices.getAllLivaLogos()
  res.send({
    success: true,
    data: data
  })
  logger.info(`${LoggerMessages.infoMessages.exited}getAllLivaLogos`, {
    errorContext: errorContext,
  });
}
// TO GET COURIER NAME LIST IN TRF.
const getCourierNames = async (req, res) => {
  logger.info(`${LoggerMessages.infoMessages.entered}getCourierNames`, {
    errorContext: errorContext,
  });
  const data = await lookupsServices.getCourierNames()
  res.send({
    success: true,
    data: data
  })
  logger.info(`${LoggerMessages.infoMessages.exited}getCourierNames`, {
    errorContext: errorContext,
  });
}

export default {
  getAllTracerMarketingRegion,
  getBirlaFibre,
  getInditexBrands,
  getTrfProductTypes,
  getAllGarmentTypes, getAllLabels, getProductTypes,
  getCompanyTypes,
  getCompanyTypesRegister,
  getCompanyAccess,
  getAllLivaLogos,
  getCourierNames
};
