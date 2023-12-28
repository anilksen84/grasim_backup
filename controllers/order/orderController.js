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
  getUomServices,
  createOrderServices,
  unlinkOrderServices,
  checkOrderNoDuplicateServices,
  addOrderProductServices,
  uploadOrderServices
} from "./orderServices.js";
import { validateOrderincoming, validateViewOrder, validateCreateOrder, validateUnlinkOrder, validateOrderNoDuplicate,validateAddOrderProduct, validateUploadOrder} from "./orderValidator.js";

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

const getUom = async (req, res) => {
  try {
  
    const result = await getUomServices(
      req.query.company_keyid,
      req.query.unit_map_type
    );
    res
      .status(httpStatus.OK)
      .send({ error: 0, msg: "extracted UOM list", data: result });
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

const addOrderProduct = async (req, res) => {
  try {
   const validationData = await validateAddOrderProduct.validateAsync(req.body);
    const {
      p_order_id,
      companykey_id,
      productname,
      productdescription,
      productid,
      productqty,
      productuom,
      p_glm,
      p_mpg,
      blendpercentage,
      user_id,
      p_gpg
    } = validationData;
    //const { order_number, order_companykeyid } = req.query;
    // console.log("req.body",req.body);
    // console.log("order_number",order_number,"order_companykeyid",order_companykeyid);
    // console.log("validationData",validationData);
    const result = await addOrderProductServices(
      req.body.p_order_id,
      req.body.companykey_id,
      req.body.productname,
      req.body.productdescription,
      req.body.productid,
      req.body.productqty,
      req.body.productuom,
      req.body.p_glm,
      req.body.blendpercentage,
      req.body.p_mpg,
      req.body.user_id,
      req.body.p_gpg,
      
    );
    res
      .status(httpStatus.OK)
      .send({ error: 0, msg: "Orders Product added successfully", data: result });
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

const createOrder = async (req, res) => {
  try {
   const validationData = await validateCreateOrder.validateAsync(req.body);
    const {
      ordernumber,
      order_companykey_id,
      supplier_companykey_id,
      orderdate,
      orderstatus,
      orderdescription,
      orderexpecteddate, 
      created_by
      } = validationData;
 
    const result = await createOrderServices(
      ordernumber,
      order_companykey_id,
      supplier_companykey_id,
      orderdate,
      orderexpecteddate,
      orderdescription,
      orderstatus,
      created_by,
      
    );
    res
      .status(httpStatus.OK)
      .send({ error: 0, msg: "Orders created successfully", data: result });
  } catch (err) {
    // console.error(":==================:", err, ":==========:");
    if (err.isJoi) {
      const errorMessage =
        err.details && err.details.length > 0
          ? `${err.details[0].path.join(".")} ${err.details[0].message}`
          : "Validation error";
      console.log("errorMessage1", errorMessage);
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


const unlinkOrder = async (req, res) => {
  try {
   const validationData = await validateUnlinkOrder.validateAsync(req.body);
    const {
      orderid,
      ordercompany_key_id,
      user_id
      } = validationData;
 
    const result = await unlinkOrderServices(
      orderid,
      ordercompany_key_id,
      user_id
    );
    res
      .status(httpStatus.OK)
      .send({ error: 0, msg: "Orders unlink successfully", data: result });
  } catch (err) {
    // console.error(":==================:", err, ":==========:");
    if (err.isJoi) {
      const errorMessage =
        err.details && err.details.length > 0
          ? `${err.details[0].path.join(".")} ${err.details[0].message}`
          : "Validation error";
      console.log("errorMessage1", errorMessage);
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

const checkOrderNoDuplicate = async (req, res) => {
  try {
   const validationData = await validateOrderNoDuplicate.validateAsync(req.body);
    const {
      order_no,
      company_key_id,
      orderid
      } = validationData;
 
    const result = await checkOrderNoDuplicateServices(
      order_no,
      company_key_id,
      orderid
    );
    res
      .status(httpStatus.OK)
      .send({ error: 0, msg: "Orders unlink successfully", data: result });
  } catch (err) {
    // console.error(":==================:", err, ":==========:");
    if (err.isJoi) {
      const errorMessage =
        err.details && err.details.length > 0
          ? `${err.details[0].path.join(".")} ${err.details[0].message}`
          : "Validation error";
      console.log("errorMessage1", errorMessage);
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


const uploadOrder = async (req, res) => {
  try {
   const validationData = await validateUploadOrder.validateAsync(req.body);
    const {
       user_id,
       companykey_id
      } = validationData;
 
    const result = await uploadOrderServices(
      user_id,
      companykey_id
     
    );
    res
      .status(httpStatus.OK)
      .send({ error: 0, msg: "Orders unlink successfully", data: result });
  } catch (err) {
    // console.error(":==================:", err, ":==========:");
    if (err.isJoi) {
      const errorMessage =
        err.details && err.details.length > 0
          ? `${err.details[0].path.join(".")} ${err.details[0].message}`
          : "Validation error";
      console.log("errorMessage1", errorMessage);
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



export { getincomingorders, vieworder, getnewrecordcount, getUom, addOrderProduct, createOrder, unlinkOrder,checkOrderNoDuplicate, uploadOrder

};
// module.exports = {
//     getOrderEmailusers
// }
