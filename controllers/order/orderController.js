import httpStatus from "http-status";
import { orderErrorMessage } from '../../utils/Messages.js'
// import create

/**
 * User controller entry function
 *
 * @param {*} req - express HTTP request object
 * @param {*} res - express HTTP response object
 */

import {
  getincomingorderServices,vieworderServices,getOrderEmailUsersService, getOrderIdByOrderNumberService, getOrderTraceService, updateOrderService, updateOrderProductService, unlinkOrderService, deleteOrderService, deleteOrderProductService, isOrderShipmentStartedService
} from "./orderServices.js";
import { validateOrderincoming, validateViewOrder, getOrderEmailUsersValidator, getOrderIdByOrderNumberValidator, getOrderTraceValidator, updateOrderValidator, updateOrderProductValidator, unlinkOrderValidator, deleteOrderValidator, deleteOrderProductValidator, validateOrderid } from "./orderValidator.js";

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

// Controller to get email id of all users to be notified while placing/ cancelling the order.
const getOrderEmailUsers = async(req, res, next) => {
  try {
      const validationData = await getOrderEmailUsersValidator.validateAsync( req.params ); 
      const { order_id } = validationData
      console.log('validationData',validationData)    
      const result = await getOrderEmailUsersService(order_id);  
      res.status(httpStatus.OK).send({ error: 0, msg: orderErrorMessage.success.userEmailId, data: result });
    } catch (err) {
     next(err);
}
}

// controller to get order_id by ordernumber
const getOrderIdByOrderNumber = async(req, res, next) => {
  try {
      const orderNumber = req.params.orderNumber;
      const orderCompanyKeyId = req.body.order_companykeyid;
      const validationData = await getOrderIdByOrderNumberValidator.validateAsync({orderNumber, orderCompanyKeyId});
      const result = await getOrderIdByOrderNumberService(orderNumber,orderCompanyKeyId);  
      res.status(httpStatus.OK).send({ error: 0, msg: orderErrorMessage.success.orderId, data: result });
    } catch (err) {
      next(err);
    }
}

const getOrderTrace = async(req, res, next) => {
  try {
      const validationData = await getOrderTraceValidator.validateAsync(req.body);
      const { linked_orderid } = validationData 
      const result = await getOrderTraceService(linked_orderid);  
      res.status(httpStatus.OK).send({ error: 0, msg: orderErrorMessage.success.orderTrace, data: result });
    } catch (err) {
      next(err);
    }
}

// controller to update the Order
const updateOrder = async (req, res, next) => {
  try {
      const result = await updateOrderValidator.validateAsync(req.body)
      const [data] = await updateOrderService( [result.ordernumber, result.order_companykey_id, result.supplier_companykey_id , result.orderdate, result.orderexpecteddate, result.orderdescription, result.user_id, result.orderid] )
      res.send(
          {
              error: 0,
              msg: orderErrorMessage.success.orderUpdated,
              data: data
          }
      )
  } catch (err) {
    next(err);
  }
}

// controller to update the products in Order
const updateOrderProduct = async (req, res, next) => {
  try {
      const result = await updateOrderProductValidator.validateAsync(req.body)
      const [data] = await updateOrderProductService(result.order_productid, result.companykey_id, result.productname, result.productdescription, result.productid, result.productqty, result.productuom, result.p_glm, result.p_mpg, result.blendpercentage, result.user_id, result.p_gpg)
      res.send(
          {
              error: 0,
              msg: `Order products updated Successfully`,
              data: data
          }
      )
  } catch (err) {
     next(err);
  }
}

// controller to unlink the order
const unlinkOrder = async (req, res, next) => {
  try {
      const result = await unlinkOrderValidator.validateAsync(req.body)
      const [data] = await unlinkOrderService(result.orderid, result.ordercompany_key_id, result.user_id)
      res.send(
          {
              error: 0,
              msg: `Order unlinked Successfully`,
              data: data
          }
      )
  } catch (err) {
    next(err);
 }
}

// controller to delete Order by orderId
const deleteOrder = async (req, res, next) => {
  try {
    const result = await deleteOrderValidator.validateAsync(req.body)
    const [id, data] = await deleteOrderService(result.orderid, result.user_id);
      res.send(
          {
              error: 0,
              msg: `${orderErrorMessage.success.orderDeleted} : ${id}`,
              data: data
          }
      )
  } catch (err) {
     next(err);
  }
}

// controller to delete Order by orderid and user_id
const deleteOrderProduct = async (req, res, next) => {
  try {
      const result = await deleteOrderProductValidator.validateAsync(req.body)
      const [id, data] = await deleteOrderProductService(result.orderproduct_id, result.user_id);
      res.send(
          {
              error: 0,
              msg: `Product with id : ${id} in order is deleted Successfully `,
              data: data
          }
      )
  } catch (err) {
      next(err);
  }
}

//to check whether the shipment is started or not 
const isOrderShipmentStarted = async(req , res)=>{
  try {
    const validationData = await validateOrderid.validateAsync({
        orderid:req.body.orderid
    });
    const { orderid } = validationData
      console.log('validationData',validationData)    
    const data = await isOrderShipmentStartedService(orderid);
    res.status(httpStatus.OK).send({ error: 0, msg: "Order Shipment started successfully", data: data });
    
}
catch (err) {
  // console.error(":==================:", err, ":==========:");
  if (err.isJoi) {
    const errorMessage = err.details && err.details.length > 0
      ? `${err.details[0].path.join('.')} ${err.details[0].message}`
      : 'Validation error';
      console.log("errorMessage",errorMessage);
    res.status(httpStatus.INTERNAL_SERVER_ERROR).send({ error: 1, msg: errorMessage, data: null });
  }else {
    // For other types of errors, use a generic error message.
    console.log("errorMessage last else",err.message);
    res.status(httpStatus.INTERNAL_SERVER_ERROR).send({ error: 1, msg: err.message, data: null });
  }
}
}

export { getincomingorders, vieworder, getnewrecordcount, getOrderEmailUsers, getOrderIdByOrderNumber, getOrderTrace, updateOrder, updateOrderProduct, unlinkOrder, deleteOrder, deleteOrderProduct, isOrderShipmentStarted };
// module.exports = {
//     getOrderEmailusers
// }
