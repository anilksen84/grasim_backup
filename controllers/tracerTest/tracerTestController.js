import { fileURLToPath } from "url";
import { logger } from "../../config/logger.js";
import apiError from "../../utils/api-error.js";
import httpStatus from "http-status";
import {
  LoggerMessages,
  commonMessage,
  tracerTestMessage,
} from "../../utils/Messages.js";
import tracerTestService from "./tracerTestService.js";
import tracerTestValidator from "./tracerTestValidator.js";
import { TRCER_TESTS } from "../../helpers/commonStrings.js";
import tracerTestDTOMapper from "../../utils/dtoMapper/tracerTestDTOMapper.js";
import tracerTestEntityMapper from "../../utils/entityMapper/tracerTestEntityMapper.js";
import tracerTestDocumentEntityMapper from "../../utils/entityMapper/tracerTestDocumentEntityMapper.js";

/*------------------------to fetch file path from where the log is logged and pass it to logger ----------------------------*/
var errorContext = fileURLToPath(import.meta.url);

/*---------------------------GET CONTROLLERS---------------------------*/

// CONTROLLER TO GET THE EMAILS OF THE TRACER SUBSCRIBERS
const getTracerSubscribersEmails = async (req, res, next) => {
  // Log entry
  logger.info(`${LoggerMessages.infoMessages.entered}getTracerSubscribersEmails`, {
    errorContext: errorContext,
  });
  // Variable Declaration
  var data = "";
  var validatorResult = "";
  var successMessage = "";
  // Validate Data
  validatorResult = await tracerTestValidator.validateForSubscribersEmails.validateAsync(req.params);
  // Service Call
  data = await tracerTestService.tracerSubscribersEmails(validatorResult);
  // Setting Success Message
  successMessage = tracerTestMessage.success.fetchData;
  // Send Response
  res.send({
    error: 0,
    message: successMessage,
    data: data
  });
  // Log exit
  logger.info(`${LoggerMessages.infoMessages.exited}getTracerSubscribersEmails`, {
    errorContext: errorContext,
  });
};

// CONTROLLER TO GET THE EMAILS OF THE TRACER MARKETING
const getTracerMarketingEmails = async (req, res, next) => {
  // Log entry
  logger.info(`${LoggerMessages.infoMessages.entered}getTracerMarketingEmails`, {
    errorContext: errorContext,
  });
  // Variable Declaration
  var data = "";
  var validatorResult = "";
  var successMessage = "";
  // Validate Data
  validatorResult = await tracerTestValidator.validateForSubscribersEmails.validateAsync(req.params);
  // Service Call
  data = await tracerTestService.tracerMarketingEmails(validatorResult);
  // Setting Success Message
  successMessage = tracerTestMessage.success.fetchData;
  // Send Response
  res.send({
    error: 0,
    message: successMessage,
    data: data
  });
  // Log exit
  logger.info(`${LoggerMessages.infoMessages.exited}getTracerMarketingEmails`, {
    errorContext: errorContext,
  });
};

// CONTROLLER TO GET REJECTED LAB USERS EMAILS
const getRejectedLabUsersEmails = async (req, res, next) => {
  // Log entry
  logger.info(`${LoggerMessages.infoMessages.entered}getRejectedLabUsersEmails`, {
    errorContext: errorContext,
  });
  // Variable Declaration
  var data = "";
  var validatorResult = "";
  var successMessage = "";
  // Validate Data
  validatorResult = await tracerTestValidator.validateForSubscribersEmails.validateAsync(req.params);
  // Service Call
  data = await tracerTestService.rejectedLabUsersEmails(validatorResult);
  // Setting Success Message
  successMessage = tracerTestMessage.success.fetchData;
  // Send Response
  res.send({
    error: 0,
    message: successMessage,
    data: data
  });
  // Log exit
  logger.info(`${LoggerMessages.infoMessages.exited}getRejectedLabUsersEmails`, {
    errorContext: errorContext,
  });
};

// CONTROLLER TO GET LAB USERS EMAILS
const getLabUsersEmails = async (req, res, next) => {
  // Log entry
  logger.info(`${LoggerMessages.infoMessages.entered}getLabUsersEmails`, {
    errorContext: errorContext,
  });
  // Variable Declaration
  var data = "";
  var validatorResult = "";
  var successMessage = "";
  // Validate Data
  validatorResult = await tracerTestValidator.validateForSubscribersEmails.validateAsync(req.params);
  // Service Call
  data = await tracerTestService.labUsersEmails(validatorResult);
  // Setting Success Message
  successMessage = tracerTestMessage.success.fetchData;
  // Send Response
  res.send({
    error: 0,
    message: successMessage,
    data: data
  });
  // Log exit
  logger.info(`${LoggerMessages.infoMessages.exited}getLabUsersEmails`, {
    errorContext: errorContext,
  });
};

// CONTROLLER TO DOWNLOAD TRF FOR TAGGING
const getTrfInTaggingTeam = async (req, res, next) => {
  // Log entry
  logger.info(`${LoggerMessages.infoMessages.entered}getTrfInTaggingTeam`, {
    errorContext: errorContext,
  });
  // Variable Declaration
  var data = "";
  var validatorResult = "";
  var successMessage = "";
  // Validate Data
  validatorResult = await tracerTestValidator.validateForTrfInTaggingTeam.validateAsync({
    fromDate: req.query.fromDate,
    toDate: req.query.toDate,
    searchText: req.query.searchText,
    pCompanyId: req.user.companyId,
    pUserId: req.user.userId
  });
  // Service Call
  data = await tracerTestService.downloadTrfInTaggingTeam(validatorResult);
  // Setting Success Message
  successMessage = tracerTestMessage.success.fetchData;
  // Send Response
  res.send({
    error: 0,
    message: successMessage,
    data: data
  });
  // Log exit
  logger.info(`${LoggerMessages.infoMessages.exited}getTrfInTaggingTeam`, {
    errorContext: errorContext,
  });
};

// CONTROLLER TO GET TRF DOCUMENTS
const getTrfDocuments = async (req, res, next) => {
  // Log entry
  logger.info(`${LoggerMessages.infoMessages.entered}getTrfDocuments`, {
    errorContext: errorContext,
  });
  // Variable Declaration
  var data = "";
  var validatorResult = "";
  var successMessage = "";
  // Validate Data
  validatorResult = await tracerTestValidator.validateForTrfId.validateAsync(req.params);
  // Service Call
  data = await tracerTestService.trfDocuments(validatorResult);
  // Setting Success Message
  successMessage = tracerTestMessage.success.fetchData;
  // Send Response
  res.send({
    error: 0,
    message: successMessage,
    data: data
  });
  // Log exit
  logger.info(`${LoggerMessages.infoMessages.exited}getTrfDocuments`, {
    errorContext: errorContext,
  });
};

// CONTROLLER TO GET TRF BY COURIER ID
const getTrfByCourierId = async (req, res, next) => {
  console.log("Inside controller")
  // Log entry
  logger.info(`${LoggerMessages.infoMessages.entered}getTrfByCourierId`, {
    errorContext: errorContext,
  });
  // Variable Declaration
  var data = "";
  var validatorResult = "";
  var successMessage = "";
  // Validate Data
  validatorResult = await tracerTestValidator.validateForTrfCourierId.validateAsync(req.params);
  console.log('Validation done')
  // Service Call
  data = await tracerTestService.trfByCourierId(validatorResult);
  // Setting Success Message
  successMessage = tracerTestMessage.success.fetchData;
  // Send Response
  res.send({
    error: 0,
    message: successMessage,
    data: data
  });
  // Log exit
  logger.info(`${LoggerMessages.infoMessages.exited}getTrfByCourierId`, {
    errorContext: errorContext,
  });
};

// CONTROLLER TO GET TRF BY TRACER ID
const getTrfByTracerId = async (req, res, next) => {
  // Log entry
  logger.info(`${LoggerMessages.infoMessages.entered}getTrfByTracerId`, {
    errorContext: errorContext,
  });
  // Variable Declaration
  var data = "";
  var validatorResult = "";
  var successMessage = "";
  // Validate Data
  validatorResult = await tracerTestValidator.validateForTrfId.validateAsync(req.params);
  console.log('Validation done')
  // Service Call
  data = await tracerTestService.trfByTracerId(validatorResult);
  // Setting Success Message
  successMessage = tracerTestMessage.success.fetchData;
  // Send Response
  res.send({
    error: 0,
    message: successMessage,
    data: data
  });
  // Log exit
  logger.info(`${LoggerMessages.infoMessages.exited}getTrfByTracerId`, {
    errorContext: errorContext,
  });
};

// CONTROLLER TO GET TRACER TRF COURIER
const getTrfCourierIds = async (req, res, next) => {
  // Log entry
  logger.info(`${LoggerMessages.infoMessages.entered}getTrfCourierIds`, {
    errorContext: errorContext,
  });
  // Variable Declaration
  var data = "";
  var validatorResult = "";
  var successMessage = "";
  // Validate Data
  validatorResult = await tracerTestValidator.validateForGetTrfCourierIds.validateAsync(req.query);
  // Service Call
  data = await tracerTestService.getTrfCourierIds(validatorResult);
  // Setting Success Message
  successMessage = tracerTestMessage.success.fetchData;
  // Send Response
  res.send({
    error: 0,
    message: successMessage,
    data: data
  });
  // Log exit
  logger.info(`${LoggerMessages.infoMessages.exited}getTrfCourierIds`, {
    errorContext: errorContext,
  });
};

// CONTROLLER TO DOWNLOAD TRF FOR VCP
const getDownloadTrfVcp = async (req, res, next) => {
  // Log entry
  logger.info(`${LoggerMessages.infoMessages.entered}downloadTrfVcp`, {
    errorContext: errorContext,
  });
  // Variable Declaration
  var data = "";
  var validatorResult = "";
  var successMessage = "";
  // Validate Data
  validatorResult = await tracerTestValidator.validateForDownloadTrfVcp.validateAsync({...req.query, companyKeyId: req.user.companyId});
  // Service Call
  data = await tracerTestService.downloadTrfVcp(validatorResult);
  // Setting Success Message
  successMessage = tracerTestMessage.success.fetchData;
  // Send Response
  res.send({
    error: 0,
    message: successMessage,
    data: data
  });
  // Log exit
  logger.info(`${LoggerMessages.infoMessages.exited}downloadTrfVcp`, {
    errorContext: errorContext,
  });
};

// CONTROLLER TO DOWNLOAD THE TRF
const getDownloadTrf = async (req, res, next) => {
  console.log(req.user, 'user is ')
  // Log entry
  logger.info(`${LoggerMessages.infoMessages.entered}downloadTrf`, {
    errorContext: errorContext,
  });
  // Variable Declaration
  var data = "";
  var validatorResult = "";
  var successMessage = "";
  // Validate Data
  validatorResult = await tracerTestValidator.validateForTrfInTaggingTeam.validateAsync({
    fromDate: req.query.fromDate,
    toDate: req.query.toDate,
    searchText: req.query.searchText,
    pCompanyId: req.user.companyId,
    pUserId: req.user.userId,
    pageSize: req.query.pageSize,
    pageNo: req.query.pageNo
  });
  console.log('User data is ', req.user)
  // Service Call
  data = await tracerTestService.downloadTrf(validatorResult);
  // Setting Success Message
  successMessage = tracerTestMessage.success.fetchData;
  // Send Response
  res.send({
    error: 0,
    message: successMessage,
    data: data
  });
  // Log exit
  logger.info(`${LoggerMessages.infoMessages.exited}downloadTrf`, {
//CONTROLLER for FETCHING TRF Details List
const getAllTracerTRF = async (req, res) => {
  logger.info(`${LoggerMessages.infoMessages.entered}getAllTracerTRF`, {
    errorContext: errorContext,
  });
  //Variable Decleration
  var responseData = "";
  var data = "";
  var validatorResult = "";
  var successMessage = "";
  var queryType = req.query.type;
  var variableList = req.query;
  delete variableList.type;
  //Switch to call respective service based on Type
  switch (queryType) {
    case TRCER_TESTS.ALL_TRF:
      logger.info("Inside get all TRF list case", {
        errorContext: errorContext,
      });
      //append companyKeyID and userID from session
      variableList.companyKeyId = req.user.companyId;
      variableList.userId = req.user.userId;
      //Validate Data
      validatorResult =
        await tracerTestValidator.validateForGetAllTRF.validateAsync(
          variableList
        );
      //Service Call
      responseData = await tracerTestService.getAllTracerTRF(validatorResult);
      //calling DTO mapper (to convert the keys snake case to camel case)
      data = responseData.map((tracerTest) =>
        new tracerTestDTOMapper().map(tracerTest)
      );
      successMessage = tracerTestMessage.success.fetchedTRFRecords;
      break;
    case TRCER_TESTS.ALL_NON_BRAND_COMPANY_TRF:
      logger.info(
        "Inside get all TRF list for Non-Brand VCP based on companyKeyID case",
        { errorContext: errorContext }
      );
      //append companyKeyID from session
      variableList.companyKeyId = req.user.companyId;
      //Validate Data
      validatorResult =
        await tracerTestValidator.validateForTRFListByCompanyKeyId.validateAsync(
          variableList
        );
      //Service Call
      responseData = await tracerTestService.getTracerTRFListForNonBrand(
        validatorResult
      );
      //calling DTO mapper (to convert the keys snake case to camel case)
      data = responseData.map((tracerTest) =>
        new tracerTestDTOMapper().map(tracerTest)
      );
      successMessage = tracerTestMessage.success.fetchedTRFRecords;
      break;
  }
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
  logger.info(`${LoggerMessages.infoMessages.exited}getAllTracerTRF`, {
    errorContext: errorContext,
  });
};

/*---------------------------POST CONTROLLERS---------------------------*/

//CONTROLLER for Creating TRF
const createTracerTest = async (req, res) => {
  logger.info(`${LoggerMessages.infoMessages.entered}createTracerTest`, {
    errorContext: errorContext,
  });
  //Variable Decleration
  var requestData = "";
  var requestDocInfo = "";
  var data = "";
  var validatorResult = "";
  var successMessage = "";
  var reqValues = req.body;
  //append companyKeyID and userID from session
  reqValues.userId = req.user.userId;
  reqValues.companyKeyId = req.user.companyId;
  //Validate Data
  validatorResult =
    await tracerTestValidator.validateForCreateTRF.validateAsync(reqValues);
  //calling Entity mapper for Tracer Test Entity (to convert the keys camel case to snake case)
  requestData = new tracerTestEntityMapper().map(validatorResult);
  //Service Call to create Tracer Test
  const trfIdData = await tracerTestService.createTRF(requestData);
  const trfDocData = {
    trfId: trfIdData,
    documentName: validatorResult.documentName,
    documentFileName: validatorResult.documentFileName,
    userId: validatorResult.userId,
  };
  //Validate Data
  const validatorResultDOC =
    await tracerTestValidator.validateForCreateTRFDoc.validateAsync(trfDocData);
  //calling Entity mapper for Tracer Test Document Entity (to convert the keys camel case to snake case)
  requestDocInfo = new tracerTestDocumentEntityMapper().map(validatorResultDOC);
  //Service Call to create Tracer Test Document
  data = await tracerTestService.createTRFDocument(requestDocInfo);
  //Setting Success Message
  successMessage = tracerTestMessage.success.createdTRFRecord;
  // Send Responce
  res.send({
    error: 0,
    message: successMessage,
  });
  // Log exit
  logger.info(`${LoggerMessages.infoMessages.exited}createTracerTest`, {
    errorContext: errorContext,
  });
};

/*---------------------------PUT CONTROLLERS---------------------------*/

//CONTROLLER for Editing TRF Document
const editTracerTest = async (req, res) => {
  logger.info(`${LoggerMessages.infoMessages.entered}editTracerTest`, {
    errorContext: errorContext,
  });
  //Variable Decleration
  var requestData = "";
  var requestDocInfo = "";
  var validatorResult = "";
  var successMessage = "";
  var reqValues = req.body;
  var data = "";
  //append trfId from url Parameter
  reqValues.trfId = req.params.id;
  //append companyKeyID and userID from session
  reqValues.userId = req.user.userId;
  reqValues.companyKeyId = req.user.companyId;
  //Validate Data
  validatorResult = await tracerTestValidator.validateForEditTRF.validateAsync(
    reqValues
  );
  //calling Entity mapper for Tracer Test Entity (to convert the keys camel case to snake case)
  requestData = new tracerTestEntityMapper().map(validatorResult);
  //Service Call
  const trfIdExistCount = await tracerTestService.checkExistTrf(requestData); //check is TRF doc alreday exists
  if (trfIdExistCount[0].count != 0) {
    const trfSubmitted = await tracerTestService.checkTrfSubmitted(requestData); //If TRF exists then check is TRF submitted
    if (trfSubmitted[0].is_submitted == 0) {
      data = await tracerTestService.editTRF(requestData); //If TRF is not submitted then the edit service is called
      const trfDocData = {
        trfId: validatorResult.trfId,
        documentName: validatorResult.documentName,
        documentFileName: validatorResult.documentFileName,
        userId: validatorResult.userId,
      };
      //Validate Data
      const validatorResultDOC =
        await tracerTestValidator.validateForCreateTRFDoc.validateAsync(
          trfDocData
        );
      //calling Entity mapper for Tracer Test Document Entity (to convert the keys camel case to snake case)
      requestDocInfo = new tracerTestDocumentEntityMapper().map(
        validatorResultDOC
      );
      //Service Call to create Tracer Test Document
      data = await tracerTestService.editTRFDocument(requestDocInfo);
    }
  } else {
    throw new apiError.APIError(
      httpStatus.CONFLICT,
      tracerTestMessage.error.trfNotExists
    ); // If TRF does not exist
  }

  //Setting Success Message
  successMessage = tracerTestMessage.success.editedTRFRecord;
  // Send Responce
  res.send({
    error: 0,
    message: successMessage,
  });
  // Log exit
  logger.info(`${LoggerMessages.infoMessages.exited}editTracerTest`, {
    errorContext: errorContext,
  });
};

/*---------------------------PATCH CONTROLLERS---------------------------*/

//CONTROLLER for Setting Tracer Test Status
const setTracerTestStatus = async (req, res) => {
  logger.info(`${LoggerMessages.infoMessages.entered}setTracerTestStatus`, {
    errorContext: errorContext,
  });

  //Variable Decleration
  var validatorResult = "";
  var successMessage = "";
  var data = "";
  const queryType = req.body.type;
  var trfIdExistCount = 0;
  var reqValues = { trfId: req.params.id, userId: req.user.userId };

  //Switch to call respective service based on Type
  switch (queryType) {
    case TRCER_TESTS.REJECT:
      logger.info("Inside Reject TRF Case", { errorContext: errorContext });
      reqValues.rejectReasonText = req.body.rejectReasonText;
      (reqValues.rejectRemark = req.body.rejectRemark),
        //Validate Data
        (validatorResult =
          await tracerTestValidator.validateForRejectTRF.validateAsync(
            reqValues
          ));
      //Service Call
      trfIdExistCount = await tracerTestService.checkExistTrf(validatorResult); //check is TRF doc alreday exists
      if (trfIdExistCount[0].count != 0) {
        data = await tracerTestService.rejectTracerTRF(validatorResult); //If TRF exists then the reject TRF Service is called
      } else {
        throw new apiError.APIError(
          httpStatus.CONFLICT,
          tracerTestMessage.error.trfNotExists
        ); //If TRF does not exists throws error
      }
      successMessage = tracerTestMessage.success.rejectedTRFRecord;
      break;
    case TRCER_TESTS.SHORTLIST:
      logger.info("Inside Shortlist TRF Case", { errorContext: errorContext });
      //Validate Data
      validatorResult =
        await tracerTestValidator.validateForUpdateDeleteTRF.validateAsync(
          reqValues
        );
      //Service Call
      trfIdExistCount = await tracerTestService.checkExistTrf(validatorResult); //check is TRF doc alreday exists
      if (trfIdExistCount[0].count != 0) {
        data = await tracerTestService.shortlistTracerTRF(validatorResult); //If TRF exists then the shortlist TRF Service is called
      } else {
        throw new apiError.APIError(
          httpStatus.CONFLICT,
          tracerTestMessage.error.trfNotExists
        ); //If TRF does not exists throws error
      }
      successMessage = tracerTestMessage.success.shortlistedTRFRecord;
      break;
    case TRCER_TESTS.UNSHORTLIST:
      logger.info("Inside UnShortlist TRF Case", {
        errorContext: errorContext,
      });
      //Validate Data
      validatorResult =
        await tracerTestValidator.validateForUpdateDeleteTRF.validateAsync(
          reqValues
        );
      //Service Call
      trfIdExistCount = await tracerTestService.checkExistTrf(validatorResult); //check is TRF doc alreday exists
      if (trfIdExistCount[0].count != 0) {
        data = await tracerTestService.unshortlistTracerTRF(validatorResult); //If TRF exists then the shortlist TRF Service is called
      } else {
        throw new apiError.APIError(
          httpStatus.CONFLICT,
          tracerTestMessage.error.trfNotExists
        ); //If TRF does not exists throws error
      }
      successMessage = tracerTestMessage.success.unshortlistedTRFRecord;
      break;
    case TRCER_TESTS.SUBMIT:
      logger.info("Inside Submit TRF Case", { errorContext: errorContext });
      //Validate Data
      validatorResult =
        await tracerTestValidator.validateForUpdateDeleteTRF.validateAsync(
          reqValues
        );
      //Service Call
      trfIdExistCount = await tracerTestService.checkExistTrf(validatorResult); //check is TRF doc alreday exists
      if (trfIdExistCount[0].count != 0) {
        data = await tracerTestService.submitTracerTRF(validatorResult); //If TRF exists then the submit TRF Service is called
      } else {
        throw new apiError.APIError(
          httpStatus.CONFLICT,
          tracerTestMessage.error.trfNotExists
        ); //If TRF does not exists throws error
      }
      successMessage = tracerTestMessage.success.submittedTRFRecord;
      break;
    case TRCER_TESTS.UPDATE_REFERNCE_COURIER:
      logger.info("Inside updated Reference Courier for a TRF Case", {
        errorContext: errorContext,
      });
      (reqValues.referenceCourierId = req.body.referenceCourierId),
        //Validate Data
        (validatorResult =
          await tracerTestValidator.validateForUpdateReferenceCourierId.validateAsync(
            reqValues
          ));
      //Service Call
      trfIdExistCount = await tracerTestService.checkExistTrf(validatorResult); //check is TRF doc alreday exists
      if (trfIdExistCount[0].count != 0) {
        data = await tracerTestService.upadteReferenceCourierId(
          validatorResult
        ); //If TRF exists then the reject TRF Service is called
      } else {
        throw new apiError.APIError(
          httpStatus.CONFLICT,
          tracerTestMessage.error.trfNotExists
        ); //If TRF does not exists throws error
      }
      successMessage = tracerTestMessage.success.updateReferenceCourier;
      break;
    case TRCER_TESTS.NOT_VERIFY:
      logger.info("Inside Not Verify TRF Case", {
        errorContext: errorContext,
      });
      //append companyKeyID and userID from session
      reqValues.companyKeyId = req.user.companyId;
      reqValues.notVerifiedRemark = req.body.notVerifiedRemark;
      //Validate Data
      validatorResult =
        await tracerTestValidator.validateForNotVerifyTRF.validateAsync(
          reqValues
        );
      //Service Call
      trfIdExistCount = await tracerTestService.checkExistTrf(validatorResult); //check is TRF doc alreday exists
      if (trfIdExistCount[0].count != 0) {
        data = await tracerTestService.notVerifyTracerTRF(validatorResult); //If TRF exists then the submit TRF Service is called
      } else {
        throw new apiError.APIError(
          httpStatus.CONFLICT,
          tracerTestMessage.error.trfNotExists
        ); //If TRF does not exists throws error
      }
      successMessage = tracerTestMessage.success.notVerifiedTRFRecord;
      break;
  }
  // Send Responce
  res.send({
    error: 0,
    message: successMessage,
    data: data && data.length > 0 ? data[0] : "",
  });
  logger.info(`${LoggerMessages.infoMessages.exited}setTracerTestStatus`, {
    errorContext: errorContext,
  });
};

/*---------------------------DELETE CONTROLLERS---------------------------*/

//CONTROLLER for Deleting TRF
const deleteTracerTest = async (req, res) => {
  logger.info(`${LoggerMessages.infoMessages.entered}deleteTracerTest`, {
    errorContext: errorContext,
  });
  // Variable Declaration
  var data = "";
  var validatorResult = "";
  var successMessage = "";
  const reqValues = req.body;
  reqValues.trfId = req.params.id;
  reqValues.userId = req.user.userId;
  //Validate Data
  validatorResult =
    await tracerTestValidator.validateForUpdateDeleteTRF.validateAsync(
      reqValues
    );
  //Service Call
  const trfIdExistCount = await tracerTestService.checkExistTrf(
    validatorResult
  ); //check is TRF doc alreday exists
  if (trfIdExistCount[0].count != 0) {
    data = await tracerTestService.deleteTRF(validatorResult); // If TRF exists then the delete service is called
  } else {
    throw new apiError.APIError(
      httpStatus.CONFLICT,
      tracerTestMessage.error.trfNotExists
    ); // If TRF does not exist
  }
  //Setting Success Message
  successMessage = tracerTestMessage.success.deletedTRF;
  // Send Responce
  res.send({
    error: 0,
    message: successMessage,
  });
  // Log exit
  logger.info(`${LoggerMessages.infoMessages.exited}deleteTracerTest`, {
    errorContext: errorContext,
  });
};

/*---------------------------PATCH CONTROLLERS---------------------------*/
//  CONTROLLER TO UPDATE THE REPORT NUMBER
const updateReportNumber = async (req, res, next) => {
  // Log entry
  logger.info(`${LoggerMessages.infoMessages.entered}updateReportNumber`, {
    errorContext: errorContext,
  });
  // Variable Declaration
  var data = "";
  var validatorResult = "";
  var successMessage = "";
  // Validate Data
  validatorResult = await tracerTestValidator.validateForUpdateReportNumber.validateAsync(req.body);
  // Service Call
  const trfIdExistCount = await tracerTestService.updateTracerReportNumber(validatorResult);
  console.log('Service executed successfully')
  // Setting Success Message
  successMessage = tracerTestMessage.success.editedTRFRecord;
  // Send Response
  res.send({
    error: 0,
    message: successMessage,
  });
  // Log exit
  logger.info(`${LoggerMessages.infoMessages.exited}updateReportNumber`, {
    errorContext: errorContext,
  });
};

// To verify TRf
const verifyTrf = async (req, res, next) => {
  // Log entry
  logger.info(`${LoggerMessages.infoMessages.entered}verifyTrf`, {
    errorContext: errorContext,
  });
  // Variable Declaration
  var data = "";
  var validatorResult = "";
  var successMessage = "";
  // Validate Data
  validatorResult = await tracerTestValidator.validateForTrfVerification.validateAsync(req.body);
  // Service Call
  data = await tracerTestService.verifyTrf(validatorResult);
  // Setting Success Message
  successMessage = tracerTestMessage.success.editedTRFRecord;
  // Send Response
  res.send({
    error: 0,
    message: successMessage
  });
  // Log exit
  logger.info(`${LoggerMessages.infoMessages.exited}updateReportNumber`, {
    errorContext: errorContext,
  });
};

// To update certificate Name
const updateCertificateName = async (req, res, next) => {
  // Log entry
  logger.info(`${LoggerMessages.infoMessages.entered}updateCertificateName`, {
    errorContext: errorContext,
  });
  // Variable Declaration
  var data = "";
  var validatorResult = "";
  var successMessage = "";
  // Validate Data
  validatorResult = await tracerTestValidator.validateForTracerCertificateName.validateAsync(req.body);
  // Service Call
  data = await tracerTestService.updateTracerCertificateName(validatorResult);
  // Setting Success Message
  successMessage = tracerTestMessage.success.editedTRFRecord;
  // Send Response
  res.send({
    error: 0,
    message: successMessage,
    data: data
  });
  // Log exit
  logger.info(`${LoggerMessages.infoMessages.exited}updateCertificateName`, {
    errorContext: errorContext,
  });
};


export default {
  getAllTracerTRF,
  createTracerTest,
  editTracerTest,
  setTracerTestStatus,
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
