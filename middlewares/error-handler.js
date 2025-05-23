import httpStatus from 'http-status';
import { logger } from "../config/logger.js";
import { LoggerMessages } from "../utils/Messages.js"

import * as errors from '../utils/api-error.js';

const { APIError } = errors.default;

export default async (err, req, res, next) => {
  let { status } = err;
  const { message } = err;
  let error = {};
  let msg;
  let loggerMsg;
  // Declaring an object to modify it as per the need to log into the logger - errorObject
  let errorObject;
  console.log(err)
  let data = [];
  // catch all api errors
  if (err instanceof APIError) {
    console.log("err contains", err)
    // Defining errorObject for cases of APIError
    errorObject = {
      'userId': `${req?.user?.userId || 'Unknown'}`,
      'companyId': `${req?.user?.companyId || 'Unknown'}`,
      'parameters': { ...req?.body },
      'message': `${err?.message}`,
    }
    error = err?.error;
    msg = message;
    loggerMsg = LoggerMessages.errorMessages.validationError;
  }
  else if (err.isJoi) {
    // Defining errorObject for cases of Joi validation errors
    errorObject = {
      'userId': `${req?.user?.userId}`,
      'companyId': `${req?.user?.companyId}`,
      'parameters': { ...err?._original },
      'message': `${err?.details[0]?.message}`
    }
    status = httpStatus.PRECONDITION_FAILED;
    msg = err?.message;
    error = err?.validationErrors;
    loggerMsg = LoggerMessages.errorMessages.validationError;
  }
  else if (err?.response?.status == 404) {
    errorObject = {
      'userId': `${req?.user?.userId}`,
      'companyId': `${req?.user?.companyId}`,
      'errorName': `${err?.name}`,
    }
    status = httpStatus.NOT_FOUND;
    msg = 'Keycloak user not found!';
    error = err;
    loggerMsg = LoggerMessages.errorMessages.otherError;
  }
  else {
    // Defining errorObject for cases other than above, such as Sequelize Database errors,etc.
    // For this case, the errorParamters are stored in the err.parent
    errorObject = {
      'userId': `${req?.user?.userId}`,
      'companyId': `${req?.user?.companyId}`,
      'errorName': `${err?.name}`,
      'errorParamters': { 'code': `${err?.parent?.code}`, 'where': `${err?.parent?.where}`, 'sql': `${err?.parent?.sql}`, 'parameters': `${err?.parent?.parameters}` },
      'paramters': req?.body != null ? JSON.parse(JSON.stringify(req?.body, null, 2)) : `empty body`,
      'message': `${err?.message}`
    }
    status = httpStatus.INTERNAL_SERVER_ERROR;
    msg = err?.message || 'Something went wrong!';
    error = err;
    loggerMsg = LoggerMessages.errorMessages.otherError;
  }
  errorObject['method'] = req?.method || 'Unable to fetch';
  errorObject['url'] = req?.url || 'Unable to fetch';
  errorObject['userType'] = req?.user?.userType || 'Unable to fetch';
  console.log("errorObject  ", errorObject)
  logger.error(errorObject);
  // connect all errors
  return res.status(status).send({
    success: false,
    msg,
    error,
    data
  });
};
