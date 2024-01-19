import { fileURLToPath } from "url";
import { logger } from "../../config/logger.js";
import { LoggerMessages, tracerTestMessage } from "../../utils/Messages.js";
import apiError from "../../utils/api-error.js";
import tracerTestService from "./tracerTestService.js";
import tracerTestValidator from "./tracerTestValidator.js";
import httpStatus from 'http-status';
/*------------------------to fetch file path from where the log is logged and pass it to logger ----------------------------*/
var errorContext = fileURLToPath(import.meta.url);

/*---------------------------GET CONTROLLERS---------------------------*/

/*---------------------------POST CONTROLLERS---------------------------*/

//CONTROLLER for Creating TRF Document
const createTracerTest = async (req, res, next) => {
  logger.info(`${LoggerMessages.infoMessages.entered}createTracerTest`, {
    errorContext: errorContext,
  });
  //Variable Decleration
  var data = "";
  var validatorResult = "";
  var successMessgae = "";
  //Validate Data
  validatorResult =
    await tracerTestValidator.validateForCreateTRFDoc.validateAsync(req.body);
  //Service Call
  const trfIdExistCount = await tracerTestService.checkExistsTrfDoc(
    validatorResult
  ); //check is TRF doc alreday exists
  if (trfIdExistCount[0].count == 0) {
    data = await tracerTestService.createTRFDocument(validatorResult); //If TRF doc does not exists
  } else {
    throw new apiError.APIError(
      httpStatus.CONFLICT,
      tracerTestMessage.error.trfDocExists + req.body.trfId
    ); //If TRF doc alreday exists
  }
  //Setting Success Message
  successMessgae = tracerTestMessage.success.createdTRFDoc;
  // Send Responce
  res.send({
    error: 0,
    message: successMessgae,
  });
  logger.info(`${LoggerMessages.infoMessages.exited}createTracerTest`, {
    errorContext: errorContext,
  });
};

/*---------------------------PUT CONTROLLERS---------------------------*/

//CONTROLLER for Editing TRF Document
const editTracerTest = async (req, res, next) => {
  logger.info(`${LoggerMessages.infoMessages.entered}editTracerTest`, {
    errorContext: errorContext,
  });
  //Variable Decleration
  var data = "";
  var validatorResult = "";
  var successMessgae = "";
  var reqValues = req.body;
  reqValues.trfId = req.params.id;
  //Validate Data
  validatorResult = await tracerTestValidator.validateForEditTRF.validateAsync(
    reqValues
  );
  //Service Call
  const trfIdExistCount = await tracerTestService.checkExistTrf(
    validatorResult
  ); //check is TRF doc alreday exists
  if (trfIdExistCount[0].count != 0) {
    data = await tracerTestService.editTRF(validatorResult); //If TRF exists then the delete service is called
  } else {
    throw new apiError.APIError(
      httpStatus.CONFLICT,
      tracerTestMessage.error.trfNotExists
    ); //If TRF does not exists
  }

  //Setting Success Message
  successMessgae = tracerTestMessage.success.editedTRFRecord;
  // Send Responce
  res.send({
    error: 0,
    message: successMessgae,
  });
  logger.info(`${LoggerMessages.infoMessages.exited}editTracerTest`, {
    errorContext: errorContext,
  });
};

/*---------------------------DELETE CONTROLLERS---------------------------*/

//CONTROLLER for Deleting TRF
const deleteTracerTest = async (req, res, next) => {
  logger.info(`${LoggerMessages.infoMessages.entered}deleteTracerTest`, {
    errorContext: errorContext,
  });
  //Variable Decleration
  var data = "";
  var validatorResult = "";
  var successMessgae = "";
  const parameters = req.body;
  parameters.trfId = req.params.id;
  //Validate Data
  validatorResult = await tracerTestValidator.validateForDelteTRF.validateAsync(
    parameters
  );
  //Service Call
  const trfIdExistCount = await tracerTestService.checkExistTrf(
    validatorResult
  ); //check is TRF doc alreday exists
  if (trfIdExistCount[0].count != 0) {
    data = await tracerTestService.deleteTRF(validatorResult); //If TRF exists then the delete service is called
  } else {
    throw new apiError.APIError(
      httpStatus.CONFLICT,
      tracerTestMessage.error.trfNotExists
    ); //If TRF does not exists
  }
  //Setting Success Message
  successMessgae = tracerTestMessage.success.deletedTRF;
  // Send Responce
  res.send({
    error: 0,
    message: successMessgae,
  });
  logger.info(`${LoggerMessages.infoMessages.exited}deleteTracerTest`, {
    errorContext: errorContext,
  });
};

export default {
  createTracerTest,
  editTracerTest,
  deleteTracerTest,
};
