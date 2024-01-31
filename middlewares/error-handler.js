import httpStatus from 'http-status';
import { ValidationError } from 'express-json-validator-middleware';
import { logger } from "../config/logger.js";
import { fileURLToPath } from "url";
import { LoggerMessages } from "../utils/Messages.js"

import * as errors from '../utils/api-error.js';

const { APIError } = errors.default;

export default async (err, req, res, next) => {
  let { status } = err;
  const { message } = err;
  console.log(err)
  let error = {};
  let msg;

  // catch all api errors
  if (err instanceof APIError) {
    msg = message;
  } else if (err.isJoi) {
    status = httpStatus.PRECONDITION_FAILED;
    msg = err.message;
    error = err.validationErrors;
    console.log("err",err,"err.pathhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhh",err.details[0].path);
    console.log("err.contextttttttttttttt",err.details[0].context);
    logger.error(`${LoggerMessages.errorMessages.validationError}${msg}`);
  }
  else {
    status = httpStatus.INTERNAL_SERVER_ERROR;
    msg = err.message; //'Something went wrong!';
    error = err;
    console.log("err",err,"err.pathhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhh",err.details[0].path);
    console.log("err.contextttttttttttttt",err.details[0].context);
    logger.error(`${LoggerMessages.errorMessages.otherError}${err.message}`);
  }

  // connect all errors
  return res.status(status).send({
    success: false,
    msg,
    error,
  });
};
