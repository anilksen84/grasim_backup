import httpStatus from 'http-status';
import { logger } from "../config/logger.js";
import { LoggerMessages } from "../utils/Messages.js"

import * as errors from '../utils/api-error.js';

const { APIError } = errors.default;

export default async (err, req, res, next) => {
  let { status } = err;
  const { message } = err;
  console.log(err)

  let error = {};
  let msg;
  let loggerMsg;
  let data = [];

  // catch all api errors
  if (err instanceof APIError) {
    msg = message;
    loggerMsg = LoggerMessages.errorMessages.validationError;
  } else if (err.isJoi) {
    status = httpStatus.PRECONDITION_FAILED;
    msg = err.message;
    error = err.validationErrors;

    logger.error(`${LoggerMessages.errorMessages.validationError}${msg}`);
  }
  else {
    status = httpStatus.INTERNAL_SERVER_ERROR;
    msg = 'Something went wrong!';
    error = err;

    logger.error(`${LoggerMessages.errorMessages.otherError}${err.message}`);
  }
  logger.error(`${loggerMsg}${msg}`);

  // connect all errors
  return res.status(status).send({
    success: false,
    msg,
    error,
    data
  });
};
