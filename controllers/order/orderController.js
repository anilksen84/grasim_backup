import httpStatus from "http-status";
import { LoggerMessages, orderErrorMessage } from '../../utils/Messages.js'
import { logger } from "../../config/logger.js"; 
import { fileURLToPath } from "url";
import {ORDERS} from "../../helpers/commonStrings.js"
import { OrderEntityMapper } from "../../utils/entitiesMappers/orderEntityMapper.js"
// import create

/**
 * User controller entry function
 *
 * @param {*} req - express HTTP request object
 * @param {*} res - express HTTP response object
 */

import {
  getincomingorderServices,
  viewOrderServices,
  getUomServices,
  createOrderServices,
  unlinkOrderServices,
  checkOrderNoDuplicateServices,
  addOrderProductServices,
  uploadOrderServices,
  getneworderServices, getproducttypeServices , getorderproductServices , getproductcategoryServices , updateorderreadServices , getAllGarmentTypeServices
,getalllablelistServices , gettagrequeststatusServices , getsuppliercompaniesServices , cancelOrderService , getsuppliertypeServices , createtagrequestService, fulfilledorderServices, dashboardgetordersServices , getincomingordersdownloadServices , getoutgoingordersServices, getoutgoingordersdownloadServices, placeOrderService,
getOrderEmailUsersService, getOrderIdByOrderNumberService, updateOrderService, updateOrderProductService, unlinkOrderService, deleteOrderService, deleteOrderProductService, isOrderShipmentStartedService,  getLinkingOrdersServices, linkOrderService, getIncomingOrderService, getOutgoingOrderService,  getneworderServices, getProductTypesServices , getOrderProductServices , getproductcategoryServices , updateorderreadServices , getAllGarmentTypesServices
,getAllLabelsServices , gettagrequeststatusServices , getsuppliercompaniesServices , cancelorderServices , getsuppliertypeServices , createtagrequestService, getDashboardOrdersServices , getincomingordersdownloadServices , getoutgoingordersServices, getoutgoingordersdownloadServices, placeorderServices,
getOrderEmailUsersService, getOrderIdByOrderNumberService, getOrderTraceService, updateOrderService, updateOrderProductService, unlinkOrderService, deleteOrderService, deleteOrderProductService, isOrderShipmentStartedService,  getLinkingOrdersServices
} from "./orderServices.js";
import { validateIncomingOrder, validateViewOrder, validategetnewOrder, validateCreateOrder, validateUnlinkOrder, validateOrderNoDuplicate,validateAddOrderProduct, validateUploadOrder,validategetOrderproduct  , validateupdateOrder , 
  validategettagrequest , validategetsuppliercompanies , validateCancelOrder, validategetsuppliertype , validatecreatetagrequest, validatefulfilledorder, validatedashboardgetorders , validategetincomingordersdownload , validategetoutgoingorders , validategetoutgoingordersdownload, validatePlaceOrder,
  getOrderEmailUsersValidator, getOrderIdByOrderNumberValidator, updateOrderValidator, updateOrderProductValidator, unlinkOrderValidator, deleteOrderValidator, deleteOrderProductValidator, validateOrderid, validateLinkingOrders, linkOrderValidator, getOrdersValidator, downloadOrdersValidator, validateIncomingOrder, validateviewOrder, validategetnewOrder, validateCreateOrder, validateUnlinkOrder, validateOrderNoDuplicate,validateAddOrderProduct, validateUploadOrder,validategetOrderProduct  , validateupdateOrder , 
  validategettagrequest , validategetsuppliercompanies , validatecancelorder, validategetsuppliertype , validatecreatetagrequest, validategetDashboardOrders , validategetincomingordersdownload , validategetoutgoingorders , validategetoutgoingordersdownload, validateplaceorder,
  getOrderEmailUsersValidator, getOrderIdByOrderNumberValidator, getOrderTraceValidator, updateOrderValidator, updateOrderProductValidator, unlinkOrderValidator, deleteOrderValidator, deleteOrderProductValidator, validateOrderid, validateLinkingOrders} from "./orderValidator.js";


  var filePath = fileURLToPath(import.meta.url);
//  this controller is called to get a paticular order by order_id
const viewOrder = async (req, res) => {
  logger.info(`${LoggerMessages.infoMessages.entered} viewOrder`,{filepath: filePath})
 const id = req.params.id;
   // var orderid = req.params;
    const validationData = await validateviewOrder.validateAsync({id});
    // const orderid = validationData.id;
    const result = await viewOrderServices(validationData);
    res.status(httpStatus.OK).send({
      error: 0,
      msg: "Orders extracted successfully",
      data:  result,
    });

  logger.info(`${LoggerMessages.infoMessages.exited} viewOrder`,{filepath: filePath})
};
// this controller is used to get incomingorder for the user (WIP)
// const getincomingorders = async (req, res) => {
//   logger.info(`${LoggerMessages.infoMessages.entered} getincomingorders`,{filepath: filePath})
//   try {
//     // const {companykey_id,
//     //   from_date,
//     //   to_date,
//     //   search_text,
//     //   db_param_text,
//     //   page_size,
//     //   page_number}  = req.body;
//     //const {orderId} = req.params;
//     const validationData = await validateIncomingOrder.validateAsync(req.body);
//     const {
//       companykey_id,
//       from_date,
//       to_date,
//       search_text,
//       db_param_text,
//       page_size,
//       page_number,
//     } = validationData;
//     //const { order_number, order_companykeyid } = req.query;
//      console.log("search_text11",search_text);
//     // console.log("order_number",order_number,"order_companykeyid",order_companykeyid);
//     // console.log("validationData",validationData);
//       const result = await getincomingorderServices(
//       companykey_id,
//       from_date,
//       to_date,
//       search_text,
//       db_param_text,
//       page_size,
//       page_number
//     );
//     console.log("search_text1",search_text);
//     res
//       .status(httpStatus.OK)
//       .send({ error: 0, msg: "Orders extracted successfully", data: result });
//   } catch (err) {
//     // console.error(":==================:", err, ":==========:");
//     if (err.isJoi) {
//       const errorMessage =
//         err.details && err.details.length > 0
//           ? `${err.details[0].path.join(".")} ${err.details[0].message}`
//           : "Validation error";
//           logger.error(`${LoggerMessages.errorMessages.validationError}${errorMessage}`,{filepath: filePath});
//       console.log("errorMessage", errorMessage);
//       res
//         .status(httpStatus.INTERNAL_SERVER_ERROR)
//         .send({ error: 1, msg: errorMessage, data: null });
//     } else {
//       logger.error(`${LoggerMessages.errorMessages.otherError}${err.message}`,{filepath: filePath});
//       // For other types of errors, use a generic error message.
//       console.log("errorMessage last else", err.message);
//       res
//         .status(httpStatus.INTERNAL_SERVER_ERROR)
//         .send({ error: 1, msg: err.message, data: null });
//     }
//   }
//   logger.info(`${LoggerMessages.infoMessages.exited} getincomingorders`,{filepath: filePath})
// };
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

// controller to update the Order
const updateOrder = async (req, res, next) => {
  logger.info(`${LoggerMessages.infoMessages.entered} updateOrder`,{filepath: filePath})
      const { orderId } = req.params;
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
      logger.info(`${LoggerMessages.infoMessages.exited} updateOrder`,{filepath: filePath})
}

// controller to update the products in Order
const updateOrderProduct = async (req, res, next) => {
  logger.info(`${LoggerMessages.infoMessages.entered} updateOrderProduct`,{filepath: filePath})
      const result = await updateOrderProductValidator.validateAsync(req.body)
      const [data] = await updateOrderProductService(result.orderProductId, result.companyKeyId, result.productName, result.productDescription, result.productId, result.productQty, result.productUom, result.pGLM, result.pMPG, result.blendPercentage, result.userId, result.pGPG)
      res.send(
          {
              error: 0,
              msg: orderErrorMessage.success.orderProductUpdated,
              data: data
          }
      )
      logger.info(`${LoggerMessages.infoMessages.exited} updateOrderProduct`,{filepath: filePath})
};

// controller to link, unlink, cancel and place the order
const patchOrder = async (req, res, next) => {
  logger.info(`${LoggerMessages.infoMessages.entered} patchOrder`,{filepath: filePath})
      const action = req.body.action;
      const orderId = req.params.orderId;
      switch(action){
        case ORDERS.UNLINK : {const { orderCompanyKeyId, userId } = req.body;
        const result = await unlinkOrderValidator.validateAsync({ orderId, orderCompanyKeyId, userId})
        const [data] = await unlinkOrderService(result)
        res.send(
            {
                error: 0,
                msg: orderErrorMessage.success.orderUnlinked,
                data: data
            }
        );}
        break;
        case ORDERS.LINK : {const { orderCompanyKeyId, linkedOrderId, linkedCompanyKeyId, userId } = req.body;
        const result = await linkOrderValidator.validateAsync({ orderId, orderCompanyKeyId, linkedOrderId, linkedCompanyKeyId, userId});
        // const data1 = await linkOrderService(response);
        const data1 = await linkOrderService(result.orderId, result.orderCompanyKeyId, result.linkedOrderId, result.linkedCompanyKeyId, result.userId);
        res.status(httpStatus.OK).
            send(
                {
                    error: 0,
                    msg: orderErrorMessage.success.orderLinked,
                    data: data1
                }
            );}
            break;
            case ORDERS.CANCEL : { 
              const {cancelReason, userId } = req.body;
              const validationData = await validateCancelOrder.validateAsync({ orderId, cancelReason, userId });
              const result = await cancelOrderService(validationData)
        res.status(httpStatus.OK)
            .send({ error: 0, msg: orderErrorMessage.success.orderCancelled, data: result });
            }
            break;
            case ORDERS.PLACE : { 
              {const { orderCompanyKeyId, userId } = req.body;
              const validationData = await validatePlaceOrder.validateAsync({ orderId, orderCompanyKeyId, userId });
              const result = await placeOrderService( validationData );
              res
                .status(httpStatus.OK)
                .send({ error: 0, msg: orderErrorMessage.success.orderPlaced, data: result });
            }
            break;
          
      }
  }
      logger.info(`${LoggerMessages.infoMessages.exited} patchOrder`,{filepath: filePath})
}


// controller to delete Order by orderId
const deleteOrder = async (req, res, next) => {
  logger.info(`${LoggerMessages.infoMessages.entered} deleteOrder`,{filepath: filePath})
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
      logger.info(`${LoggerMessages.infoMessages.exited} deleteOrder`,{filepath: filePath})
};

// controller to delete Order by orderid and user_id
const deleteOrderProduct = async (req, res, next) => {
  logger.info(`${LoggerMessages.infoMessages.entered} deleteOrderProduct`,{filepath: filePath})
  const userId = 62; // to be fetched from userDetails later
      const { orderId: orderId, productId: orderProductId } = req.params;
      const result = await deleteOrderProductValidator.validateAsync({orderProductId, userId})
      const [id, data] = await deleteOrderProductService(result);
      res.send(
          {
              error: 0,
              msg: `Product with id : ${id} in order is deleted Successfully `,
              data: data
          }
      )
      logger.info(`${LoggerMessages.infoMessages.exited} deleteOrderProduct`,{filepath: filePath})
};

//to check whether the shipment is started or not 
const isOrderShipmentStarted = async(req , res)=>{
  try {
    const validationData = await validateOrderid.validateAsync({
        orderid:req.body.orderid
    });
    const { orderid } = validationData    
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
      
   const validationData = await validateAddOrderProduct.validateAsync(req.body);
    const {
      pOrderId,
      companykeyId,
      productName,
      productDescription,
      productId,
      productQty,
      productUom,
      pGlm,
      pMpg,
      blendPercentage,
      userId,
      pGpg
    } = validationData;
    //const { order_number, order_companykeyid } = req.query;
    // console.log("req.body",req.body);
    // console.log("order_number",order_number,"order_companykeyid",order_companykeyid);
    // console.log("validationData",validationData);
    const result = await addOrderProductServices(
      req.body.pOrderId,
      req.body.companykeyId,
      req.body.productName,
      req.body.productDescription,
      req.body.productId,
      req.body.productQty,
      req.body.productUom,
      req.body.pGlm,
      req.body.blendPercentage,
      req.body.pMpg,
      req.body.userId,
      req.body.pGpg,
      
    );
    res
      .status(httpStatus.OK)
      .send({ error: 0, msg: "Order Product added successfully", data: result });
  
};

const createOrder = async (req, res) => {
  
   const validationData = await validateCreateOrder.validateAsync(req.body);
    const {
      orderNumber,
      orderCompanyKeyId,
      supplierCompanyKeyId,
      orderDate,
      orderStatus,
      orderDescription,
      orderExpecteddate, 
      createdBy
      } = validationData;
 
    const result = await createOrderServices(
      orderNumber,
      orderCompanyKeyId,
      supplierCompanyKeyId,
      orderDate,
      orderStatus,
      orderDescription,
      orderExpecteddate, 
      createdBy
      
    );
    res
      .status(httpStatus.OK)
      .send({ error: 0,
             msg:  "Order Created Succusfully",
             data: result 
          });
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
      orderNo,
      companyKeyId,
      orderId
      } = validationData;
 
    const result = await checkOrderNoDuplicateServices(
      orderNo,
      companyKeyId,
      orderId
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

const getProductTypes = async (req, res) => {
    try {
      //const { order_number, order_companykeyid } = req.query;
      // console.log("req.body",req.body);
      // console.log("order_number",order_number,"order_companykeyid",order_companykeyid);
      // console.log("validationData",validationData);
      const result = await getProductTypesServices();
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

  const getOrderProduct = async (req, res) => {
      const orderID = req.params.id;
      console.log("getOrderProduct", orderID);
      const validationData = await validategetOrderProduct.validateAsync({orderID}); 
      // const {
      //   orderID,
      // } = validationData;
      //const { order_number, order_companykeyid } = req.query;
      // console.log("req.body",req.body);
      // console.log("order_number",order_number,"order_companykeyid",order_companykeyid);
       console.log("getOrderProduct", req.params.id);
      const result = await getOrderProductServices(
        validationData
      );
      res
        .status(httpStatus.OK)
        .send({ error: 0, msg: "Orders extracted successfully", data: result });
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

  const getAllGarmentTypes = async (req, res) => {
    try {
      //const { order_number, order_companykeyid } = req.query;
      // console.log("req.body",req.body);
      // console.log("order_number",order_number,"order_companykeyid",order_companykeyid);
      // console.log("validationData",validationData);
      const result = await getAllGarmentTypesServices();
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

  const getAllLabels = async (req, res) => {
    try {
      //const { order_number, order_companykeyid } = req.query;
      // console.log("req.body",req.body);
      // console.log("order_number",order_number,"order_companykeyid",order_companykeyid);
      // console.log("validationData",validationData);
      const result = await getAllLabelsServices();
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
      const validationData = await validateCancelOrder.validateAsync(req.body);
      const {
        orderid,
        cancelreason,
        user_id,
      } = validationData;
      //const { order_number, order_companykeyid } = req.query;
      // console.log("req.body",req.body);
      // console.log("order_number",order_number,"order_companykeyid",order_companykeyid);
      // console.log("validationData",validationData);
      const result = await cancelOrderService(
        orderid,
        cancelreason,
        user_id
      );
      res
        .status(httpStatus.OK)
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
 
  const getDashboardOrders = async (req, res) => {
      console.log("from_date", req.body);
      const validationData = await validategetDashboardOrders.validateAsync(req.body);
      // const {
      //   from_date,
      //   to_date,
      // } = validationData;
      // //const { order_number, order_companykeyid } = req.query;
      // 
      // console.log("order_number",order_number,"order_companykeyid",order_companykeyid);
      // console.log("validationData",validationData);
      const result = await getDashboardOrdersServices(
        validationData.from_date,
        validationData.to_date
      );
     // console.log("to_date",to_date);
      res
        .status(httpStatus.OK)
        .send({ error: 0, msg: "order extracted successfully", data: result[0],totalRecords:result[0].length });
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
    //const type = req.query.type
    //const action = req.query.action
    // need to validate query params first?
    const { type, action, searchText, fromDate, toDate, dbParamText, pageSize, pageNumber} = req.query;
    const { companyKeyId } = req.body;  //need to be fetched from userDetails, not to be passed in body
    console.log("companyKeyId",companyKeyId)
    let validationData, result;
    switch(type){
      case ORDERS.INCOMING: 
            if(action === ORDERS.DOWNLOAD){
              validationData = await downloadOrdersValidator.validateAsync({ companyKeyId, fromDate, toDate, searchText, dbParamText});
              result = await getIncomingOrderService( companyKeyId, fromDate, toDate, searchText, dbParamText, action );
              res
                .status(httpStatus.OK)
                .send({ error: 0, msg: "Orders extracted successfully INCOMING", data: result, totalRecords:result.length });
            } else{
              validationData = await getOrdersValidator.validateAsync({ companyKeyId, fromDate, toDate, searchText, dbParamText, pageSize, pageNumber });
              result = await getIncomingOrderService( companyKeyId, fromDate, toDate, searchText, dbParamText, action, pageSize, pageNumber );
              res
                .status(httpStatus.OK)
                .send({ error: 0, msg: "Orders extracted successfully INCOMING", data: result, totalRecords:result.length });
            }
            break;
      case ORDERS.OUTGOING: 
      if(action === ORDERS.DOWNLOAD){
        validationData = await downloadOrdersValidator.validateAsync({ companyKeyId, fromDate, toDate, searchText, dbParamText});
        result = await getOutgoingOrderService( companyKeyId, fromDate, toDate, searchText, dbParamText, action );
        res
          .status(httpStatus.OK)
          .send({ error: 0, msg: "Orders extracted successfully OUTGOING", data: result, totalRecords:result.length });
      } else{
        validationData = await getOrdersValidator.validateAsync({ companyKeyId, fromDate, toDate, searchText, dbParamText, pageSize, pageNumber });
        result = await getOutgoingOrderService( companyKeyId, fromDate, toDate, searchText, dbParamText, action, pageSize, pageNumber );
        res
          .status(httpStatus.OK)
          .send({ error: 0, msg: "Orders extracted successfully OUTGOING", data: result, totalRecords:result.length });
      }
      break;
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
      const validationData = await validatePlaceOrder.validateAsync(req.body);
      const {
        orderid,
        ordercompany_key_id,
        user_id,
      } = validationData;
     
        const result = await placeOrderService(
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
    logger.info(`${LoggerMessages.infoMessages.exited} viewOrder`,{filepath: filePath})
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
  


export { vieworder, getnewrecordcount , getproducttype , getorderproduct , getproductcategory , updateorderread ,
getAllGarmentType, getalllablelist , gettagrequeststatus , getsuppliercompanies , cancelorder , getsuppliertype ,createtagrequest, fulfilledorder, dashboardgetorders , getincomingordersdownload , getOrders , getoutgoingordersdownload , placeorder,
getUom, addOrderProduct, createOrder, patchOrder, checkOrderNoDuplicate, uploadOrder, getOrderEmailUsers, getOrderIdByOrderNumber, updateOrder, updateOrderProduct, deleteOrder, deleteOrderProduct, isOrderShipmentStarted, getLinkingOrders, getincomingorders, viewOrder, getnewrecordcount , getProductTypes , getOrderProduct , getproductcategory , updateorderread ,
getAllGarmentTypes, getAllLabels , gettagrequeststatus , getsuppliercompanies , cancelorder , getsuppliertype ,createtagrequest, getDashboardOrders , getincomingordersdownload , getOrders , getoutgoingordersdownload , placeorder,
getUom, addOrderProduct, createOrder, linkUnlinkPlaceCancelOrder, checkOrderNoDuplicate, uploadOrder, getOrderEmailUsers, getOrderIdByOrderNumber, getOrderTrace, updateOrder, updateOrderProduct, deleteOrder, deleteOrderProduct, isOrderShipmentStarted, getLinkingOrders};
