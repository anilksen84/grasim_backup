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
//CONTROLLER TO GET THE EMAILS OF THE TRACER SUB
const getTracerSubscribersEmails = async (req, res, next) => {
  logger.info(`${LoggerMessages.infoMessages.entered}getTracerSubscribersEmails`, {
    errorContext: errorContext,
  });
  //Variable Declration
  var data = "";
  var validatorResult = "";
  var successMessage = "";
  //Validate Data
  validatorResult =
    await tracerTestValidator.validateForSubscribersEmails.validateAsync(req.params);
  //Service Call
  data = await tracerTestService.tracerSubscribersEmails(
    validatorResult
  );
  //Setting Success Message
  successMessage = tracerTestMessage.success.fetchData;
  // Send Responce
  res.send({
    error: 0,
    message: successMessage,
    data : data
  });
  logger.info(`${LoggerMessages.infoMessages.exited}getTracerSubscribersEmails`, {
    errorContext: errorContext,
  });
};

//COMTROLLER TO GET THE EMAILS OF THE TRACER MAR
const getTracerMarketingEmails = async (req, res, next) => {
  logger.info(`${LoggerMessages.infoMessages.entered}getTracerMarketingEmails`, {
    errorContext: errorContext,
  });
  //Variable Declration
  var data = "";
  var validatorResult = "";
  var successMessage = "";
  //Validate Data
  validatorResult =
    await tracerTestValidator.validateForSubscribersEmails.validateAsync(req.params);
  //Service Call
  data = await tracerTestService.tracerMarketingEmails(
    validatorResult
  );
  //Setting Success Message
  successMessage = tracerTestMessage.success.fetchData;
  // Send Responce
  res.send({
    error: 0,
    message: successMessage,
    data : data
  });
  logger.info(`${LoggerMessages.infoMessages.exited}getTracerMarketingEmails`, {
    errorContext: errorContext,
  });
};

//
const getRejectedLabUsersEmails = async (req, res, next) => {
  logger.info(`${LoggerMessages.infoMessages.entered}getRejectedLabUsersEmails`, {
    errorContext: errorContext,
  });
  //Variable Declration
  var data = "";
  var validatorResult = "";
  var successMessage = "";
  //Validate Data
  validatorResult =
    await tracerTestValidator.validateForSubscribersEmails.validateAsync(req.params);
  //Service Call
  data = await tracerTestService.rejectedLabUsersEmails(
    validatorResult
  );
  //Setting Success Message
  successMessage = tracerTestMessage.success.fetchData;
  // Send Responce
  res.send({
    error: 0,
    message: successMessage,
    data : data
  });
  logger.info(`${LoggerMessages.infoMessages.exited}getRejectedLabUsersEmails`, {
    errorContext: errorContext,
  });
};

//
const getLabUsersEmails = async (req, res, next) => {
  logger.info(`${LoggerMessages.infoMessages.entered}getLabUsersEmails`, {
    errorContext: errorContext,
  });
  //Variable Declration
  var data = "";
  var validatorResult = "";
  var successMessage = "";
  //Validate Data
  validatorResult =
    await tracerTestValidator.validateForSubscribersEmails.validateAsync(req.params);
  //Service Call
  data = await tracerTestService.labUsersEmails(
    validatorResult
  );
  //Setting Success Message
  successMessage = tracerTestMessage.success.fetchData;
  // Send Responce
  res.send({
    error: 0,
    message: successMessage,
    data : data
  });
  logger.info(`${LoggerMessages.infoMessages.exited}getLabUsersEmails`, {
    errorContext: errorContext,
  });
};

//CONTROLLER TO GET AND DOWNLOAD TRF FOR TAGGING
const getTrfInTaggingTeam = async (req, res, next) => {
  console.log('request query is ', req.query);
  logger.info(`${LoggerMessages.infoMessages.entered}getTrfInTaggingTeam`, {
    errorContext: errorContext,
  });
  //Variable Declration
  var data = "";
  var validatorResult = "";
  var successMessage = "";
  //Validate Data
  validatorResult =
    await tracerTestValidator.validateForTrfInTaggingTeam.validateAsync({fromDate:req.query.fromDate, toDate: req.query.toDate, searchText:req.query.searchText, pCompanyId: req.user.companyId, pUserId: req.user.userId});
  //Service Call
  data = await tracerTestService.downloadTrfInTaggingTeam(
    validatorResult
  );
  //Setting Success Message
  successMessage = tracerTestMessage.success.fetchData;
  // Send Responce
  res.send({
    error: 0,
    message: successMessage,
    data : data
  });
  logger.info(`${LoggerMessages.infoMessages.exited}getTrfInTaggingTeam`, {
    errorContext: errorContext,
  });
};

//CONTROLLER TO GET THE TRF DOCUMENTS
const getTrfDocuments = async (req, res, next) => {
  logger.info(`${LoggerMessages.infoMessages.entered}getTrfDocuments`, {
    errorContext: errorContext,
  });
  //Variable Declration
  var data = "";
  var validatorResult = "";
  var successMessage = "";
  //Validate Data
  validatorResult =
    await tracerTestValidator.validateForTrfId.validateAsync(req.params);
  //Service Call
  data = await tracerTestService.trfDocuments(
    validatorResult
  );
  //Setting Success Message
  successMessage = tracerTestMessage.success.fetchData;
  // Send Responce
  res.send({
    error: 0,
    message: successMessage,
    data : data
  });
  logger.info(`${LoggerMessages.infoMessages.exited}getTrfDocuments`, {
    errorContext: errorContext,
  });
};

//CONTROLLER TO GET TRF BY COURIER ID
const getTrfByCourierId = async (req, res, next) => {
  console.log("Inside controller")
  logger.info(`${LoggerMessages.infoMessages.entered}getTrfByCourierId`, {
    errorContext: errorContext,
  });
  //Variable Declration
  var data = "";
  var validatorResult = "";
  var successMessage = "";
  //Validate Data
  validatorResult =
    await tracerTestValidator.validateForTrfCourierId.validateAsync(req.params);
    console.log('Validation done')
  //Service Call
  data = await tracerTestService.trfByCourierId(
    validatorResult
  );
  //Setting Success Message
  successMessage = tracerTestMessage.success.fetchData;
  // Send Responce
  res.send({
    error: 0,
    message: successMessage,
    data : data
  });
  logger.info(`${LoggerMessages.infoMessages.exited}getTrfByCourierId`, {
    errorContext: errorContext,
  });
};

//CONTROLLER TO GET TRF BY TRACER ID
const getTrfByTracerId= async (req, res, next) => {
  logger.info(`${LoggerMessages.infoMessages.entered}getTrfByTracerId`, {
    errorContext: errorContext,
  });
  //Variable Declration
  var data = "";
  var validatorResult = "";
  var successMessage = "";
  //Validate Data
  validatorResult =
    await tracerTestValidator.validateForTrfId.validateAsync(req.params);
    console.log('Validation done')
  //Service Call
  data = await tracerTestService.trfByTracerId(
    validatorResult
  );
  //Setting Success Message
  successMessage = tracerTestMessage.success.fetchData;
  // Send Responce
  res.send({
    error: 0,
    message: successMessage,
    data : data
  });
  logger.info(`${LoggerMessages.infoMessages.exited}getTrfByTracerId`, {
    errorContext: errorContext,
  });
};

//CONTROLLER TO GET TRACER TRF COURIER
const getTrfCourierIds= async (req, res, next) => {
  logger.info(`${LoggerMessages.infoMessages.entered}getTrfCourierIds`, {
    errorContext: errorContext,
  });
  //Variable Declration
  var data = "";
  var validatorResult = "";
  var successMessage = "";
  //Validate Data
  validatorResult =
    await tracerTestValidator.validateForGetTrfCourierIds.validateAsync(req.query);
  //Service Call
  data = await tracerTestService.getTrfCourierIds(
    validatorResult
  );
  //Setting Success Message
  successMessage = tracerTestMessage.success.fetchData;
  // Send Responce
  res.send({
    error: 0,
    message: successMessage,
    data : data
  });
  logger.info(`${LoggerMessages.infoMessages.exited}getTrfCourierIds`, {
    errorContext: errorContext,
  });
};

// CONTROLLER TO 
const getDownloadTrfVcp = async (req, res, next) => {
  logger.info(`${LoggerMessages.infoMessages.entered}downloadTrfVcp`, {
    errorContext: errorContext,
  });
  //Variable Declration
  var data = "";
  var validatorResult = "";
  var successMessage = "";
  //Validate Data
  validatorResult =
    await tracerTestValidator.validateForDownloadTrfVcp.validateAsync(req.query);
  //Service Call
  data = await tracerTestService.downloadTrfVcp(
    validatorResult
  );
  //Setting Success Message
  successMessage = tracerTestMessage.success.fetchData;
  // Send Responce
  res.send({
    error: 0,
    message: successMessage,
    data : data
  });
  logger.info(`${LoggerMessages.infoMessages.exited}downloadTrfVcp`, {
    errorContext: errorContext,
  });
};

//CONTROLLER TO DOWNLOAD THE TRF
const getDownloadTrf = async (req, res, next) => {
  logger.info(`${LoggerMessages.infoMessages.entered}downloadTrf`, {
    errorContext: errorContext,
  });
  //Variable Declration
  var data = "";
  var validatorResult = "";
  var successMessage = "";
  //Validate Data
  validatorResult =
    await tracerTestValidator.validateForTrfInTaggingTeam.validateAsync({fromDate:req.query.fromDate, toDate: req.query.toDate, searchText:req.query.searchText, pCompanyId: req.user.companyId, pUserId : req.user.userId});

    console.log('User data is ', req.user)
  //Service Call
  data = await tracerTestService.downloadTrf(
    validatorResult
  );
  //Setting Success Message
  successMessage = tracerTestMessage.success.fetchData;
  // Send Responce
  res.send({
    error: 0,
    message: successMessage,
    data : data
  });
  logger.info(`${LoggerMessages.infoMessages.exited}downloadTrf`, {
    errorContext: errorContext,
  });
};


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

/*---------------------------PATCH CONTROLLERS---------------------------*/
// 
const updateReportNumber = async (req, res, next) => {
  logger.info(`${LoggerMessages.infoMessages.entered}updateReportNumber`, {
    errorContext: errorContext,
  });
  //Variable Decleration
  var data = "";
  var validatorResult = "";
  var successMessage = "";
  //Validate Data
  validatorResult = await tracerTestValidator.validateForUpdateReportNumber.validateAsync(
    req.body
  );
  //Service Call
  const trfIdExistCount = await tracerTestService.updateTracerReportNumber(
    validatorResult
  );
    console.log('Service executed suceesfully')
  //Setting Success Message
  successMessage = tracerTestMessage.success.editedTRFRecord;
  // Send Responce
  res.send({
    error: 0,
    message: successMessage,
  });
  logger.info(`${LoggerMessages.infoMessages.exited}updateReportNumber`, {
    errorContext: errorContext,
  });
};

// To verify TRf
const verifyTrf = async (req, res, next) => {
  logger.info(`${LoggerMessages.infoMessages.entered}verifyTrf`, {
    errorContext: errorContext,
  });
  //Variable Decleration
  var data = "";
  var validatorResult = "";
  var successMessage = "";
  //Validate Data
  validatorResult = await tracerTestValidator.validateForTrfVerification.validateAsync(
    req.body
  );
  //Service Call
  data = await tracerTestService.verifyTrf(
    validatorResult
  );
  //Setting Success Message
  successMessage = tracerTestMessage.success.editedTRFRecord;
  // Send Responce
  res.send({
    error: 0,
    message: successMessage
  });
  logger.info(`${LoggerMessages.infoMessages.exited}updateReportNumber`, {
    errorContext: errorContext,
  });
};

// To update certificate NAme
const updateCertificateName = async (req, res, next) => {
  logger.info(`${LoggerMessages.infoMessages.entered}updateCertificateName`, {
    errorContext: errorContext,
  });
  //Variable Decleration
  var data = "";
  var validatorResult = "";
  var successMessage = "";
  //Validate Data
  validatorResult = await tracerTestValidator.validateForTracerCertificateName.validateAsync(
    req.body
  );
  //Service Call
  data = await tracerTestService.updateTracerCertificateName(
    validatorResult
  );
  //Setting Success Message
  successMessage = tracerTestMessage.success.editedTRFRecord;
  // Send Responce
  res.send({
    error: 0,
    message: successMessage,
    data: data
  });
  logger.info(`${LoggerMessages.infoMessages.exited}updateCertificateName`, {
    errorContext: errorContext,
  });
};


export default {
  createTracerTest,
  editTracerTest,
  deleteTracerTest,
  getTracerSubscribersEmails,
  getTracerMarketingEmails,
  getRejectedLabUsersEmails,
  getLabUsersEmails,
  getTrfInTaggingTeam,
  getTrfDocuments,
  updateReportNumber,
  getTrfByCourierId,
  getTrfByTracerId,
  verifyTrf,
  updateCertificateName,
  getTrfCourierIds,
  getDownloadTrfVcp,
  getDownloadTrf
};
