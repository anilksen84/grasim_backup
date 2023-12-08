import httpStatus from "http-status";
// import create

/**
 * User controller entry function
 *
 * @param {*} req - express HTTP request object
 * @param {*} res - express HTTP response object
 */

import {
  getincomingorderServices,
  vieworderServices,
} from "./orderServices.js";
import { validateOrderincoming, validateViewOrder } from "./orderValidator.js";

//  this controller is called to get a paticular order by order_id
const vieworder = async (req, res) => {
  try {
    const validationData = await validateViewOrder.validateAsync(req.body);
    const { orderid } = validationData;
    const result = await vieworderServices(orderid);
    res.status(httpStatus.OK).send({
      error: 0,
      msg: "Orders extracted successfully",
      data: result,
    });
  } catch (err) {
    // console.error(":==================:", err, ":==========:");
    if (err.isJoi) {
      const errorMessage =
        err.details && err.details.length > 0
          ? `${err.details[0].path.join(".")} ${err.details[0].message}`
          : "Validation error";
      res.status(httpStatus.PRECONDITION_FAILED).send({
        error: 1,
        msg: errorMessage,
        data: null,
      });
    } else if (err.status == 409) {
      res.status(httpStatus.CONFLICT).send({
        error: 1,
        msg: err.message,
        data: null,
      });
    } else {
      // For other types of errors, use a generic error message.
      res.status(httpStatus.INTERNAL_SERVER_ERROR).send({
        error: 1,
        msg: err.message,
        data: null,
      });
    }
  }
};
// this controller is used to get incomingorder for the user (WIP)
const getincomingorders = async (req, res) => {
  try {
    const validationData = await validateOrderincoming.validateAsync(req.body);
    const {
      companykey_id,
      from_date,
      to_date,
      search_text,
      db_param_text,
      page_size,
      page_number,
    } = validationData;
    //const { order_number, order_companykeyid } = req.query;
    // console.log("req.body",req.body);
    // console.log("order_number",order_number,"order_companykeyid",order_companykeyid);
    // console.log("validationData",validationData);
    const result = await getincomingorderServices(
      companykey_id,
      from_date,
      to_date,
      search_text,
      db_param_text,
      page_size,
      page_number
    );
    res
      .status(httpStatus.OK)
      .send({ error: 0, msg: "Orders extracted successfully", data: result });
  } catch (err) {
    // console.error(":==================:", err, ":==========:");
    if (err.isJoi) {
      const errorMessage =
        err.details && err.details.length > 0
          ? `${err.details[0].path.join(".")} ${err.details[0].message}`
          : "Validation error";
      console.log("errorMessage", errorMessage);
      res
        .status(httpStatus.INTERNAL_SERVER_ERROR)
        .send({ error: 1, msg: errorMessage, data: null });
    } else {
      // For other types of errors, use a generic error message.
      console.log("errorMessage last else", err.message);
      res
        .status(httpStatus.INTERNAL_SERVER_ERROR)
        .send({ error: 1, msg: err.message, data: null });
    }
  }
};

const getnewrecordcount = async (req, res) => {
  try {
    const validationData = await validateOrderincoming.validateAsync(req.body);
    const {
      companykey_id,
      from_date,
      to_date,
      search_text,
      db_param_text,
      page_size,
      page_number,
    } = validationData;
    //const { order_number, order_companykeyid } = req.query;
    // console.log("req.body",req.body);
    // console.log("order_number",order_number,"order_companykeyid",order_companykeyid);
    // console.log("validationData",validationData);
    const result = await getincomingorderServices(
      companykey_id,
      from_date,
      to_date,
      search_text,
      db_param_text,
      page_size,
      page_number
    );
    res
      .status(httpStatus.OK)
      .send({ error: 0, msg: "Orders extracted successfully", data: result });
  } catch (err) {
    // console.error(":==================:", err, ":==========:");
    if (err.isJoi) {
      const errorMessage =
        err.details && err.details.length > 0
          ? `${err.details[0].path.join(".")} ${err.details[0].message}`
          : "Validation error";
      console.log("errorMessage", errorMessage);
      res
        .status(httpStatus.INTERNAL_SERVER_ERROR)
        .send({ error: 1, msg: errorMessage, data: null });
    } else {
      // For other types of errors, use a generic error message.
      console.log("errorMessage last else", err.message);
      res
        .status(httpStatus.INTERNAL_SERVER_ERROR)
        .send({ error: 1, msg: err.message, data: null });
    }
  }
};
export { getincomingorders, vieworder, getnewrecordcount };
// module.exports = {
//     getOrderEmailusers
// }
