//import Joi from 'joi'
import JoiBase from 'joi'
import JoiDate from '@joi/date'

const Joi = JoiBase.extend(JoiDate);

// to validate incoming orders
// const validateIncomingOrder = Joi.object().keys({
//   companykey_id: Joi.number().required(),
//   from_date: Joi.date().format('YYYY-MM-DD').raw().allow("").default(""),
//   to_date: Joi.date().format('YYYY-MM-DD').raw().allow("").default(""),
//  search_text: Joi.string().allow(""),
//  db_param_text: Joi.string().allow(""),
//  page_size: Joi.number().required(),
//  page_number: Joi.number().required(),
// });

// to validate incoming and outgoing orders
const getOrders = Joi.object().keys({
  companyKeyId: Joi.number().required(),
  fromDate: Joi.date().format('YYYY-MM-DD').raw().allow("").default(""),
  toDate: Joi.date().format('YYYY-MM-DD').raw().allow("").default(""),
 searchText: Joi.string().allow("").trim(),
 dbParamText: Joi.string().allow("").trim() ,
 pageSize: Joi.number().required(),
 pageNumber: Joi.number().required(),
 orderStatus: Joi.string().allow("").trim(),
 birlaProduct: Joi.string().allow("").trim(),
});

//to validate incoming and outgoing orders download buyer_companykey_id
const downloadOrders = Joi.object().keys({
  companyKeyId: Joi.number().required(),
  fromDate: Joi.date().format('YYYY-MM-DD').raw().allow("").default(""),
  toDate: Joi.date().format('YYYY-MM-DD').raw().allow("").default(""),
  searchText: Joi.string().allow("").trim(),
  dbParamText: Joi.string().allow(""),
  orderStatus:Joi.string().allow(""),
  birlaProduct: Joi.string().allow("").trim(),
});

// to validate view order
const viewOrder = Joi.object().keys({
  orderId: Joi.number().required()
});
// to validate if any new order
const getNewIncomingOrdersCount = Joi.object().keys({
  companyKeyId: Joi.number().required()
});

const getOrderEmailUsers = Joi.object().keys({
  orderId: Joi.number().required(),
}).options({ abortEarly: false});;

const getOrderIdByOrderNumber = Joi.object().keys({
orderCompanyKeyId: Joi.number().required(),
orderNumber: Joi.string().required(),
}).options({ abortEarly: false});;

// validator for updateOrderProduct controller
const updateOrderProduct = Joi.object().keys({
  orderId: Joi.number().required(),
  orderProductId: Joi.number().required(),
  //companyKeyId: Joi.number().required(),
  productName: Joi.string().required().trim(), 
  productDescription: Joi.string().max(300).allow("").trim(), 
  productId: Joi.number().required(),  
  productQty: Joi.number().max(99999999).required(),
  productUom: Joi.string().required(), 
  glm: Joi.number().allow(""),  
  mpg: Joi.number().allow(""),  
  blendPercentage: Joi.number().required().min(1).max(100),
  userId: Joi.number().required(),
  gpg: Joi.number()  
}).options({ abortEarly: false});;

// validator for updateOrder controller
const updateOrder = Joi.object().keys({
  orderId: Joi.number().required(),
  orderNumber: Joi.string().required().trim(),
  orderCompanyKeyId: Joi.number().required(),
  supplierCompanyKeyId: Joi.number().required(),
  orderDate: Joi.date().format('YYYY-MM-DD').raw().allow("").default("").required(),
  // orderExpectedDate: Joi.date().format('YYYY-MM-DD').raw().allow("").default("").required(),
  orderExpectedDate: Joi.string().default('').allow('',null),   
  orderDescription: Joi.string().max(300).allow("").trim(),
  userId: Joi.number().required()
});

// validator for unlinkOrder controller
const unlinkOrder = Joi.object().keys({
  orderId: Joi.number().required(),
  orderCompanyKeyId: Joi.number().required(),
  userId: Joi.number().required()
});

// Validator for deleteOrder Controller
const deleteOrder = Joi.object().keys({
  orderId: Joi.number().required(),
  userId: Joi.number().required()
});

// Validator for deleteOrderProduct Controller
const deleteOrderProduct = Joi.object().keys({
  orderProductId: Joi.number().required(),
  userId: Joi.number().required()
});

//validation for the API - to check whether the shipment is started or not 
const OrderId = Joi.object({
  orderid: Joi.number().required(),
});
const getSupplierCompanies = Joi.object({
  companyKeyId: Joi.number().required(),
});
const createOrder = Joi.object().keys({
 // orderCompanyKeyId: Joi.number().required(),
  supplierCompanyKeyId: Joi.number().required(),
  orderDate: Joi.string().required(),
  orderNumber: Joi.string().max(100).required().trim(),
  orderStatus: Joi.string().required(),
  orderDescription: Joi.string().default('').allow('').max(300),
  orderExpectedDate: Joi.string().default('').allow('',null),   
});

const validateUnlinkOrder = Joi.object().keys({
  orderid: Joi.number().required(),
  ordercompany_key_id: Joi.number().required(),  
  user_id: Joi.number().required()   
  
});

const orderNoDuplicate = Joi.object().keys({
  orderNo: Joi.string().required(),  
  companyKeyId: Joi.number().required()   
});

const addOrderProduct = Joi.object().keys({
  orderId: Joi.number().required(),
  productId: Joi.number().required(),
  companyKeyId: Joi.number().required(),
  productName: Joi.string().required().trim(),
  productDescription: Joi.string().default('').allow('').max(300).trim(),
  productQty: Joi.number().required(),
  productUom: Joi.string().required(),
  glm: Joi.number().default('').allow(''),
  mpg: Joi.number().default('').allow(''),  
  blendPercentage: Joi.number().required().min(1).max(100),
  userId: Joi.number().required(),
  gpg: Joi.string().default('').allow(''),
  
});

const uploadOrder = Joi.object().keys({
  userId: Joi.number().required(),
  companyKeyId: Joi.number().required()   
  
});

const getOrderProduct = Joi.object().keys({
  orderId: Joi.number().required()
  });

  const updateOrderRead = Joi.object().keys({
    orderId: Joi.number().required()
  });

  const cancelOrder = Joi.object().keys({
    orderId: Joi.number().required(),
    cancelReason: Joi.string().default('').max(300).trim(),
    userId: Joi.number().required()
  });

  const placeOrder = Joi.object().keys({
    orderId: Joi.number().required(),
    orderCompanyKeyId: Joi.number().required(),
    userId: Joi.number().required(),
  });

  const validateLinkingOrders = Joi.object().keys({
   // companyKeyId: Joi.number().required(),
    fromDate: Joi.date().format('YYYY-MM-DD').raw().allow("").default(""),
    toDate: Joi.date().format('YYYY-MM-DD').raw().allow("").default(""),
    searchText: Joi.string().allow("").trim(),
    pageSize: Joi.number().required(),
    pageNumber: Joi.number().required(),
    orderStatus:Joi.string().allow(""),
    birlaProduct:Joi.string().allow("")
  });

  const linkOrder = Joi.object().keys({
    "orderId" : Joi.number().required(),
    "orderCompanyKeyId" : Joi.number().required(),
    "linkedOrderId" : Joi.number().required(),
    "linkedCompanyKeyId" : Joi.number().required(),
    "userId" : Joi.number().required()
})

const validateUom = Joi.object().keys({
  type: Joi.string().allow('')
  
}); 

// To check for the duplicate purchase order while creating or editing order
const checkDuplicatePurchaseOrder = Joi.object().keys({
  orderNumber: Joi.string().required().trim(),
  companyId: Joi.number().required()
});

  
export default {viewOrder, getNewIncomingOrdersCount , getOrderProduct , updateOrderRead ,cancelOrder, placeOrder,
  createOrder, validateUnlinkOrder, addOrderProduct, uploadOrder, getOrderEmailUsers, getOrderIdByOrderNumber,
  updateOrder, updateOrder, unlinkOrder, deleteOrder, deleteOrderProduct, OrderId, validateLinkingOrders, getOrders, downloadOrders ,
  orderNoDuplicate, linkOrder, updateOrderProduct,getSupplierCompanies, checkDuplicatePurchaseOrder
  }
