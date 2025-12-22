import httpStatus from "http-status";
import { LoggerMessages, orderErrorMessage } from '../../utils/Messages.js'
import { logger } from "../../config/logger.js";
import { fileURLToPath } from "url";
import { ORDERS } from "../../helpers/commonStrings.js"
import { OrderEntityMapper } from "../../utils/entitiesMappers/orderEntityMapper.js"
import { OrderProductEntityMapper } from "../../utils/entitiesMappers/OrderProductEntityMapper.js";
import orderServices from "../../controllers/order/orderServices.js"
import orderValidator from "../../controllers/order/orderValidator.js"
import shipmentService from "../shipment/shipmentService.js";
import { EMAIL_SUBJECTS } from "../../helpers/commonStrings.js";
import emailController from "../email/emailController.js";
// import create 

/**
 * User controller entry function
 *
 * @param {*} req - express HTTP request object
 * @param {*} res - express HTTP response object
 */

var filePath = fileURLToPath(import.meta.url);

//  this controller is called to get a particular order by order_id
const viewOrder = async (req, res) => {
  logger.info(`${LoggerMessages.infoMessages.entered} viewOrder`, { filepath: filePath })
  const orderId = req.params.orderId;
  const validationData = await orderValidator.viewOrder.validateAsync({ orderId });
  const result = await orderServices.viewOrder(validationData);
  //await orderServices.getOrderTraceService(validationData);
  res.status(httpStatus.OK).send({
    error: 0,
    msg: orderErrorMessage.success.orderDetails,
    data: result,
  });

  logger.info(`${LoggerMessages.infoMessages.exited} viewOrder`, { filepath: filePath })
};

const getUom = async (req, res) => {
  const { companyTypeId } = req.user
  logger.info(`${LoggerMessages.infoMessages.entered} getUom`, { filepath: filePath })
  const result = await orderServices.getUom(
    companyTypeId,
    req.query.type
  );
  res
    .status(httpStatus.OK)
    .send({ error: 0, msg: "extracted UOM list", data: result });
  logger.info(`${LoggerMessages.infoMessages.exited} getUom`, { filepath: filePath })
};

// Controller to get email id of all users to be notified while placing/ cancelling the order.
// const getOrderEmailUsers = async(req, res) => {
// const orderId = await orderValidator.getOrderEmailUsers.validateAsync( req.params );  
// const result = await orderServices.getOrderEmailUsers(orderId);  
// res.status(httpStatus.OK).send({ error: 0, msg: orderErrorMessage.success.userEmailId, data: result });
// }

// controller to get order_id by ordernumber
// const getOrderIdByOrderNumber = async(req, res) => {
// logger.info(`${LoggerMessages.infoMessages.entered} getOrderIdByOrderNumber`,{filepath: filePath})
// const orderNumber = req.params.orderNumber;
// const orderCompanyKeyId = req.body.order_companykeyid;
// const validationData = await orderValidator.getOrderIdByOrderNumber.validateAsync({orderNumber, orderCompanyKeyId});
// const result = await orderServices.getOrderIdByOrderNumber(orderNumber,orderCompanyKeyId);  
// res.status(httpStatus.OK).send({ error: 0, msg: orderErrorMessage.success.orderId, data: result });
// logger.info(`${LoggerMessages.infoMessages.exited} getOrderIdByOrderNumber`,{filepath: filePath})
// }

// controller to update the Order
const updateOrder = async (req, res) => {
  logger.info(`${LoggerMessages.infoMessages.entered} updateOrder`, { filepath: filePath })
  const { orderId } = req.params;
  const { companyId: orderCompanyKeyId } = req.user
  const { userId } = req.user
  const { orderNumber, supplierCompanyKeyId, orderDate, orderExpectedDate, orderDescription, linkedOrderId } = req.body;
  const result = await orderValidator.updateOrder.validateAsync({ orderId, orderNumber, orderCompanyKeyId, supplierCompanyKeyId, orderDate, orderExpectedDate, orderDescription, userId })
  const [data] = await orderServices.updateOrder(result)
  res.send(
    {
      error: 0,
      msg: orderErrorMessage.success.orderUpdated,
      data: data
    }
  )
  logger.info(`${LoggerMessages.infoMessages.exited} updateOrder`, { filepath: filePath })
}
// controller to update the products in Order
const updateOrderProduct = async (req, res) => {
  const { userId } = req.user
  const { companyId: companyKeyId } = req.user
  const { orderId, orderProductId } = req.params
  console.log(req.params)
  const { productName, productId, productDescription, productQty, productUom, glm, mpg, blendPercentage, gpg } = req.body
  logger.info(`${LoggerMessages.infoMessages.entered} updateOrderProduct`, { filepath: filePath })
  const result = await orderValidator.updateOrderProduct.validateAsync({
    orderId, orderProductId, productName, productDescription, productId, productQty,
    productUom, glm, mpg, blendPercentage, userId, gpg
  })
  const orderProductEntity = new OrderProductEntityMapper().map(result)
  console.log("updateOrderProduct", orderProductEntity)
  const [data] = await orderServices.updateOrderProduct(orderProductEntity, companyKeyId)
  res.send(
    {
      error: 0,
      msg: orderErrorMessage.success.orderProductUpdated,
      data: data
    }
  )
  logger.info(`${LoggerMessages.infoMessages.exited} updateOrderProduct`, { filepath: filePath })
};

// controller to link, unlink, cancel and place the order
const patchOrder = async (req, res) => {
  logger.info(`${LoggerMessages.infoMessages.entered} patchOrder`, { filepath: filePath })
  const action = req.body.action;
  const orderId = req.params.orderId;
  const { userId } = req.user
  const { companyId: orderCompanyKeyId } = req.user
  switch (action) {
    case ORDERS.UNLINK: {
      const result = await orderValidator.unlinkOrder.validateAsync({ orderId, orderCompanyKeyId, userId })
      const [data] = await orderServices.unlinkOrder(result)
      res.send(
        {
          error: 0,
          msg: orderErrorMessage.success.orderUnlinked,
          data: data
        }
      );
    }
      break;
    case ORDERS.LINK: {
      const { linkedOrderId, linkedCompanyKeyId } = req.body;
      const result = await orderValidator.linkOrder.validateAsync({ orderId, orderCompanyKeyId, linkedOrderId, linkedCompanyKeyId, userId });
      const data1 = await orderServices.linkOrder(result.orderId, result.orderCompanyKeyId, result.linkedOrderId, result.linkedCompanyKeyId, result.userId);
      res.status(httpStatus.OK).
        send(
          {
            error: 0,
            msg: orderErrorMessage.success.orderLinked,
            data: data1
          }
        );
    }
      break;
    case ORDERS.CANCEL: {
      const { cancelReason } = req.body;
      const validationData = await orderValidator.cancelOrder.validateAsync({ orderId, cancelReason, userId });
      const orderNumber = await orderServices.cancelOrder(validationData);
      var emails = await orderServices.getOrderEmailUsers({orderId});
      if(emails.length == 0) {
        emails = [{email:'greentrack@adityabirla.com'}]
      }
      const emailLists = emails.map((email) => email.email);
      let emailData = {
        orderShipment: true, // ADDING KEY
        usrData: req.user,
        companyKeyId: orderCompanyKeyId,
        action: "cancelled",
        subject: EMAIL_SUBJECTS.ORDER_CANCELLED,
        orderId: orderId,
        orderNumber: orderNumber,
        cancelReason : cancelReason,
        userType: "Suppliers",
        email: emailLists
      };
                        
      console.log("emailData",emailData)
      emailController.sendEmail(emailData)
     // console.log("emails",emails)
      //res
        //.status(httpStatus.OK)
        //.send({ error: 0, msg: orderErrorMessage.success.orderCancelled, data: orderNumber });
      //const result = await orderServices.cancelOrder(validationData)
      res.status(httpStatus.OK)
        .send({ error: 0, msg: orderErrorMessage.success.orderCancelled, data: orderNumber });
    }
      break;

    case ORDERS.PLACE: {
      //  const {userId } = req.body;
      console.log("REQ.BODY", req.body);
      const validationData = await orderValidator.placeOrder.validateAsync({ orderId, orderCompanyKeyId, userId });
      const orderNumber = await orderServices.placeOrder(validationData);
      const emails = await orderServices.getOrderEmailUsers({orderId});
      if(emails.length == 0) {
        emails = [{email:'greentrack@adityabirla.com'}]
      }
      const emailLists = emails.map((email) => email.email);
                        // data.usrData=req.session.usrData;
                        // data.company_key_id=req.session.usrData.company_key_id;
                        // data.recv_company_key_id=(req.body.recv_company_key_id===undefined)?1:req.body.recv_company_key_id;
                        // data.action="placed";
                        // data.subject="Order placed : order number-"+req.body.order_number;
                        // data.procedure=".usp_get_order_emailusers"
                        // data.id=req.body.order_id;
                        // data.order_number=req.body.order_number;
                        // data.user_type="Suppliers";
      let emailData = {
        orderShipment: true, // ADDING KEY
        usrData: req.user,
        companyKeyId: orderCompanyKeyId,
        action: "placed",
        subject: EMAIL_SUBJECTS.ORDER_PLACED,
        orderId: orderId,
        orderNumber: orderNumber,
        userType: "Suppliers",
        email: emailLists
      };
      console.log("emailData",emailData)
      emailController.sendEmail(emailData)
      console.log("emails",emails)
      res
        .status(httpStatus.OK)
        .send({ error: 0, msg: orderErrorMessage.success.orderPlaced, data: orderNumber });
    }

      break;

    case ORDERS.READ:
      await orderValidator.updateOrderRead.validateAsync({ orderId });
      await orderServices.updateOrderRead({ orderId });
      res
        .status(httpStatus.OK)
        .send({ error: 0, msg: orderErrorMessage.success.orderReadUpdated });
  }
  logger.info(`${LoggerMessages.infoMessages.exited} patchOrder`, { filepath: filePath })
}


// controller to delete Order by orderId
const deleteOrder = async (req, res) => {
  logger.info(`${LoggerMessages.infoMessages.entered} deleteOrder`, { filepath: filePath })
  const orderId = req.params.orderId;
  const { userId: userId } = req.user
  //  const userId = req.body.userId; // to be fetched from userDetails
  const result = await orderValidator.deleteOrder.validateAsync({ orderId, userId })
  const [id, data] = await orderServices.deleteOrder(result);
  res.send(
    {
      error: 0,
      msg: `${orderErrorMessage.success.orderDeleted} : ${id}`,
      data: data
    }
  )
  logger.info(`${LoggerMessages.infoMessages.exited} deleteOrder`, { filepath: filePath })
};

// controller to delete Order by orderid and user_id
const deleteOrderProduct = async (req, res) => {
  logger.info(`${LoggerMessages.infoMessages.entered} deleteOrderProduct`, { filepath: filePath })
  const { userId: userId } = req.user
  // const userId = 62; // to be fetched from userDetails later
  const { orderId: orderId, productId: orderProductId } = req.params;
  const result = await orderValidator.deleteOrderProduct.validateAsync({ orderProductId, userId })
  const [id, data] = await orderServices.deleteOrderProduct(result);
  res.send(
    {
      error: 0,
      msg: `Product with id : ${id} in order is deleted Successfully `,
      data: data
    }
  )
  logger.info(`${LoggerMessages.infoMessages.exited} deleteOrderProduct`, { filepath: filePath })
};

//to check whether the shipment is started or not //TODO: To check whether it is in use or not
const isOrderShipmentStarted = async (req, res) => {
  logger.info(`${LoggerMessages.infoMessages.entered} isOrderShipmentStarted`, { filepath: filePath })
  const validationData = await orderValidator.OrderId.validateAsync({
    orderid: req.body.orderid
  });
  const { orderid } = validationData
  const data = await orderServices.isOrderShipmentStarted(orderid);
  res.status(httpStatus.OK).send({ error: 0, msg: "Order Shipment started successfully", data: data });
  logger.info(`${LoggerMessages.infoMessages.exited} isOrderShipmentStarted`, { filepath: filePath })
};

const addOrderProduct = async (req, res) => {
  logger.info(`${LoggerMessages.infoMessages.entered} addOrderProduct`, { filepath: filePath })
  const { orderId } = req.params
  const companyKeyId = req.user.companyId
  const { userId } = req.user
  const { productName, productId, productDescription, productQty, productUom, glm, blendPercentage, mpg, gpg } = req.body
  const validationData = await orderValidator.addOrderProduct.validateAsync({
    orderId, productId, companyKeyId, productName, productDescription,
    productQty, productUom, glm, blendPercentage, mpg, userId, gpg
  });
  //   const (companykeyId,productName,productDescription,productQty,productUom,glm,blendPercentage,mpg,userId,gpg) = validationData;
  //const { order_number, order_companykeyid } = req.query;
  const orderProductEntity = new OrderProductEntityMapper().map(validationData)
  const result = await orderServices.addOrderProduct(orderProductEntity, companyKeyId, productName);
  res
    .status(httpStatus.OK)
    .send({ error: 0, msg: "Order Product added successfully", data: result });
  logger.info(`${LoggerMessages.infoMessages.exited} addOrderProduct`, { filepath: filePath })
};

const createOrder = async (req, res) => {
  logger.info(`${LoggerMessages.infoMessages.entered} createOrder`, { filepath: filePath })
  const type = req.body.type;
  const { userId } = req.user
  const companyKeyId = req.user.companyId
  if (type === ORDERS.AUTO) {
    await shipmentService.generateShipmentAutoOrder({
      shipmentId: req.body.shipmentId,
      userId: req.user.userId, orderNumber: req.body.orderNumber
    }) // WIP
    res
      .status(httpStatus.OK)
      .send({
        error: 0,
        msg: "Order Created Succusfully",
        data: ""
      });
  } else {
    const validationData = await orderValidator.createOrder.validateAsync(req.body);
    const {
      orderNumber,
      supplierCompanyKeyId,
      orderDate,
      orderStatus,
      orderDescription,
      orderExpectedDate
    } = validationData;
    const result = await orderServices.createOrder(
      orderNumber,
      companyKeyId,
      supplierCompanyKeyId,
      orderDate,
      orderStatus,
      orderDescription,
      orderExpectedDate,
      userId
    );
    res
      .status(httpStatus.OK)
      .send({
        error: 0,
        msg: "Order Created Succusfully",
        data: result,
        success: true
      });
  }
  logger.info(`${LoggerMessages.infoMessages.exited} createOrder`, { filepath: filePath })
};

const checkOrderNoDuplicate = async (req, res) => {
  logger.info(`${LoggerMessages.infoMessages.entered} checkOrderNoDuplicate`, { filepath: filePath })
  const { companyId: companyKeyId } = req.user
  const { orderNo } = req.query
  console.log("checkOrderNoDuplicate", req.params, req.user)
  const validationData = await orderValidator.orderNoDuplicate.validateAsync({ orderNo, companyKeyId });
  // const {orderNo,companyKeyId} = validationData;
  const result = await orderServices.checkOrderNoDuplicate(validationData);
  res
    .status(httpStatus.OK)
    .send({ error: 0, msg: orderErrorMessage.success.notDuplicate, data: result });
  logger.info(`${LoggerMessages.infoMessages.exited} checkOrderNoDuplicate`, { filepath: filePath })
};


const uploadOrder = async (req, res) => {
  logger.info(`${LoggerMessages.infoMessages.entered} uploadOrder`, { filepath: filePath })
  const validationData = await orderValidator.uploadOrder.validateAsync(req.body);
  const {
    userId,
    companyKeyId
  } = validationData;
  console.log('here')
  const result = await orderServices.uploadOrder(validationData)

  res
    .status(httpStatus.OK)
    .send({ error: 0, msg: "Orders unlink successfully", data: result });
  logger.info(`${LoggerMessages.infoMessages.exited} uploadOrder`, { filepath: filePath })
};

const getOrderProduct = async (req, res) => {
  logger.info(`${LoggerMessages.infoMessages.entered}getOrderProduct`, { filepath: filePath })
  const orderId = req.params.orderId;
  const validationData = await orderValidator.getOrderProduct.validateAsync({ orderId: orderId });
  const result = await orderServices.getOrderProduct(
    validationData
  );
  res
    .status(httpStatus.OK)
    .send({ error: 0, msg: "Orders extracted successfully", data: result });
  logger.info(`${LoggerMessages.infoMessages.entered}getOrderProduct`, { filepath: filePath })
};

const getOrders = async (req, res) => {
  console.log("REQ", req.user)
  logger.info(`${LoggerMessages.infoMessages.entered} getOrders`, { filepath: filePath })
  const { companyId: companyKeyId } = req.user
  const { type, action, searchText, fromDate, toDate, dbParamText, pageSize, pageNumber,orderStatus,birlaProduct } = req.query;
  //  const { companyKeyId } = req.body;  //need to be fetched from userDetails, not to be passed in body
  let validationData, result;
  switch (type) {
    case ORDERS.INCOMING:
      if (action === ORDERS.COUNT) {
        validationData = await orderValidator.getNewIncomingOrdersCount.validateAsync({ companyKeyId });
        result = await orderServices.getNewIncomingOrdersCount(validationData);
        res
          .status(httpStatus.OK)
          .send({ error: 0, msg: orderErrorMessage.success.count, data: result });
      } else if (action === ORDERS.DOWNLOAD) {
        validationData = await orderValidator.downloadOrders.validateAsync({ companyKeyId, fromDate, toDate, searchText, dbParamText, orderStatus, birlaProduct });
        result = await orderServices.getIncomingOrders(companyKeyId, fromDate, toDate, searchText, dbParamText, action,pageSize, pageNumber,orderStatus,birlaProduct);
        res
          .status(httpStatus.OK)
          .send({ error: 0, msg: orderErrorMessage.success.getOrders, data: result, totalRecords: result.length });
      } else {
        validationData = await orderValidator.getOrders.validateAsync({ companyKeyId, fromDate, toDate, searchText, dbParamText, pageSize, pageNumber,orderStatus,birlaProduct });
        result = await orderServices.getIncomingOrders(companyKeyId, fromDate, toDate, searchText, dbParamText, action, pageSize, pageNumber,orderStatus,birlaProduct);
        res
          .status(httpStatus.OK)
          .send({ error: 0, msg: orderErrorMessage.success.getOrders, data: result[0], totalRecords: result[1] });
      }
      break;
    case ORDERS.OUTGOING:
      if (action === ORDERS.DOWNLOAD) {

        validationData = await orderValidator.downloadOrders.validateAsync({ companyKeyId, fromDate, toDate, searchText, dbParamText ,orderStatus,birlaProduct});
        result = await orderServices.getOutgoingOrders(companyKeyId, fromDate, toDate, searchText, dbParamText, action,pageSize,pageNumber,orderStatus,birlaProduct);
        res
          .status(httpStatus.OK)
          .send({ error: 0, msg: orderErrorMessage.success.getOrders, data: result, totalRecords: result.length });
      } else {
        validationData = await orderValidator.getOrders.validateAsync({ companyKeyId, fromDate, toDate, searchText, dbParamText, pageSize, pageNumber,orderStatus,birlaProduct });
        result = await orderServices.getOutgoingOrders(companyKeyId, fromDate, toDate, searchText, dbParamText, action, pageSize, pageNumber,orderStatus,birlaProduct);
        res
          .status(httpStatus.OK)
          .send({ error: 0, msg: orderErrorMessage.success.getOrders, data: result[0], totalRecords: result[1] });
      }
      break;
  }
  logger.info(`${LoggerMessages.infoMessages.entered} getOrders`, { filepath: filePath })
};

const getLinkingOrders = async (req, res) => {
  const { companyId } = req.user
  console.log("req.user", companyId)
  logger.info(`${LoggerMessages.infoMessages.entered} getLinkingOrders`, { filepath: filePath })
  const validationData = await orderValidator.validateLinkingOrders.validateAsync(req.query);
  const {

    fromDate,
    toDate,
    searchText,
    pageSize,
    pageNumber,
  } = validationData;
  const [result, totalRecords] = await orderServices.getLinkingOrders({
    companyId,
    fromDate,
    toDate,
    searchText,
    pageSize,
    pageNumber
  }
  );

  res
    .status(httpStatus.OK)
    .send({ error: 0, msg: "Linking Orders extracted successfully", data: result, totalRecords: parseInt(totalRecords) });
  logger.info(`${LoggerMessages.infoMessages.exited} getLinkingOrders`, { filepath: filePath })
};
// TODO: should be done in company module
const getSupplierCompanies = async (req, res) => {
  logger.info(`${LoggerMessages.infoMessages.entered} getSupplierCompanies`, { filepath: filePath })
  // const validationData = await orderValidator.getSupplierCompanies.validateAsync({companyId});
  // Adding isDummy key to the validator for excluding dummy users for real users login only - Changes made on: 02.05.25
  const result = await orderServices.getSupplierCompanies({ companyKeyId: req.user.companyId, companyTypeId: req.user.companyTypeId, isDummy: req.user.isDummy });
  res
    .status(httpStatus.OK)
    .send({ error: 0, msg: "Supplier companies extracted successfully", data: result, totalRecords: result.length });
  logger.info(`${LoggerMessages.infoMessages.exited} getSupplierCompanies`, { filepath: filePath })
};

const getSupplierCompaniesByCompanyId = async (req, res) => {
  logger.info(`${LoggerMessages.infoMessages.entered} getSupplierCompanies`, { filepath: filePath })
  // const validationData = await orderValidator.getSupplierCompanies.validateAsync({companyId});
  const result = await orderServices.getSupplierCompanies({ companyKeyId: req.query.companyId });
  res
    .status(httpStatus.OK)
    .send({ error: 0, msg: "Supplier companies extracted successfully", data: result, totalRecords: result.length });
  logger.info(`${LoggerMessages.infoMessages.exited} getSupplierCompanies`, { filepath: filePath })
};
// TODO: should be done in company module
const getSupplierType = async (req, res) => {
  logger.info(`${LoggerMessages.infoMessages.entered} getSupplierType`, { filepath: filePath })
  //  const validationData = await orderValidator.getSupplierCompanies.validateAsync({companyId});
  const result = await orderServices.getSupplierType(
    { companyKeyId: req.user.companyId }
  );
  res
    .status(httpStatus.OK)
    .send({ error: 0, msg: "Fetched supplier type successfully", data: result });
  logger.info(`${LoggerMessages.infoMessages.exited} getSupplierType`, { filepath: filePath })
};

// Controller to check for the duplicate Purchase Order for create and update Order
const checkDuplicatePurchaseOrder = async (req, res) => {
  logger.info(`${LoggerMessages.infoMessages.entered} checkDuplicatePurchaseOrder`, { filepath: filePath })
  req.query.companyId = req.user.companyId;
  const validationData = await orderValidator.checkDuplicatePurchaseOrder.validateAsync(req.query);
  const result = await orderServices.checkDuplicatePurchaseOrder(validationData);
  res.status(httpStatus.OK).send({
    error: 0,
    data: result,
  });
  logger.info(`${LoggerMessages.infoMessages.exited} checkDuplicatePurchaseOrder`, { filepath: filePath })
};

const orderTrace = async (req, res) => {
  logger.info(`${LoggerMessages.infoMessages.entered} orderTrace`, { filepath: filePath })
  const orderId = req.params.orderId;
  const validationData = await orderValidator.viewOrder.validateAsync({ orderId });
  const result = await orderServices.getOrderTraceService(validationData);
  
  res.status(httpStatus.OK).send({
    error: 0,
    msg: orderErrorMessage.success.orderDetails,
    data: result,
  });

  logger.info(`${LoggerMessages.infoMessages.exited} orderTrace`, { filepath: filePath })
};

const deleteProductOrder = async (req, res) => {
  logger.info(`${LoggerMessages.infoMessages.entered} deleteProductOrder`, { filepath: filePath })
  const { userId: userId } = req.user
  // const userId = 62; // to be fetched from userDetails later
  const { orderId: orderId } = req.params;
  const result = await orderValidator.deleteOrder.validateAsync({ orderId, userId })
  const data = await orderServices.deleteProductOrder(result);
  res.send(
    {
      error: 0,
      msg: `Order Product deleted Successfully `,
      data: data
    }
  )
  logger.info(`${LoggerMessages.infoMessages.exited} deleteProductOrder`, { filepath: filePath })
};


export default {
  viewOrder, getOrders,
  getUom, addOrderProduct, createOrder, patchOrder, checkOrderNoDuplicate, uploadOrder, // getOrderEmailUsers, getOrderIdByOrderNumber, 
  updateOrder, updateOrderProduct, deleteOrder, deleteOrderProduct, isOrderShipmentStarted, getOrderProduct, getLinkingOrders,
  getSupplierCompanies, getSupplierType,getSupplierCompaniesByCompanyId, checkDuplicatePurchaseOrder,orderTrace,deleteProductOrder
};
