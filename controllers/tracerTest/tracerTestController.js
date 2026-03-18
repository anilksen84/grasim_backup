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
import { EMAIL_SUBJECTS, TRCER_TESTS } from "../../helpers/commonStrings.js";
import tracerTestDTOMapper from "../../utils/dtoMapper/tracerTestDTOMapper.js";
import tracerTestEntityMapper from "../../utils/entityMapper/tracerTestEntityMapper.js";
import tracerTestDocumentEntityMapper from "../../utils/entityMapper/tracerTestDocumentEntityMapper.js";
import tracerTestDAO from "./tracerTestDAO.js";
import emailController from "../email/emailController.js";
import rmDAO from "../rmUser/rmDAO.js";
import rmService from "../rmUser/rmService.js";
import BirlaFibreListDTOMapper from "../../utils/dtoMapper/BirlaFibreListDTOMapper.js";
import PlantNameListDTOMapper from "../../utils/dtoMapper/PlantNameListDTOMapper.js";
import fibrePlantMappingListDTOMapper from "../../utils/dtoMapper/FibrePlantListDTOMapper.js";
import { generateUniqueCourierId } from "../../helpers/commonFunctions.js";

/*------------------------to fetch file path from where the log is logged and pass it to logger ----------------------------*/
var errorContext = fileURLToPath(import.meta.url);

/*---------------------------GET CONTROLLERS---------------------------*/

//CONTROLLER for FETCHING TRF Details List
const getAllTracerTRF = async (req, res) => {
  logger.info(`${LoggerMessages.infoMessages.entered}getAllTracerTRF`, {
    errorContext: errorContext,
  });
  //Variable Decleration
  var responseData = "";
  var totalRecordsCounts = 0;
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
      [data, responseData] = await tracerTestService.getAllTracerTRF(validatorResult);
      //calling DTO mapper (to convert the keys from snake case to camel case)
      data = data.map((tracerTest) =>
        new tracerTestDTOMapper().map(tracerTest)
      );
      mappedData = data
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
      [data, responseData] = await tracerTestService.getTracerTRFListForNonBrand(
        validatorResult
      );

      //calling DTO mapper (to convert the keys from snake case to camel case)
      var mappedData = data.map((tracerTest) =>
        new tracerTestDTOMapper().map(tracerTest)
      );

      data = [responseData[0], mappedData]
      successMessage = tracerTestMessage.success.fetchedTRFRecords;
      break;

    case TRCER_TESTS.TAGGING_DOWNLOADS:
      logger.info(`${LoggerMessages.infoMessages.entered}getTrfInTaggingTeam`, {
        errorContext: errorContext,
      });
      variableList.companyKeyId = req.user.companyId;
      variableList.userId = req.user.userId;

      // Validate Data
      validatorResult = await tracerTestValidator.validateForTrfInTaggingTeam.validateAsync(variableList);
      // Service Call
      responseData = await tracerTestService.downloadTrfInTaggingTeam(validatorResult);
      //calling DTO mapper (to convert the keys snake case to camel case)
      var mappedData = responseData[1].map((tracerTest) =>
        new tracerTestDTOMapper().map(tracerTest)
      );
      data = [responseData[0], mappedData]
      // Setting Success Message
      successMessage = tracerTestMessage.success.fetchData;
      break;

    case TRCER_TESTS.VCP_DOWNLOAD:
      logger.info(`${LoggerMessages.infoMessages.entered}downloadTrfVcp`, {
        errorContext: errorContext,
      });
      variableList.companyKeyId = req.user.companyId;
      // Validate Data
      validatorResult = await tracerTestValidator.validateForDownloadTrfVcp.validateAsync(variableList);
      // Service Call
      responseData = await tracerTestService.downloadTrfVcp(validatorResult);
      //calling DTO mapper (to convert the keys snake case to camel case)
      var mappedData = responseData[1].map((tracerTest) =>
        new tracerTestDTOMapper().map(tracerTest)
      );
      data = [responseData[0], mappedData]
      // Setting Success Message 
      successMessage = tracerTestMessage.success.fetchData;
      break;

    case TRCER_TESTS.LAB_MARKET_DOWNLOAD:
      logger.info(`${LoggerMessages.infoMessages.entered}downloadTrf`, {
        errorContext: errorContext,
      });
      variableList.companyKeyId = req.user.companyId;
      variableList.userId = req.user.userId;
      // Validate Data
      validatorResult = await tracerTestValidator.validateForTrfInTaggingTeam.validateAsync(variableList);
      // Service Call
      responseData = await tracerTestService.downloadTrf(validatorResult);
      //console.log('responseData',responseData[1])
      //calling DTO mapper (to convert the keys snake case to camel case)
      var mappedData = responseData[1].map((tracerTest) =>
        new tracerTestDTOMapper().map(tracerTest)
      );
      data = [responseData[0], mappedData]
      // Setting Success Message
      successMessage = tracerTestMessage.success.fetchData;
      break;
    case TRCER_TESTS.BRAND_DOWNLOAD:
      logger.info(`${LoggerMessages.infoMessages.entered}downloadTrf for brands`, {
        errorContext: errorContext,
      });
      variableList.companyKeyId = req.user.companyId;
      validatorResult = await tracerTestValidator.validateDownloadBrandTrf.validateAsync(variableList);
      responseData = await tracerTestService.downloadBrandTrf(validatorResult);



      mappedData = responseData[1].map((tracerTest) =>
        new tracerTestDTOMapper().map(tracerTest)
      );
      data = [responseData[0], mappedData]

      // Setting Success Message
      successMessage = tracerTestMessage.success.fetchData;
      break;

    case TRCER_TESTS.BRAND_COMPANY_TRF:
      logger.info(
        "Inside get all TRF list for Brand VCP based on companyKeyID case",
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
      [data, responseData] = await tracerTestService.getTracerTRFListForBrand(
        validatorResult
      );
      //calling DTO mapper (to convert the keys from snake case to camel case)
      var mappedData = data.map((tracerTest) =>
        new tracerTestDTOMapper().map(tracerTest)
      );

      data = [responseData[0], mappedData]
      successMessage = tracerTestMessage.success.FetchedRecords;
      break;
      // TO get BIRLA FIBRE LIST
      case TRCER_TESTS.BIRLA_FIBRE_LIST:
        logger.info(
          "Inside get all TRF list to get the BIRLA FIBRE name",
          { errorContext: errorContext }
        );
        //append companyKeyID from session
        variableList.companyKeyId = req.user.companyId;
        //Validate Data
        validatorResult =
          await tracerTestValidator.validateForGetThePlantName.validateAsync(
            variableList
          );
        //Service Call
        [data, responseData] = await tracerTestService.getBirlaFibreList(
          validatorResult
        );
       
        //calling DTO mapper (to convert the keys from snake case to camel case)
        var mappedData = data.map((tracerTest) =>
        new BirlaFibreListDTOMapper().map(tracerTest)
      );
      data = [responseData[0], mappedData]
        successMessage = tracerTestMessage.success.FetchedRecords;
        break;
      // controller to get the plant name
      case TRCER_TESTS.PLANT_NAME:
        logger.info(
          "Inside get all TRF list to get the plant name",
          { errorContext: errorContext }
        );
        //append companyKeyID from session
        variableList.companyKeyId = req.user.companyId;
        //Validate Data
        validatorResult =
          await tracerTestValidator.validateForGetThePlantName.validateAsync(
            variableList
          );
          // console.log("IN CONTROLLER validatorResult", validatorResult)
        //Service Call

        data = await tracerTestService.getPlantName(
          validatorResult
        );
        responseData = await tracerTestService.getPlantNameCount(
          validatorResult
        );
        // console.log("IN CONTROLLER", data,responseData)
        //calling DTO mapper (to convert the keys from snake case to camel case)
        var mappedData = data.map((tracerTest) =>
        new PlantNameListDTOMapper().map(tracerTest)
      );
      data = [responseData[0], mappedData]
        // data = [responseData[0]]
        successMessage = tracerTestMessage.success.FetchedRecords;
        break;
// Controller to call the fibre plant name
        case TRCER_TESTS.FIBRE_PLANT_NAME:
        logger.info(
          "Inside get all TRF list to get the plant name",
          { errorContext: errorContext }
        );
        //console.log("IN CONTROLLER variableList", variableList)
        //append companyKeyID from session
        variableList.companyKeyId = req.user.companyId;
        //Validate Data
        validatorResult =
          await tracerTestValidator.validateForGetTheFibrePlantName.validateAsync(
            variableList
          );
        //Service Call
        [data, responseData] = await tracerTestService.getFibrePlantName(
          validatorResult
        );
        //console.log("KHANSSSS ", responseData)
        //calling DTO mapper (to convert the keys from snake case to camel case)
        var mappedData = data.map((tracerTest) =>
          new fibrePlantMappingListDTOMapper().map(tracerTest)
        );
       // console.log("IN CONTROLLER variableList", data,responseData)
        data = [responseData[0], mappedData]
        successMessage = tracerTestMessage.success.fetchedTRFRecords;
        break;
        // Controller to Download the fibre name
        case TRCER_TESTS.DOWNLOAD_BIRLA_FIBRE_LIST:
        logger.info(
          "Inside get all TRF Download birla list",
          { errorContext: errorContext }
        );
        //append companyKeyID from session
        variableList.companyKeyId = req.user.companyId;
        //Validate Data
        validatorResult =
          await tracerTestValidator.validateForGetThePlantName.validateAsync(
            variableList
          );
        //Service Call
        [data, responseData] = await tracerTestService.downloadBirlaFibreList(
          validatorResult
        );
        //calling DTO mapper (to convert the keys from snake case to camel case)
        var mappedData = data.map((tracerTest) =>
        new BirlaFibreListDTOMapper().map(tracerTest)
      );
  
        data = [responseData[0], mappedData]
        successMessage = tracerTestMessage.success.FetchedRecords;
        break;
        // Controller to Download the Plant name
        case TRCER_TESTS.DOWNLOAD_PLANT_NAME_LIST:
        logger.info(
          "Inside get all TRF Download birla list",
          { errorContext: errorContext }
        );
        //append companyKeyID from session
        variableList.companyKeyId = req.user.companyId;
        //Validate Data
        validatorResult =
          await tracerTestValidator.validateForGetThePlantName.validateAsync(
            variableList
          );
        //Service Call
        [data, responseData] = await tracerTestService.downloadPlantNameList(
          validatorResult
        );
        //calling DTO mapper (to convert the keys from snake case to camel case)
        var mappedData = data.map((tracerTest) =>
        new PlantNameListDTOMapper().map(tracerTest)
      );
  
        data = [responseData[0], mappedData]
        successMessage = tracerTestMessage.success.FetchedRecords;
        break;
        // Controller to Download the fibre Plant name
        case TRCER_TESTS.DOWNLOAD_FIBRE_PLANT_LIST:
        logger.info(
          "Inside get all TRF list to get the plant name",
          { errorContext: errorContext }
        );
       // console.log("IN CONTROLLER variableList", variableList)
        //append companyKeyID from session
        variableList.companyKeyId = req.user.companyId;
        //Validate Data
        validatorResult =
          await tracerTestValidator.validateForGetTheFibrePlantName.validateAsync(
            variableList
          );
        //Service Call
        [data, responseData] = await tracerTestService.downloadFibrePlantMappingList(
          validatorResult
        );
        //calling DTO mapper (to convert the keys from snake case to camel case)
        var mappedData = data.map((tracerTest) =>
          new fibrePlantMappingListDTOMapper().map(tracerTest)
        );
        //console.log("IN CONTROLLER variableList", data,responseData)
        data = [responseData[0], mappedData]
        successMessage = tracerTestMessage.success.FetchedRecords;
        break;
  }
  // Send Responce
  if (data.length > 0) {
    res.status(httpStatus.OK).send({
      success: true,
      error: 0,
      message: successMessage,
      data: mappedData,
      totalRecords: parseInt(responseData[0]?.count),
    });
  } else {
    res.status(httpStatus.OK).send({
      success: true,
      error: 0,
      message: commonMessage.noRecords,
      data: data,
      totalRecords: totalRecordsCounts[0]?.count,
    });
  }
  logger.info(`${LoggerMessages.infoMessages.exited}getAllTracerTRF`, {
    errorContext: errorContext,
  });
};

//CONTROLLER for FETCHING TRF DETAILS List By Id
const getAllTracerTRFById = async (req, res) => {
  logger.info(`${LoggerMessages.infoMessages.entered}getAllTracerTRFById`, {
    errorContext: errorContext,
  });
  //Variable Decleration
  var responseData = "";
  var data = "";
  var validatorResult = "";
  var successMessage = "";
  var queryType = req.query.type;
  // var variableList = req.query;
  // delete variableList.type;

  //Switch to call respective service based on Type
  switch (queryType) {
    case TRCER_TESTS.SUBSCRIBERS_EMAILS:

      logger.info(`${LoggerMessages.infoMessages.entered}getTracerSubscribersEmails`, {
        errorContext: errorContext,
      });
      // Validate Data
      validatorResult = await tracerTestValidator.validateForSubscribersEmails.validateAsync(req.params);
      // Service Call
      data = await tracerTestService.tracerSubscribersEmails(validatorResult);

      // Setting Success Message
      successMessage = tracerTestMessage.success.fetchData;
      break;
    case TRCER_TESTS.REJECTED_LAB_USERS_EMAILS:
      logger.info(`${LoggerMessages.infoMessages.entered}getRejectedLabUsersEmails`, {
        errorContext: errorContext,
      });
      // Validate Data
      validatorResult = await tracerTestValidator.validateForSubscribersEmails.validateAsync(req.params);
      // Service Call
      data = await tracerTestService.rejectedLabUsersEmails(validatorResult);
      // Setting Success Message
      successMessage = tracerTestMessage.success.fetchData;
      break;

    case TRCER_TESTS.MARKETING_EMAILS:
      logger.info(`${LoggerMessages.infoMessages.entered}getTracerMarketingEmails`, {
        errorContext: errorContext,
      });
      // Validate Data
      validatorResult = await tracerTestValidator.validateForSubscribersEmails.validateAsync(req.params);
      // Service Call
      data = await tracerTestService.tracerMarketingEmails(validatorResult);

      // Setting Success Message
      successMessage = tracerTestMessage.success.fetchData;
      break;

    case TRCER_TESTS.LAB_USERS_EMAILS:
      logger.info(`${LoggerMessages.infoMessages.entered}getLabUsersEmails`, {
        errorContext: errorContext,
      });
      // Validate Data
      validatorResult = await tracerTestValidator.validateForSubscribersEmails.validateAsync(req.params);
      // Service Call
      data = await tracerTestService.labUsersEmails(validatorResult);
      // Setting Success Message
      successMessage = tracerTestMessage.success.fetchData;
      break;

    case TRCER_TESTS.DOCUMENTS:
      logger.info(`${LoggerMessages.infoMessages.entered}getTrfDocuments`, {
        errorContext: errorContext,
      });
      // Validate Data
      validatorResult = await tracerTestValidator.validateForTrfId.validateAsync(req.params);
      // Service Call
      responseData = await tracerTestService.trfDocuments(validatorResult);
      data = responseData.map((tracerTest) =>
        new tracerTestDTOMapper().map(tracerTest)
      );
      // Setting Success Message
      successMessage = tracerTestMessage.success.fetchData;
      break;

    case TRCER_TESTS.COURIER:
      logger.info(`${LoggerMessages.infoMessages.entered}getTrfByCourierId`, {
        errorContext: errorContext,
      });
      // Validate Data
      validatorResult = await tracerTestValidator.validateForTrfCourierId.validateAsync({ courierId: req.params.id });
      // Service Call
      data = await tracerTestService.trfByCourierId(validatorResult);
      // Setting Success Message
      successMessage = tracerTestMessage.success.fetchData;
      break;

    default:
      logger.info(`${LoggerMessages.infoMessages.entered}getTrfByTracerId`, {
        errorContext: errorContext,
      });
      // Validate Data
      validatorResult = await tracerTestValidator.validateForTrfId.validateAsync(req.params);
      // Service Call
      data = await tracerTestService.trfByTracerId(validatorResult);
      const responseData = new tracerTestDTOMapper().map(data.data[0], data.documentData[0])
      //console.log(data)
      data = responseData
      // data = data.map((tracerTest) =>
      //  new tracerTestDTOMapper().map(tracerTest) 
      // ); 
      // Setting Success Message
      successMessage = tracerTestMessage.success.fetchData;

  }
  // Send Responce
  if (data.length > 0) {
    res.status(httpStatus.OK).send({
      success: true,
      error: 0,
      message: successMessage,
      data: data,
      totalRecords: data.length,
    });
  } else {
    res.status(httpStatus.OK).send({
      success: true,
      error: 0,
      message: commonMessage.noRecords,
      data: data,
      totalRecords: data.length,
    });
  }
  logger.info(`${LoggerMessages.infoMessages.exited}getAllTracerTRFById`, {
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
  //calling Entity mapper for Tracer Test Entity (to convert the keys from camel case to snake case)
  requestData = new tracerTestEntityMapper().map(validatorResult);
  //Service Call to create Tracer Test
  const trfIdData = await tracerTestService.createTRF(requestData);
  const trfDocData = {
    trfId: trfIdData,
    documentName: validatorResult.documentName,
    documentFileName: validatorResult.documentFileName,
    createdBy: req.user.userId,
  };
  //Validate Data
  const validatorResultDOC =
    await tracerTestValidator.validateForCreateTRFDoc.validateAsync(trfDocData);
  //calling Entity mapper for Tracer Test Document Entity (to convert the keys from camel case to snake case)
  requestDocInfo = new tracerTestDocumentEntityMapper().map(validatorResultDOC);
  //Service Call to create Tracer Test Document
  data = await tracerTestService.createTRFDocument(requestDocInfo);
  //Setting Success Message
  successMessage = tracerTestMessage.success.createdTRFRecord;
  // Send Responce
  res.status(httpStatus.OK).send({
    success: true,
    error: 0,
    message: successMessage,
    data: trfIdData
  });
  // Log exit
  logger.info(`${LoggerMessages.infoMessages.exited}createTracerTest`, {
    errorContext: errorContext,
  });
};

// CONTROLLER for Duplicating TRF
const duplicateTracerTest = async (req, res) => {
  // Logging the entry in the controller
  logger.info(`${LoggerMessages.infoMessages.entered}duplicateTracerTest`, {
    errorContext: errorContext,
  });
  //Declaring variables
  var requestData = "";
  var requestDocInfo = "";
  var data = "";
  var validatorResult = "";
  var successMessage = "";
  var reqValues = {};
  //append companyKeyID and userID from session
  reqValues.userId = req.user.userId;
  reqValues.companyKeyId = req.user.companyId;
  //append trfId from params
  reqValues.trfId = req.params.id;
  //Validating Data
  validatorResult = await tracerTestValidator.validateForDuplicateTrf.validateAsync(reqValues);
  //calling Entity mapper for Tracer Test Entity (to convert the keys from camel case to snake case)
  requestData = new tracerTestEntityMapper().map(validatorResult);
  //Service Call to duplicate Tracer Test
  const trfIdData = await tracerTestService.duplicateTrf(requestData);
  const trfDocData = {
    trfId: trfIdData,
    documentName: validatorResult.documentName,
    documentFileName: validatorResult.documentFileName,
    createdBy: req.user.userId,
  };
  //Validate Data for trf document
  const validatorResultDOC =
    await tracerTestValidator.validateForCreateTRFDoc.validateAsync(trfDocData);
  //calling Entity mapper for Tracer Test Document Entity (to convert the keys from camel case to snake case)
  requestDocInfo = new tracerTestDocumentEntityMapper().map(validatorResultDOC);
  //Service Call to create Tracer Test Document
  if (!requestDocInfo.document_name) {
    requestDocInfo.document_name = '';
  }
  if (!requestDocInfo.document_file_name) {
    requestDocInfo.document_file_name = '';
  }
  data = await tracerTestService.createTRFDocument(requestDocInfo);
  //Setting Success Message
  successMessage = tracerTestMessage.success.duplicatedTRF;
  // Sending Response from the api call
  res.status(httpStatus.OK).send({
    success: true,
    error: 0,
    message: successMessage,
    data: trfIdData
  });
  // Logging the exit from the controller
  logger.info(`${LoggerMessages.infoMessages.exited}duplicateTracerTest`, {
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
  //calling Entity mapper for Tracer Test Entity (to convert the keys from camel case to snake case)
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
        modifiedBy: req.user.userId,
      };
      //Validate Data
      const validatorResultDOC =
        await tracerTestValidator.validateForEditTRFDoc.validateAsync(
          trfDocData
        );
      //calling Entity mapper for Tracer Test Document Entity (to convert the keys from camel case to snake case)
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
  res.status(httpStatus.OK).send({
    success: true,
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
  var requestData = "";
  var responseData = "";
  const queryType = req.body.type;
  var trfIdExistCount = 0;
  var reqValues = { trfId: req.params.id, userId: req.user.userId };

  //Switch to call respective service based on Type
  // UNSHORTLIST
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
      //calling Entity mapper for Tracer Test Entity (to convert the keys from camel case to snake case)
      requestData = new tracerTestEntityMapper().map(validatorResult);
      //Service Call
      trfIdExistCount = await tracerTestService.checkExistTrf(requestData); //check is TRF doc alreday exists
      if (trfIdExistCount[0].count != 0) {
        data = await tracerTestService.rejectTracerTRF(requestData); //If TRF exists then the reject TRF Service is called
        const emails = await tracerTestDAO.getLabUsersEmailForRejectCase(requestData)
        const emailLists = emails.map((email) => email.email)
        // GET RM EMAILS
        const rmEmails = await rmService.getRMUsersAndNotifyEmailsFromCompanyId(validatorResult?.companyKeyId, "reject", validatorResult?.trfId)
        let emailData = {
          rejectreason: true, // ADDING KEY
          invoiceNumber: data[0].invoice_number === null ? '0' : data[0].invoice_number,
          companyName: data[0].company_name,
          courierId: data[0].courier_id,
          tracerRegion: data[0].tracer_region,
          brandName: data[0].brand_name ? data[0].brand_name : null,
          subject: EMAIL_SUBJECTS.TRF_REJECTED,
          companyId: req.user.companyId,
          rejectReasonText: validatorResult.rejectReasonText,
          rejectRemark: validatorResult.rejectRemark,
          email: emailLists,
          ccEmails: rmEmails
        };
        emailController.sendEmail(emailData)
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
      //calling Entity mapper for Tracer Test Entity (to convert the keys from camel case to snake case)
      requestData = new tracerTestEntityMapper().map(validatorResult);
      //Service Call
      trfIdExistCount = await tracerTestService.checkExistTrf(requestData); //check is TRF doc alreday exists
      if (trfIdExistCount[0].count != 0) {
        data = await tracerTestService.shortlistTracerTRF(requestData); //If TRF exists then the shortlist TRF Service is called

        const emails = await tracerTestDAO.getMarketingUsersEmail()
        const emailLists = emails.map((email) => email.email)
        // EMAIL AFTER SHORTLISTING TRG
        let emailData = {
          shortlistTrf: true, // ADDING KEY
          invoiceNumber: data[0].invoice_number === null ? '0' : data[0].invoice_number,
          companyName: data[0].company_name,
          courierId: data[0].courier_id,
          tracerRegion: data[0].tracer_region,
          brandName: data[0].brand_name ? data[0].brand_name : null,
          subject: EMAIL_SUBJECTS.TRF_SHORTLISTED,
          companyId: req.user.companyId,
          email: emailLists
        };
        emailController.sendEmail(emailData)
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
      //calling Entity mapper for Tracer Test Entity (to convert the keys from camel case to snake case)
      requestData = new tracerTestEntityMapper().map(validatorResult);
      //Service Call
      trfIdExistCount = await tracerTestService.checkExistTrf(requestData); //check is TRF doc alreday exists
      if (trfIdExistCount[0].count != 0) {
        data = await tracerTestService.unshortlistTracerTRF(requestData); //If TRF exists then the shortlist TRF Service is called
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
      var trfIds = req.body.trfIds
      // var myArray = new Array();
      var myArray = req.body.trfIds;
      //console.log("req.body.trfIds", req.body.trfIds)

      // console.log('trfIds', trfIds)
      // if (trfIds.indexOf(',') > -1) {
      //   myArray = trfIds.split(",");

      if (myArray.length > 0) {
        // let todaysDate = new Date(); //get today's date
        // let randomValue = (Math.floor(10000 * Math.random())).toString(); //generating random value

        //let courier_id = `${todaysDate.getDate()}${todaysDate.getMonth() + 1}${todaysDate.getFullYear()}/${randomValue.padStart(4, "0000")}`; //creating a unique courier id of length 12 characters using current date and randmon numbers generator.
        let courier_id = await generateUniqueCourierId('tracer_trf','courier_id')
        for (let i = 0; i < myArray.length; i++) {
          var reqValues1 = { trfId: parseInt(myArray[i]), userId: req.user.userId };
          validatorResult =
            await tracerTestValidator.validateForUpdateDeleteTRF.validateAsync(
              reqValues1
            );
          // 
         // console.log('reqValues', reqValues)
          //calling Entity mapper for Tracer Test Entity (to convert the keys from camel case to snake case)
          requestData = new tracerTestEntityMapper().map(validatorResult);
          //Service Call
          trfIdExistCount = await tracerTestService.checkExistTrf(requestData); //check is TRF doc alreday exists
          if (trfIdExistCount[0].count != 0) {
            requestData.courier_id = courier_id;
            data = await tracerTestService.submitTracerTRF(requestData); //If TRF exists then the submit TRF Service is called

            // GET RM EMAILS
            const rmEmails = await rmService.getRMUsersAndNotifyEmailsFromCompanyId(validatorResult?.companyKeyId, "submit", validatorResult?.trfId)

            var address7, address5, address6, address4, address3, address2, address1, tracer1
            // EMAIL FOR SUBMITTING THE TRF
            let emailData = {
              SubmitTrf: true, // ADDING KEY
              invoiceNumber: data[0].invoice_number === null ? '0' : data[0].invoice_number,
              companyName: data[0].company_name,
              courierId: data[0].courier_id,
              tracerRegion: data[0].tracer_region,
              brandName: data[0].brand_name ? data[0].brand_name : null,
              subject: EMAIL_SUBJECTS.TRF_SUBMITTED,
              id: requestData.trf_id,
              companyId: req.user.companyId,
              ccEmails: rmEmails,
              days: data[0].tracer_region == "Turkey" ? '~3-4' : '~4-5'// added this for turkey condition
            };

            if (emailData.tracerRegion === "India") {
              tracer1 = "India lab :";
              address1 = "Grasim Industries Ltd."
              address2 = "Unit : Pulp & Fibre Innovation Center"
              address3 = "Mr. Ravi Patidar"
              address4 = "Plot No. 1 & 1-A/1, MIDC Taloja,"
              address5 = "Section NC-1 & NC-2,"
              address6 = "Taluka Panvel,"
              address7 = "Dist. Raigad 410208, Maharashtra, India"

            }
            else if (emailData.tracerRegion === "China") {
              tracer1 = "China lab :";
              address1 = "Birla Jingwei Fibres Co., Ltd."
              address2 = "Mr. Ravi Sharma"
              address3 = "Chenjiahu, Taiping Town, Fancheng District, Xiangyang City"
              address4 = "Hubei Province, PRC. Post code: 441133"
              address5 = "Phone No: 0710-2105555-8259/8004"
              address6 = ""
              address7 = ""

            }

            else {
              tracer1 = "Turkey lab :";
              address1 = "İlgili Kişi : Kemal Keskin."
              address2 = "Aditya Birla Elyaf Sanayi  ve Ticaret A.Ş"
              address3 = "Esentepe Mah. Büyükdere Caddesi "
              address4 = "Astoria  AVM -  B Kule Kat : 16 Daire :1602  No : 127 B"
              address5 = "İç kapı No : 63 Şişli İstanbul"
              address6 = "Phone No: + 90 533 601 12 80"
              address7 = ""
            }

            emailData.address1 = address1;
            emailData.address2 = address2;
            emailData.address3 = address3;
            emailData.address4 = address4;
            emailData.address5 = address5;
            emailData.address6 = address6;
            emailData.address7 = address7;


            const emails = await tracerTestDAO.subscriberEmails({ id: emailData.id })
            const emailLists = emails.map((email) => email.email)
            emailData.email = emailLists
            emailController.sendEmail(emailData)
          } else {
            throw new apiError.APIError(
              httpStatus.CONFLICT,
              tracerTestMessage.error.trfNotExists
            ); //If TRF does not exists throws error
          }
        }
      }
      // }
      //  else {


      //   var reqValues1 = { trfId: parseInt(trfIds), userId: req.user.userId };
      //   validatorResult =
      //     await tracerTestValidator.validateForUpdateDeleteTRF.validateAsync(
      //       reqValues1
      //     );

      //   requestData = new tracerTestEntityMapper().map(validatorResult);
      //   //Service Call
      //   console.log('requestData', requestData)
      //   trfIdExistCount = await tracerTestService.checkExistTrf(requestData); //check is TRF doc alreday exists
      //   if (trfIdExistCount[0].count != 0) {
      //     data = await tracerTestService.submitTracerTRF(requestData); //If TRF exists then the submit TRF Service is called
      //   } else {
      //     throw new apiError.APIError(
      //       httpStatus.CONFLICT,
      //       tracerTestMessage.error.trfNotExists
      //     ); //If TRF does not exists throws error
      //   }



      // }

      successMessage = tracerTestMessage.success.submittedTRFRecord;
      break;
    case TRCER_TESTS.UPDATE_REFERNCE_COURIER:
      logger.info("Inside updated Reference Courier for a TRF Case", {
        errorContext: errorContext,
      });
      reqValues.referenceCourierId = req.body.referenceCourierId;
      reqValues.otherCourierName = req.body.otherCourierName || "";
      reqValues.waybillNumber = req.body.waybillNumber;
      //Validate Data
      (validatorResult =
        await tracerTestValidator.validateForUpdateReferenceCourierId.validateAsync(
          reqValues
        ));
      //calling Entity mapper for Tracer Test Entity (to convert the keys from camel case to snake case)
      requestData = new tracerTestEntityMapper().map(validatorResult);
      //Service Call
      trfIdExistCount = await tracerTestService.checkExistTrf(requestData); //check is TRF doc alreday exists
      if (trfIdExistCount[0].count != 0) {
        let result = await tracerTestService.upadteReferenceCourierId(requestData); //If TRF exists then the reject TRF Service is called
        // ACKNOWLEDGE COURIER FUNCTIONALITY:- PARKED FOR NOW
        // if(result){
        //   responseData = await tracerTestDAO.getTrfEmailData({ trf_id: reqValues.trfId })
        //   data = responseData.map((tracerTest) =>
        //       new tracerTestDTOMapper().map(tracerTest)
        //   );
        //   const emailData = {
        //     trfInTransit: true,
        //     subject: EMAIL_SUBJECTS.TRF_IN_TRANSIT,
        //     brandName: data[0].brandName,
        //     invoiceNumber: data[0].invoiceNumber,
        //     companyName: data[0].companyName,
        //     courierId: data[0].courierId,
        //     courierName: `${reqValues.referenceCourierId} - ${reqValues.otherCourierName}`,
        //     waybillNumber: reqValues.waybillNumber,
        //     email: data[0].tracerRegion === 'India' ? 'birlatest.in@adityabirla.com' : 'birlatest.cn@adityabirla.com',
        //     tracer_region: data[0].tracerRegion
        //   }
        //   emailController.sendEmail(emailData)
        // }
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
      reqValues.companyKeyId = req.body.companyKeyId;
      reqValues.notVerifiedReasonText = req.body.notVerifiedReasonText;
      reqValues.testedBy = req.user.email;
      //Validate Data
      validatorResult =
        await tracerTestValidator.validateForNotVerifyTRF.validateAsync(
          reqValues
        );
      //calling Entity mapper for Tracer Test Entity (to convert the keys from camel case to snake case)
      requestData = new tracerTestEntityMapper().map(validatorResult);
      //Service Call
      trfIdExistCount = await tracerTestService.checkExistTrf(requestData); //check is TRF doc alreday exists
      if (trfIdExistCount[0].count != 0) {
        responseData = await tracerTestService.notVerifyTracerTRF(requestData); //If TRF exists then the submit TRF Service is called
        //calling DTO mapper for Tracer Test Response Data (to convert the keys from snake case to camel case)
        data = responseData.map((tracerTest) =>
          new tracerTestDTOMapper().map(tracerTest)
        );
        const emails = await tracerTestDAO.labEmails({ id: validatorResult.trfId })
        const emailLists = emails.map((email) => email.email)

        // GET RM EMAILS
        const rmEmails = await rmService.getRMUsersAndNotifyEmailsFromCompanyId(validatorResult.companyKeyId)
        const emailData = {
          rejectTrf: true,
          subject: EMAIL_SUBJECTS.TRF_NOT_VERIFIED,
          brandName: data[0].brandName,
          invoiceNumber: data[0].invoiceNumber,
          companyName: data[0].companyName,
          courierId: data[0].courierId,
          email: emailLists,
          tracer_region: data[0].tracerRegion,
          ccEmails: rmEmails
        }
        emailController.sendEmail(emailData)
      } else {
        throw new apiError.APIError(
          httpStatus.CONFLICT,
          tracerTestMessage.error.trfNotExists
        ); //If TRF does not exists throws error
      }
      successMessage = tracerTestMessage.success.notVerifiedTRFRecord;
      break;
    
    // Cancel TRF
    case TRCER_TESTS.CANCEL_TRF:
      console.log('Enter in cancel trf')
      logger.info("Entering into the Cancel TRF Controller", {
        errorContext: errorContext,
      });
      //append companyKeyID and userID from session
      reqValues.companyKeyId = req.body.companyKeyId;
      reqValues.cancelledTrfReasonText = req.body.cancelledTrfReasonText;
      //Validate Data
      validatorResult =
        await tracerTestValidator.validatorForCancelTRF.validateAsync(
          reqValues
        );
      //calling Entity mapper for Tracer Test Entity (to convert the keys from camel case to snake case)
      requestData = new tracerTestEntityMapper().map(validatorResult);
      //Service Call 
      trfIdExistCount = await tracerTestService.checkExistTrf(requestData); //check is TRF doc alreday exists
      if (trfIdExistCount[0].count != 0) {
        responseData = await tracerTestService.cancelTRF(requestData); //If TRF exists then the submit TRF Service is called
        //calling DTO mapper for Tracer Test Response Data (to convert the keys from snake case to camel case)
        data = responseData.map((tracerTest) =>
          new tracerTestDTOMapper().map(tracerTest)
        );

        // GET APPLICANT EMAIL IDS ALONG WITH THE ONES MENTIONED IN THE NOTIFY USER EMAILS
        const emails = await tracerTestDAO.getApplicantEmailsForTRF({ id: validatorResult.trfId })
        const emailLists = emails.map((email) => email.email)

        // GET RM EMAILS
        const rmEmails = await rmService.getRMUsersAndNotifyEmailsFromCompanyId(validatorResult.companyKeyId)
        const emailData = {
          cancelTrf: true,
          subject: EMAIL_SUBJECTS.TRF_CANCELLED,
          brandName: data[0].brandName,
          invoiceNumber: data[0].invoiceNumber,
          companyName: data[0].companyName,
          courierId: data[0].courierId,
          email: emailLists,
          tracer_region: data[0].tracerRegion,
          ccEmails: rmEmails,
          cancelledTrfReasonText: data[0].cancelledTrfReasonText
        }
        emailController.sendEmail(emailData)
      } else {
        throw new apiError.APIError(
          httpStatus.CONFLICT,
          tracerTestMessage.error.trfNotExists
        ); //If TRF does not exists throws error
      }
      successMessage = tracerTestMessage.success.cancelledTRFRecord;
      break;
    case TRCER_TESTS.VERIFY:
      logger.info(`${LoggerMessages.infoMessages.entered}verifyTrf`, {
        errorContext: errorContext,
      });
      //  reqValues.testedBy = req.body.userId;

      reqValues.companyKeyId = req.body.companyKeyId
      reqValues.testedBy = req.body.testedBy
     // console.log("HERE IN THE TRF VERIFY TO CHECK", reqValues)
      // reqValues.
      // Validate Data
      validatorResult = await tracerTestValidator.validateForTrfVerification.validateAsync(reqValues);
      // Service Call
      await tracerTestService.trfVerify(validatorResult);
      responseData = await tracerTestDAO.getTrfEmailData({ trf_id: validatorResult.trfId })
      data = responseData.map((tracerTest) =>
        new tracerTestDTOMapper().map(tracerTest)
      );
      const emails = await tracerTestDAO.labEmails({ id: validatorResult.trfId })
      const emailLists = emails.map((email) => email.email)
      if (data.length > 0) {

        // GET RM EMAILS
        const rmEmails = await rmService.getRMUsersAndNotifyEmailsFromCompanyId(validatorResult.companyKeyId)
        //console.log("RM EMAILS ", rmEmails, " company Id ", validatorResult?.companyKeyId)
        const emailData = {
          verifyTrf: true,
          subject: EMAIL_SUBJECTS.TRF_VERIFIED,
          brandName: data[0].brandName,
          invoiceNumber: data[0].invoiceNumber,
          companyName: data[0].companyName,
          courierId: data[0].courierId,
          email: emailLists,
          ccEmails: rmEmails,
          tracer_region: data[0].tracerRegion
        }
        emailController.sendEmail(emailData)
      }

      // Setting Success Message
      successMessage = tracerTestMessage.success.verifiedTRF;
      break;
     // to revert the birla fibre status
      case TRCER_TESTS.BIRLA_FIBRE_ADMIN_STATUS:
        logger.info("Inside update the status", {
          errorContext: errorContext,
        });
        reqValues.birlaFibreId = req.params.id;
        reqValues.status = req.body.isActive;
        delete reqValues.trfId
   
        validatorResult =
          await tracerTestValidator.validateForBirlaFibreStatus.validateAsync(
            reqValues
          );
      
          let result = await tracerTestService.birlaFibreStatus(validatorResult); //If TRF exists then the reject TRF Service is called
        
        successMessage = 'Updated the Birla Fibre Status';
        break;
        // to revert the fibre Plant status
        case TRCER_TESTS.PLANT_NAME_ADMIN_STATUS:
          logger.info("Inside updated the plant name status", {
            errorContext: errorContext,
          });
          reqValues.plantId = req.params.id;
          reqValues.status = req.body.isActive;
          delete reqValues.trfId
        
          validatorResult =
            await tracerTestValidator.validateForPlantNameStatus.validateAsync(
              reqValues
            );
       
            let result1 = await tracerTestService.plantNameStatus(validatorResult); //If TRF exists then the reject TRF Service is called
          
          successMessage = 'Updated the Birla Fibre Status';
          break;
           // to revert the fibre plant status
          case TRCER_TESTS.FIBRE_PLANT_NAME_ADMIN_STATUS:
            logger.info("Inside updated the Fibre Plant status", {
              errorContext: errorContext,
            });
            reqValues.id = req.params.id;
            reqValues.status = req.body.isActive;
            delete reqValues.trfId
 
            validatorResult =
              await tracerTestValidator.validateForFibrePlantNameStatus.validateAsync(
                reqValues
              );
            //calling Entity mapper for Tracer Test Entity (to convert the keys from camel case to snake case)
            // requestData = new tracerTestEntityMapper().map(validatorResult);
            //Service Call
            
              let result2 = await tracerTestService.fibrePlantStatus(validatorResult); //If TRF exists then the reject TRF Service is called
            
            successMessage = 'Updated the Birla Fibre Status';
            break;
    case TRCER_TESTS.IS_ACKNOWLEDGED:
      logger.info("Inside Acknowledge TRF Case", {
        errorContext: errorContext,
      });
      //console.log("Inside Acknowledge TRF Case")
      reqValues.comments = req.body.comments;
      //Validate Data
      validatorResult =
        await tracerTestValidator.validateForAcknowledgeTRF.validateAsync(
          reqValues
        );
      //calling Entity mapper for Tracer Test Entity (to convert the keys from camel case to snake case)
      requestData = new tracerTestEntityMapper().map(validatorResult);
      //Service Call
      responseData = await tracerTestService.acknowledgeTracerTRF(requestData);
      //calling DTO mapper for Tracer Test Response Data (to convert the keys from snake case to camel case)
      data = responseData.map((tracerTest) =>
        new tracerTestDTOMapper().map(tracerTest)
      );
      if (responseData) {
        const emails = await tracerTestDAO.labEmails({ id: validatorResult.trfId })
        const emailLists = emails.map((email) => email.email)
        const emailData = {
          acknowledgeTrf: true,
          subject: EMAIL_SUBJECTS.TRF_ACKNOWLEDGED,
          brandName: data[0].brandName,
          invoiceNumber: data[0].invoiceNumber,
          companyName: data[0].companyName,
          courierId: data[0].courierId,
          email: emailLists,
          tracer_region: data[0].tracerRegion
        }
        emailController.sendEmail(emailData)
      }
      successMessage = tracerTestMessage.success.trfAcknowledged;
       // TO REVERT THE TRF STATUS
      case TRCER_TESTS.REVERT_TRF:
        logger.info("Inside Revert TRF Case", {
          errorContext: errorContext,
        });
       // console.log("KHANS IS REVERT", req.body)
        //append companyKeyID and userID from session
        reqValues.companyKeyId = req.body.companyKeyId;
        reqValues.revertReason = req.body.revertReason;
        reqValues.previousStatus = req.body.previousStatus
        //reqValues.testedBy = req.user.userId;
        //Validate Data
        validatorResult =
          await tracerTestValidator.validateForRevertTRF.validateAsync(
            reqValues
          );
        //calling Entity mapper for Tracer Test Entity (to convert the keys from camel case to snake case)
        requestData = new tracerTestEntityMapper().map(validatorResult);
        //Service Call
        trfIdExistCount = await tracerTestService.checkExistTrf(requestData); //check is TRF doc alreday exists
        if (trfIdExistCount[0].count != 0) {
          responseData = await tracerTestService.revertTracerTRF(requestData); //If TRF exists then the submit TRF Service is called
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
  res.status(httpStatus.OK).send({
    success: true,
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
  var requestData = "";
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
  //calling Entity mapper for Tracer Test Entity (to convert the keys from camel case to snake case)
  requestData = new tracerTestEntityMapper().map(validatorResult);
  //Service Call
  const trfIdExistCount = await tracerTestService.checkExistTrf(requestData); //check is TRF doc alreday exists
  if (trfIdExistCount[0].count != 0) {
    data = await tracerTestService.deleteTRF(requestData); //If TRF exists then the delete service is called
  } else {
    throw new apiError.APIError(
      httpStatus.CONFLICT,
      tracerTestMessage.error.trfNotExists
    ); // If TRF does not exist
  }
  //Setting Success Message
  successMessage = tracerTestMessage.success.deletedTRF;
  // Send Responce
  res.status(httpStatus.OK).send({
    success: true,
    error: 0,
    message: successMessage,
  });
  // Log exit
  logger.info(`${LoggerMessages.infoMessages.exited}deleteTracerTest`, {
    errorContext: errorContext,
  });
};

const deleteSaveAsDraftTRF = async (req, res) => {
  logger.info(`${LoggerMessages.infoMessages.entered}deleteSaveAsDraftTRF`, {
    errorContext: errorContext,
  });
  // Variable Declaration
  var data = "";
  const reqValues = {};
  reqValues.trfId = req.params.id;
  reqValues.userId = req.user.userId;

  //Validate Data
  const validatorResult =
    await tracerTestValidator.validateForUpdateDeleteTRF.validateAsync(
      reqValues
    );
  //calling Entity mapper for Tracer Test Entity (to convert the keys from camel case to snake case)
  const requestData = new tracerTestEntityMapper().map(validatorResult);
  //Service Call
  const trfIdExistCount = await tracerTestService.checkExistTrf(requestData); //check is TRF doc already exists
  if (trfIdExistCount[0].count != 0) {
    data = await tracerTestService.deleteSaveAsDraftTRF(requestData); //If TRF exists then the delete service is called
  } else {
    throw new apiError.APIError(
      httpStatus.CONFLICT,
      tracerTestMessage.error.trfNotExists
    ); // If TRF does not exist
  }
  //Setting Success Message
  const successMessage = tracerTestMessage.success.deleteSaveAsDraft;
  // Send Responce
  res.status(httpStatus.OK).send({
    success: true,
    error: 0,
    message: successMessage,
  });
  // Log exit
  logger.info(`${LoggerMessages.infoMessages.exited}deleteSaveAsDraftTRF`, {
    errorContext: errorContext,
  });
};

// const sendDummyMail = async(req, res) => {
//   let address5, address6, address4, address3, address2, address1, tracer1

//   // EMAIL FOR SUBMITTING THE TRF
//   let emailData = {
//     SubmitTrf: true, // ADDING KEY
//     invoiceNumber: 'TESTING AUTO EMAIL ALERT ON UAT 2.0',
//     companyName: 'Brand India Ltd',
//     courierId: 213,
//     tracerRegion: 'India',
//     brandName: 'Brand',
//     subject: EMAIL_SUBJECTS.TRF_SUBMITTED,
//     id: 1234,
//     companyId: 223,
//     email: 'shivani.tyagi@in.gt.com, furkhan.pasha@in.gt.com, gopi.t@adityabirla.com',
//   };

//   if (emailData.tracerRegion === "India") {
//     tracer1 = "India lab :";
//     address1 = "Grasim Industries Ltd."
//     address2 = "Unit : Pulp & Fibre Innovation Center"
//     address3 = "Attn: PFIC Lab Manager(Mr. Nilesh Waghmare)"
//     address4 = "Plot No. 1 & 1-A/1, MIDC Taloja, Section NC-1 & NC-2"
//     address5 = "Taluka Panvel"
//     address6 = "Dist. Raigad 410208, Maharashtra, India"
//   }
//   else {
//     tracer1 = "China lab :";
//     address1 = "Birla Jingwei Fibres Co., Ltd."
//     address2 = "Attn: BJFC Lab Manager (Ms. Jiang Fang)"
//     address3 = "Chenjiahu, Taiping Town, Fancheng District, Xiangyang City"
//     address4 = "Hubei Province, PRC. Post code: 441133"
//     address5 = "Phone No: 0710-2105555-8070"
//     address6 = ""
//   }
//   emailData.address1 = address1;
//   emailData.address2 = address2;
//   emailData.address3 = address3;
//   emailData.address4 = address4;
//   emailData.address5 = address5;
//   emailData.address6 = address6;
//   emailController.sendEmail(emailData)
//   res.status(httpStatus.OK).send({
//     success: true,
//     error: 0,
//     message: "sent successfully",
//   });
// }


//Controller to add the Fibre 
const addBirlaFibre = async (req, res) => {
  logger.info(`${LoggerMessages.infoMessages.entered}addbirlaFibre`, {
    errorContext: errorContext,
  });
  //Variable Decleration
  var requestData = "";
  var requestDocInfo = "";
  var data = "";
  var validatorResult = "";
  var successMessage = "";
  var reqValues = req.body;
  const queryType = req.body.type;

  switch (queryType) {
//case to add the Birla Fibre 
  case TRCER_TESTS.ADD_BIRLA_FIBRE:
    logger.info(`${LoggerMessages.infoMessages.entered}to add Birla Fibre`, {
      errorContext: errorContext,
    });
    //  reqValues.testedBy = req.body.userId;
    validatorResult =
    await tracerTestValidator.validateForAddBirlaFibreName.validateAsync(reqValues);
   //Service Call to create Tracer Test
   await tracerTestService.addBirlaFibre(validatorResult);
  //Setting Success Message
  successMessage = tracerTestMessage.success.AddBirlaFibre;

    break;
    //case to add the Plant name
    case TRCER_TESTS.ADD_PLANT_NAME:
    logger.info(`${LoggerMessages.infoMessages.entered}to add plant name`, {
      errorContext: errorContext,
    });
    //  reqValues.testedBy = req.body.userId;
    validatorResult =
    await tracerTestValidator.validateForAddPlantName.validateAsync(reqValues);
   //Service Call to create Tracer Test
   await tracerTestService.addPlantName(validatorResult);
  //Setting Success Message
  successMessage = tracerTestMessage.success.AddBirlaFibre;

    break;
  //case to add the Fibre Plant name
    case TRCER_TESTS.ADD_FIBRE_PLANT_NAME:
      logger.info(`${LoggerMessages.infoMessages.entered}to add Fibre plant name`, {
        errorContext: errorContext,
      });
      validatorResult =
      await tracerTestValidator.validateForAddFIBREPlantName.validateAsync(reqValues);
     //Service Call to create Tracer Test
     await tracerTestService.addFibrePlantMapping(validatorResult);
    //Setting Success Message
    successMessage = tracerTestMessage.success.AddBirlaFibre;
      break;
  }
  // Send Responce
  res.status(httpStatus.OK).send({
    success: true,
    error: 0,
    message: successMessage
  });
  // Log exit
  logger.info(`${LoggerMessages.infoMessages.exited}createTracerTest`, {
    errorContext: errorContext,
  });
  
};
export default {
  getAllTracerTRF,
  getAllTracerTRFById,
  createTracerTest,
  editTracerTest,
  setTracerTestStatus,
  deleteTracerTest,
  deleteSaveAsDraftTRF,
  duplicateTracerTest,
  addBirlaFibre,
  // sendDummyMail
};
