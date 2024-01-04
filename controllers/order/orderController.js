import httpStatus from "http-status";
import { LoggerMessages, orderErrorMessage } from '../../utils/Messages.js'
import { logger } from "../../config/logger.js"; 
import { fileURLToPath } from "url";
import {ORDERS} from "../../helpers/commonStrings.js"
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
  uploadOrderServices,
  getneworderServices, getproducttypeServices , getorderproductServices , getproductcategoryServices , updateorderreadServices , getAllGarmentTypeServices
,getalllablelistServices , gettagrequeststatusServices , getsuppliercompaniesServices , cancelorderServices , getsuppliertypeServices , createtagrequestService, fulfilledorderServices, dashboardgetordersServices , getincomingordersdownloadServices , getoutgoingordersServices, getoutgoingordersdownloadServices, placeorderServices,
getOrderEmailUsersService, getOrderIdByOrderNumberService, getOrderTraceService, updateOrderService, updateOrderProductService, unlinkOrderService, deleteOrderService, deleteOrderProductService, isOrderShipmentStartedService,  getLinkingOrdersServices
} from "./orderServices.js";
import { validateIncomingOrder, validateViewOrder, validategetnewOrder, validateCreateOrder, validateUnlinkOrder, validateOrderNoDuplicate,validateAddOrderProduct, validateUploadOrder,validategetOrderproduct  , validateupdateOrder , 
  validategettagrequest , validategetsuppliercompanies , validatecancelorder, validategetsuppliertype , validatecreatetagrequest, validatefulfilledorder, validatedashboardgetorders , validategetincomingordersdownload , validategetoutgoingorders , validategetoutgoingordersdownload, validateplaceorder,
  getOrderEmailUsersValidator, getOrderIdByOrderNumberValidator, getOrderTraceValidator, updateOrderValidator, updateOrderProductValidator, unlinkOrderValidator, deleteOrderValidator, deleteOrderProductValidator, validateOrderid, validateLinkingOrders} from "./orderValidator.js";

  var filePath = fileURLToPath(import.meta.url);

//  this controller is called to get a paticular order by order_id
const vieworder = async (req, res) => {
  logger.info(`${LoggerMessages.infoMessages.entered} vieworder`,{filepath: filePath})
  try {
   // console.log('Input Para',req.params.id);
   // var orderid = req.params;
    const validationData = await validateViewOrder.validateAsync(req.params);
   // console.log('validationData',validationData);
    const orderid = validationData.id;
   // console.log('order_id',orderid);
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
          logger.error(`${LoggerMessages.errorMessages.validationError}${errorMessage}`,{filepath: filePath});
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
      logger.error(`${LoggerMessages.errorMessages.otherError}${err.message}`,{filepath: filePath});
      res.status(httpStatus.INTERNAL_SERVER_ERROR).send({
        error: 1,
        msg: err.message,
        data: null,
      });
    }
  }
  logger.info(`${LoggerMessages.infoMessages.exited} vieworder`,{filepath: filePath})
};
// this controller is used to get incomingorder for the user (WIP)
const getincomingorders = async (req, res) => {
  logger.info(`${LoggerMessages.infoMessages.entered} getincomingorders`,{filepath: filePath})
  try {
    // const {companykey_id,
    //   from_date,
    //   to_date,
    //   search_text,
    //   db_param_text,
    //   page_size,
    //   page_number}  = req.body;
    //const {orderId} = req.params;
    const validationData = await validateIncomingOrder.validateAsync(req.body);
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
     console.log("search_text11",search_text);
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
    console.log("search_text1",search_text);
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
          logger.error(`${LoggerMessages.errorMessages.validationError}${errorMessage}`,{filepath: filePath});
      console.log("errorMessage", errorMessage);
      res
        .status(httpStatus.INTERNAL_SERVER_ERROR)
        .send({ error: 1, msg: errorMessage, data: null });
    } else {
      logger.error(`${LoggerMessages.errorMessages.otherError}${err.message}`,{filepath: filePath});
      // For other types of errors, use a generic error message.
      console.log("errorMessage last else", err.message);
      res
        .status(httpStatus.INTERNAL_SERVER_ERROR)
        .send({ error: 1, msg: err.message, data: null });
    }
  }
  logger.info(`${LoggerMessages.infoMessages.exited} getincomingorders`,{filepath: filePath})
};
// this controller is user to get any new orders
const getnewrecordcount = async (req, res) => {
    const validationData = await validategetnewOrder.validateAsync(req.body);
    const {
        company_keyid,
    } = validationData;
    //const { order_number, order_companykeyid } = req.query;
    // console.log("req.body",req.body);
    // console.log("order_number",order_number,"order_companykeyid",order_companykeyid);
    // console.log("validationData",validationData);
    const result = await getneworderServices(
        company_keyid
    );
    res
      .status(httpStatus.OK)
      .send({ error: 0, msg: "New Orders extracted successfully", data: result });
};

const getUom = async (req, res) => {
  logger.info(`${LoggerMessages.infoMessages.entered} getUom`,{filepath: filePath})
  try {
  
    const result = await getUomServices(
      req.params.id,
      req.query.type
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
          logger.error(`${LoggerMessages.errorMessages.validationError}${errorMessage}`,{filepath: filePath});
      res
        .status(httpStatus.INTERNAL_SERVER_ERROR)
        .send({ error: 1, msg: errorMessage, data: null });
    } else {
      logger.error(`${LoggerMessages.errorMessages.otherError}${err.message}`,{filepath: filePath});
      // For other types of errors, use a generic error message.
      console.log("errorMessage last else", err.message);
      res
        .status(httpStatus.INTERNAL_SERVER_ERROR)
        .send({ error: 1, msg: err.message, data: null });
    }
  }
  logger.info(`${LoggerMessages.infoMessages.exited} getUom`,{filepath: filePath})
};

// Controller to get email id of all users to be notified while placing/ cancelling the order.
const getOrderEmailUsers = async(req, res, next) => {
  try {
      const orderId = await getOrderEmailUsersValidator.validateAsync( req.params );  
      const result = await getOrderEmailUsersService(orderId);  
      res.status(httpStatus.OK).send({ error: 0, msg: orderErrorMessage.success.userEmailId, data: result });
    } catch (err) {
      err.filePath = filePath;
      console.log("err",err)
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
      err.filePath = filePath;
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
      err.filePath = filePath;
      next(err);
    }
}

// controller to update the Order
const updateOrder = async (req, res, next) => {
      const { orderId } = req.params;
      console.log("order_id",req.params,"req.body",req.body)
      const {orderNumber, orderCompanyKeyId, supplierCompanyKeyId, orderDate, orderExpectedDate, orderDescription, userId} = req.body;
      const result = await updateOrderValidator.validateAsync({orderId, orderNumber, orderCompanyKeyId, supplierCompanyKeyId, orderDate, orderExpectedDate, orderDescription, userId })
      const [data] = await updateOrderService( result )
      res.send(
          {
              error: 0,
              msg: orderErrorMessage.success.orderUpdated,
              data: data
          }
      )
}

// controller to update the products in Order
const updateOrderProduct = async (req, res, next) => {
      const result = await updateOrderProductValidator.validateAsync(req.body)
      const [data] = await updateOrderProductService(result.orderProductId, result.companyKeyId, result.productName, result.productDescription, result.productId, result.productQty, result.productUom, result.pGLM, result.pMPG, result.blendPercentage, result.userId, result.pGPG)
      res.send(
          {
              error: 0,
              msg: orderErrorMessage.success.orderProductUpdated,
              data: data
          }
      )
};

// controller to unlink the order
const linkUnlinkPlaceCancelOrder = async (req, res, next) => {
      const action = req.query.action;
      switch(action){
        case "unlink" :  const orderId = req.params.orderId;
        const { orderCompanyKeyId, userId } = req.body;
        const result = await unlinkOrderValidator.validateAsync({ orderId, orderCompanyKeyId, userId})
        console.log("result",result)
        const [data] = await unlinkOrderService(result)
        res.send(
            {
                error: 0,
                msg: `Order unlinked Successfully`,
                data: data
            }
        );
        break;
        case "link" : const response = await linkOrderValidator.validateAsync(req.body);
        // const {
        //     orderid, ordercompany_key_id, linkedorder_id, linkedcompany_key_id, user_id
        // } = result;
        //`console.log('Order id is ', orderid); `
        const data1 = await linkOrderService(response.orderid, response.ordercompany_key_id, response.linkedorder_id, response.linkedcompany_key_id, response.user_id);
        res.status(httpStatus.OK).
            send(
                {
                    error: 0,
                    msg: `Order Linked Successfully`,
                    data: data1
                }
            );
            break;
      }
      // if(action === 'unlink') {
      //   const orderId = req.params.orderId;
      //   const { ordercompany_key_id, user_id } = req.body;
      //   const result = await unlinkOrderValidator.validateAsync({ orderId, ordercompany_key_id, user_id})
      //   console.log("result",result)
      //   const [data] = await unlinkOrderService(result)
      //   res.send(
      //       {
      //           error: 0,
      //           msg: `Order unlinked Successfully`,
      //           data: data
      //       }
      //   )
      // } else if(action === 'link') {
      //   console.log('Request Body is ', req.body);
      //   const result = await linkOrderValidator.validateAsync(req.body);
      //   const {
      //       orderid, ordercompany_key_id, linkedorder_id, linkedcompany_key_id, user_id
      //   } = result;
      //   `console.log('Order id is ', orderid); `
      //   const data = await linkOrderService(result.orderid, result.ordercompany_key_id, result.linkedorder_id, result.linkedcompany_key_id, result.user_id);
      //   res.status(httpStatus.OK).
      //       send(
      //           {
      //               error: 0,
      //               msg: `Order Linked Successfully`,
      //               data: data
      //           }
      //       );
      // }
}

// controller to delete Order by orderId
const deleteOrder = async (req, res, next) => {
    const orderId = req.params.orderId;
    const userId = req.body.user_id;
    const result = await deleteOrderValidator.validateAsync({orderId , userId})
    const [id, data] = await deleteOrderService( result );
      res.send(
          {
              error: 0,
              msg: `${orderErrorMessage.success.orderDeleted} : ${id}`,
              data: data
          }
      )
};

// controller to delete Order by orderid and user_id
const deleteOrderProduct = async (req, res, next) => {
      const { orderId: user_id, productId: orderproduct_id } = req.params;
      const result = await deleteOrderProductValidator.validateAsync({orderproduct_id, user_id})
      const [id, data] = await deleteOrderProductService(result);
      res.send(
          {
              error: 0,
              msg: `Product with id : ${id} in order is deleted Successfully `,
              data: data
          }
      )
};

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
};

const addOrderProduct = async (req, res) => {
  logger.info(`${LoggerMessages.infoMessages.entered} addOrderProduct`,{filepath: filePath})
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
          logger.error(`${LoggerMessages.errorMessages.validationError}${errorMessage}`,{filepath: filePath});
      res
        .status(httpStatus.INTERNAL_SERVER_ERROR)
        .send({ error: 1, msg: errorMessage, data: null });
    } else {
      logger.error(`${LoggerMessages.errorMessages.otherError}${err.message}`,{filepath: filePath});
      // For other types of errors, use a generic error message.
      console.log("errorMessage last else", err.message);
      res
        .status(httpStatus.INTERNAL_SERVER_ERROR)
        .send({ error: 1, msg: err.message, data: null });
    }
  }
  logger.info(`${LoggerMessages.infoMessages.exited} addOrderProduct`,{filepath: filePath})
};

const createOrder = async (req, res) => {
  logger.info(`${LoggerMessages.infoMessages.entered} createOrder`,{filepath: filePath})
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
          logger.error(`${LoggerMessages.errorMessages.validationError}${errorMessage}`,{filepath: filePath});
      res
        .status(httpStatus.INTERNAL_SERVER_ERROR)
        .send({ error: 1, msg: errorMessage, data: null });
    } else {
      logger.error(`${LoggerMessages.errorMessages.otherError}${err.message}`,{filepath: filePath});
      // For other types of errors, use a generic error message.
      console.log("errorMessage last else", err.message);
      res
        .status(httpStatus.INTERNAL_SERVER_ERROR)
        .send({ error: 1, msg: err.message, data: null });
    }
  }
  logger.info(`${LoggerMessages.infoMessages.exited} createOrder`,{filepath: filePath})
};


// const unlinkOrder = async (req, res) => {
//   try {
//    const validationData = await validateUnlinkOrder.validateAsync(req.body);
//     const {
//       orderid,
//       ordercompany_key_id,
//       user_id
//       } = validationData;
 
//     const result = await unlinkOrderServices(
//       orderid,
//       ordercompany_key_id,
//       user_id
//     );
//     res
//       .status(httpStatus.OK)
//       .send({ error: 0, msg: "Orders unlink successfully", data: result });
//   } catch (err) {
//     // console.error(":==================:", err, ":==========:");
//     if (err.isJoi) {
//       const errorMessage =
//         err.details && err.details.length > 0
//           ? `${err.details[0].path.join(".")} ${err.details[0].message}`
//           : "Validation error";
//       console.log("errorMessage1", errorMessage);
//       res
//         .status(httpStatus.INTERNAL_SERVER_ERROR)
//         .send({ error: 1, msg: errorMessage, data: null });
//     } else {
//       // For other types of errors, use a generic error message.
//       console.log("errorMessage last else", err.message);
//       res
//         .status(httpStatus.INTERNAL_SERVER_ERROR)
//         .send({ error: 1, msg: err.message, data: null });
//     }
//   }
// };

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
         .send({ error: 0, msg: "duplicate status", data: result });
      
      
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

const getproducttype = async (req, res) => {
    try {
      //const { order_number, order_companykeyid } = req.query;
      // console.log("req.body",req.body);
      // console.log("order_number",order_number,"order_companykeyid",order_companykeyid);
      // console.log("validationData",validationData);
      const result = await getproducttypeServices();
      res
        .status(httpStatus.OK)
        .send({ error: 0, msg: "New Orders extracted successfully", data: result });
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

  const getorderproduct = async (req, res) => {
    try {
      const validationData = await validategetOrderproduct.validateAsync(req.body);
      const {
        orderid,
      } = validationData;
      //const { order_number, order_companykeyid } = req.query;
      // console.log("req.body",req.body);
      // console.log("order_number",order_number,"order_companykeyid",order_companykeyid);
      // console.log("validationData",validationData);
      const result = await getorderproductServices(
        orderid
      );
      res
        .status(httpStatus.OK)
       // console.log("KHAns result" , )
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

  const getproductcategory = async (req, res) => {
    try {
      //const { order_number, order_companykeyid } = req.query;
      // console.log("req.body",req.body);
      // console.log("order_number",order_number,"order_companykeyid",order_companykeyid);
      // console.log("validationData",validationData);
      const result = await getproductcategoryServices();
      res
        .status(httpStatus.OK)
        .send({ error: 0, msg: "New Orders for extracted successfully", data: result });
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

  const updateorderread = async (req, res) => {
    try {
      const validationData = await validateupdateOrder.validateAsync(req.body);
      const {
        orderid,
      } = validationData;
      //const { order_number, order_companykeyid } = req.query;
      // console.log("req.body",req.body);
      // console.log("order_number",order_number,"order_companykeyid",order_companykeyid);
      // console.log("validationData",validationData);
      const result = await updateorderreadServices(
        orderid
      );
      res
        .status(httpStatus.OK)
       // console.log("KHAns result" , )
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

  const getAllGarmentType = async (req, res) => {
    try {
      //const { order_number, order_companykeyid } = req.query;
      // console.log("req.body",req.body);
      // console.log("order_number",order_number,"order_companykeyid",order_companykeyid);
      // console.log("validationData",validationData);
      const result = await getAllGarmentTypeServices();
      res
        .status(httpStatus.OK)
        .send({ error: 0, msg: "New Orders for extracted successfully", data: result });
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

  const getalllablelist = async (req, res) => {
    try {
      //const { order_number, order_companykeyid } = req.query;
      // console.log("req.body",req.body);
      // console.log("order_number",order_number,"order_companykeyid",order_companykeyid);
      // console.log("validationData",validationData);
      const result = await getalllablelistServices();
      res
        .status(httpStatus.OK)
        .send({ error: 0, msg: "New Orders for extracted successfully", data: result });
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

  const gettagrequeststatus = async (req, res) => {
    try {
      logger.info(`${LoggerMessages.infoMessages.entered} gettagrequeststatus`,{filepath: filePath})
      const {ID} = req.params;
      const validationData = await validategettagrequest.validateAsync({ID});
      // const {
      //   orderid,
      // } = validationData;
      //const { order_number, order_companykeyid } = req.query;
      // console.log("req.body",req.body);
      // console.log("order_number",order_number,"order_companykeyid",order_companykeyid);
       console.log("validationData",validationData);
      const result = await gettagrequeststatusServices(
        validationData
      );
      res
        .status(httpStatus.OK)
       // console.log("KHAns result" , )
        .send({ error: 0, msg: "Tag request extracted successfully", data: result });
    } catch (err) {
      // console.error(":==================:", err, ":==========:");
      if (err.isJoi) {
        const errorMessage =
          err.details && err.details.length > 0
            ? `${err.details[0].path.join(".")} ${err.details[0].message}`
            : "Validation error";
            logger.error(`${LoggerMessages.errorMessages.validationError}${errorMessage}`,{filepath: filePath});
            console.log("errorMessage", errorMessage);
        res
          .status(httpStatus.INTERNAL_SERVER_ERROR)
          .send({ error: 1, msg: errorMessage, data: null });
      } else {
        logger.error(`${LoggerMessages.errorMessages.otherError}${err.message}`,{filepath: filePath});
        // For other types of errors, use a generic error message.
        console.log("errorMessage last else", err.message);
        res
          .status(httpStatus.INTERNAL_SERVER_ERROR)
          .send({ error: 1, msg: err.message, data: null });
      }
    }
    logger.info(`${LoggerMessages.infoMessages.exited} gettagrequeststatus`,{filepath: filePath})
  };

  const getsuppliercompanies = async (req, res) => {
    try {
      const validationData = await validategetsuppliercompanies.validateAsync(req.body);
      const {
        company_keyid,
      } = validationData;
      //const { order_number, order_companykeyid } = req.query;
      // console.log("req.body",req.body);
      // console.log("order_number",order_number,"order_companykeyid",order_companykeyid);
      // console.log("validationData",validationData);
      const result = await getsuppliercompaniesServices(
        company_keyid
      );
      res
        .status(httpStatus.OK)
       // console.log("KHAns result" , )
        .send({ error: 0, msg: "Supplier companies extracted successfully", data: result });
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

  const cancelorder = async (req, res) => {
    try {
      const validationData = await validatecancelorder.validateAsync(req.body);
      const {
        orderid,
        cancelreason,
        user_id,
      } = validationData;
      //const { order_number, order_companykeyid } = req.query;
      // console.log("req.body",req.body);
      // console.log("order_number",order_number,"order_companykeyid",order_companykeyid);
      // console.log("validationData",validationData);
      const result = await cancelorderServices(
        orderid,
        cancelreason,
        user_id
      );
      res
        .status(httpStatus.OK)
       // console.log("KHAns result" , )
        .send({ error: 0, msg: "cancelled order successfully", data: result });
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
  const getsuppliertype = async (req, res) => {
    try {
      const validationData = await validategetsuppliertype.validateAsync(req.body);
      const {
        company_keyid,
      } = validationData;
      //const { order_number, order_companykeyid } = req.query;
      // console.log("req.body",req.body);
      // console.log("order_number",order_number,"order_companykeyid",order_companykeyid);
      // console.log("validationData",validationData);
      const result = await getsuppliertypeServices(
        company_keyid
      );
      res
        .status(httpStatus.OK)
       // console.log("KHAns result" , )
        .send({ error: 0, msg: "Fetched supplier type successfully", data: result });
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
  
  const createtagrequest = async (req, res) => {
    try {
      const validationData = await validatecreatetagrequest.validateAsync(req.body);
      const {
        company_keyid , 
        orderid , 
        ordernumber , 
        quantityrequest , 
        labelid , 
        styleno , 
        p_color , 
        p_remarks , 
        fibre_name , 
        p_garment_type , 
        gst_no , 
        p_address , 
        p_pincode , 
        person_name , 
        csvemail , 
        person_no , 
        user_id ,
      } = validationData;
      //const { order_number, order_companykeyid } = req.query;
      // console.log("req.body",req.body);
      // console.log("order_number",order_number,"order_companykeyid",order_companykeyid);
      // console.log("validationData",validationData);
      const result = await createtagrequestService(
        company_keyid , 
        orderid , 
        ordernumber , 
        quantityrequest , 
        labelid , 
        styleno , 
        p_color , 
        p_remarks , 
        fibre_name , 
        p_garment_type , 
        gst_no , 
        p_address , 
        p_pincode , 
        person_name , 
        csvemail , 
        person_no , 
        user_id ,
      );
      res
        .status(httpStatus.OK)
       // console.log("KHAns result" , )
        .send({ error: 0, msg: "Fetched supplier type successfully", data: result });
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
  const fulfilledorder = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} fulfilledorder`,{filepath: filePath})
    try {
      const {orderId} = req.params;
      const {userid}  = req.body;
      console.log("KHANS", req.body)
      const validationData = await validatefulfilledorder.validateAsync({orderId,userid});
      // const {
      //   userid,
      // } = validationData;
      //const { order_number, order_companykeyid } = req.query;
      // console.log("req.body",req.body);
      // console.log("order_number",order_number,"order_companykeyid",order_companykeyid);
     console.log("validationData",validationData);
      const result = await fulfilledorderServices(
        validationData
      );
      res
        .status(httpStatus.OK)
       // console.log("KHAns result" , )
        .send({ error: 0, msg: "order fullfilled successfully", data: result });
    } catch (err) {
      // console.error(":==================:", err, ":==========:");
      if (err.isJoi) {
        const errorMessage =
          err.details && err.details.length > 0
            ? `${err.details[0].path.join(".")} ${err.details[0].message}`
            : "Validation error";
            logger.error(`${LoggerMessages.errorMessages.validationError}${errorMessage}`,{filepath: filePath});
        console.log("errorMessage", errorMessage);
        res
          .status(httpStatus.INTERNAL_SERVER_ERROR)
          .send({ error: 1, msg: errorMessage, data: null });
      } else {
        logger.error(`${LoggerMessages.errorMessages.otherError}${err.message}`,{filepath: filePath});
        // For other types of errors, use a generic error message.
        console.log("errorMessage last else", err.message);
        res
          .status(httpStatus.INTERNAL_SERVER_ERROR)
          .send({ error: 1, msg: err.message, data: null });
      }
    }
    logger.info(`${LoggerMessages.infoMessages.exited} fulfilledorder`,{filepath: filePath})
  };
  const dashboardgetorders = async (req, res) => {
    try {
      console.log("from_date", req.body);
      const validationData = await validatedashboardgetorders.validateAsync(req.body);
      // const {
      //   from_date,
      //   to_date,
      // } = validationData;
      // //const { order_number, order_companykeyid } = req.query;
      // 
      // console.log("order_number",order_number,"order_companykeyid",order_companykeyid);
      // console.log("validationData",validationData);
      const result = await dashboardgetordersServices(
        validationData.from_date,
        validationData.to_date
      );
     // console.log("to_date",to_date);
      res
        .status(httpStatus.OK)
       // console.log("KHAns result" , )
        .send({ error: 0, msg: "order extracted successfully", data: result[0],totalRecords:result[0].length });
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

  const getincomingordersdownload = async (req, res) => {
    try {
      const validationData = await validategetincomingordersdownload.validateAsync(req.body);
      const {
        companykey_id,
        from_date,
        to_date,
        search_text,
        db_param_text, 
      } = validationData;
      //const { order_number, order_companykeyid } = req.query;
       console.log("search_text11",search_text);
      // console.log("order_number",order_number,"order_companykeyid",order_companykeyid);
      // console.log("validationData",validationData);
        const result = await getincomingordersdownloadServices(
        companykey_id,
        from_date,
        to_date,
        search_text,
        db_param_text,
      );
      console.log("search_text1",search_text);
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


  const getOrders = async (req, res) => {
    const type = req.query.type
    //const action = req.query.action
    try {
      if(type==ORDERS.INCOMING){
        const validationData = await validateIncomingOrder.validateAsync(req.body);
        const {
          companykey_id,
          from_date,
          to_date,
          search_text,
          db_param_text,
          page_size,
          page_number,
        } = validationData;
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
          .send({ error: 0, msg: "Orders extracted successfully INCOMING", data: result });
      }
      else if(type==ORDERS.OUTGOING)
      {
        console.log("OUTGOIING")
        const validationData = await validategetoutgoingorders.validateAsync(req.body);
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
         console.log("search_text11",search_text);
        // console.log("order_number",order_number,"order_companykeyid",order_companykeyid);
        // console.log("validationData",validationData);
          const result = await getoutgoingordersServices(
          companykey_id,
          from_date,
          to_date,
          search_text,
          db_param_text,
          page_size,
          page_number,
        );
        console.log("search_text1",search_text);
        res
          .status(httpStatus.OK)
          .send({ error: 0, msg: "Orders extracted successfully outgoing", data: result });
      }


      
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
  const getoutgoingordersdownload = async (req, res) => {
    try {
      const validationData = await validategetoutgoingordersdownload.validateAsync(req.body);
      const {
        companyKeyId,
        fromDate,
        to_date,
        search_text,
        db_param_text,
      } = validationData;
      //const { order_number, order_companykeyid } = req.query;
       console.log("search_text11",search_text);
      // console.log("order_number",order_number,"order_companykeyid",order_companykeyid);
      // console.log("validationData",validationData);
        const result = await getoutgoingordersdownloadServices(
        companykey_id,
        from_date,
        to_date,
        search_text,
        db_param_text
      );
      console.log("search_text1",search_text);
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

  const placeorder = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} placeorder`,{filepath: filePath})
    try {
      const validationData = await validateplaceorder.validateAsync(req.body);
      const {
        orderid,
        ordercompany_key_id,
        user_id,
      } = validationData;
     
        const result = await placeorderServices(
          orderid,
          ordercompany_key_id,
          user_id,
      );
   //   console.log("search_text1",search_text);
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
            logger.error(`${LoggerMessages.errorMessages.validationError}${errorMessage}`,{filepath: filePath});
        res
          .status(httpStatus.INTERNAL_SERVER_ERROR)
          .send({ error: 1, msg: errorMessage, data: null });
      } else {
        logger.error(`${LoggerMessages.errorMessages.otherError}${err.message}`,{filepath: filePath});
        // For other types of errors, use a generic error message.
        console.log("errorMessage last else", err.message);
        res
          .status(httpStatus.INTERNAL_SERVER_ERROR)
          .send({ error: 1, msg: err.message, data: null });
      }
    }
    logger.info(`${LoggerMessages.infoMessages.exited} vieworder`,{filepath: filePath})
  };

  const getLinkingOrders = async (req, res) => {
    logger.info(`${LoggerMessages.infoMessages.entered} getLinkingOrders`,{filepath: filePath})
    try {
      const validationData = await validateLinkingOrders.validateAsync(req.body);
      const {
        companykey_id,
        from_date,
        to_date,
        search_text,
        page_size,
        page_number,
      } = validationData;
      
      // console.log("order_number",order_number,"order_companykeyid",order_companykeyid);
      // console.log("validationData",validationData);
        const result = await getLinkingOrdersServices(
        companykey_id,
        from_date,
        to_date,
        search_text,
        page_size,
        page_number,
      );
      
      res
        .status(httpStatus.OK)
        .send({ error: 0, msg: "Linking Orders extracted successfully", data: result });
    } catch (err) {
      // console.error(":==================:", err, ":==========:");
      if (err.isJoi) {
        const errorMessage =
          err.details && err.details.length > 0
            ? `${err.details[0].path.join(".")} ${err.details[0].message}`
            : "Validation error";
            logger.error(`${LoggerMessages.errorMessages.validationError}${errorMessage}`,{filepath: filePath});
        res
          .status(httpStatus.INTERNAL_SERVER_ERROR)
          .send({ error: 1, msg: errorMessage, data: null });
      } else {
        logger.error(`${LoggerMessages.errorMessages.otherError}${err.message}`,{filepath: filePath});
        // For other types of errors, use a generic error message.
        console.log("errorMessage last else", err.message);
        res
          .status(httpStatus.INTERNAL_SERVER_ERROR)
          .send({ error: 1, msg: err.message, data: null });
      }
    }
    logger.info(`${LoggerMessages.infoMessages.exited} getLinkingOrders`,{filepath: filePath})
  };
  


export { getincomingorders, vieworder, getnewrecordcount , getproducttype , getorderproduct , getproductcategory , updateorderread ,
getAllGarmentType, getalllablelist , gettagrequeststatus , getsuppliercompanies , cancelorder , getsuppliertype ,createtagrequest, fulfilledorder, dashboardgetorders , getincomingordersdownload , getOrders , getoutgoingordersdownload , placeorder,
getUom, addOrderProduct, createOrder, linkUnlinkPlaceCancelOrder, checkOrderNoDuplicate, uploadOrder, getOrderEmailUsers, getOrderIdByOrderNumber, getOrderTrace, updateOrder, updateOrderProduct, deleteOrder, deleteOrderProduct, isOrderShipmentStarted, getLinkingOrders};
