import { fileURLToPath } from "url";
import { logger } from "../../../config/logger.js";
import { LoggerMessages, commonMessage, lookupMessage } from "../../../utils/Messages.js";
import lookupsServices from "./lookupsServices.js";

/*------------------------to fetch file path from where the log is logged and pass it to logger ----------------------------*/
var errorContext = fileURLToPath(import.meta.url);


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
  successMessage = lookupMessage.success.fetchedTracerRegions;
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

export default {
    getAllTracerMarketingRegion,
}
