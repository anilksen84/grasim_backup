//import Joi from 'joi'
import JoiBase from 'joi'
import JoiDate from '@joi/date'

const myJoi = JoiBase.extend(JoiDate);
const Joi = JoiBase.extend(JoiDate);

// to validate incoming orders
const validateIncomingOrder = Joi.object().keys({
  companykey_id: myJoi.number().required(),
  from_date: myJoi.date().format('YYYY-MM-DD').raw().allow("").default(""),
  to_date: myJoi.date().format('YYYY-MM-DD').raw().allow("").default(""),
 search_text: Joi.string().allow(""),
 db_param_text: myJoi.string().allow(""),
 page_size: Joi.number().required(),
 page_number: Joi.number().required(),
});

// to validate incoming and outgoing orders
const getOrders = Joi.object().keys({
  companyKeyId: myJoi.number().required(),
  fromDate: myJoi.date().format('YYYY-MM-DD').raw().allow("").default(""),
  toDate: myJoi.date().format('YYYY-MM-DD').raw().allow("").default(""),
 searchText: Joi.string().allow(""),
 dbParamText: myJoi.string().allow(""),
 pageSize: Joi.number().required(),
 pageNumber: Joi.number().required(),
});
// to get the buyer orders
// const getBuyerOrders = Joi.object().keys({
//   companyKeyId: myJoi.number().required(),
//   buyerCompanyKeyId: myJoi.number().required(),
//   fromDate: myJoi.date().format('YYYY-MM-DD').raw().allow("").default(""),
//   toDate: myJoi.date().format('YYYY-MM-DD').raw().allow("").default(""),
//   searchText: Joi.string().allow(""),
//   pageSize: Joi.number().required(),
//   pageNumber: Joi.number().required(),
// });

//to validate incoming and outgoing orders download buyer_companykey_id
const downloadOrders = Joi.object().keys({
  companyKeyId: myJoi.number().required(),
  fromDate: myJoi.date().format('YYYY-MM-DD').raw().allow("").default(""),
  toDate: myJoi.date().format('YYYY-MM-DD').raw().allow("").default(""),
  searchText: Joi.string().allow(""),
  dbParamText: myJoi.string().allow(""),
});

// to validate view order
const viewOrder = Joi.object().keys({
  id: Joi.number().required()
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
  orderProductId: Joi.number().required(),
  companyKeyId: Joi.number().required(),
  productName: Joi.string().required(), 
  productDescription: Joi.string().allow(""), 
  productId: Joi.number().required(),  
  productQty: Joi.number().required(),
  productUom: Joi.string().required(), 
  pGLM: Joi.number(),  
  pMPG: Joi.number(),  
  blendPercentage: Joi.number().required(),
  userId: Joi.number().required(),
  pGPG: Joi.number()  
}).options({ abortEarly: false});;

// validator for updateOrder controller
const updateOrder = Joi.object().keys({
  orderId: Joi.number().required(),
  orderNumber: Joi.string().required(),
  orderCompanyKeyId: Joi.number().required(),
  supplierCompanyKeyId: Joi.number().required(),
  orderDate: Joi.date().format('YYYY-MM-DD').raw().allow("").default("").required(),
  orderExpectedDate: Joi.date().format('YYYY-MM-DD').raw().allow("").default("").required(),
  orderDescription: Joi.string().allow(""),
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

const createOrder = Joi.object().keys({
  orderCompanyKeyId: Joi.number().required(),
  supplierCompanyKeyId: Joi.number().required(),
  orderDate: Joi.string().required(),
  orderNumber: Joi.string().required(),
  orderStatus: Joi.string().required(),
  createdBy: Joi.number().required(),
  orderDescription: Joi.string().default('').allow(''),
  orderExpectedDate: Joi.string().default('').allow(''),   
});

const validateUnlinkOrder = Joi.object().keys({
  orderid: Joi.number().required(),
  ordercompany_key_id: Joi.number().required(),  
  user_id: Joi.number().required()   
  
});

const validateOrderNoDuplicate = Joi.object().keys({
  orderId: Joi.number().required(),
  orderNo: Joi.string().required(),  
  companyKeyId: Joi.number().required()   
  
});

const addOrderProduct = Joi.object().keys({
  pOrderId: Joi.number().required(),
  companykeyId: Joi.number().required(),
  productName: Joi.string().required(),
  productDescription: Joi.string().default('').allow(''),
  productId: Joi.number().required(),
  productQty: Joi.number().required(),
  productUom: Joi.string().required(),
  pGlm: Joi.string().default('').allow(''),
  pMpg: Joi.string().default('').allow(''),  
  blendPercentage: Joi.number().required(),
  userId: Joi.number().required(),
  pGpg: Joi.string().default('').allow(''),
  
});

const uploadOrder = Joi.object().keys({
  user_id: Joi.number().required(),
  companykey_id: Joi.number().required()   
  
});

const getOrderProduct = Joi.object().keys({
    orderID: Joi.number().required()
  });

  const updateOrderRead = Joi.object().keys({
    orderId: Joi.number().required()
  });

  const validategettagrequest = Joi.object().keys({
    ID: Joi.number().required()
  });
  
  // const validategetsuppliercompanies = Joi.object().keys({
  //   company_keyid: Joi.number().required()
  // });
  const cancelOrder = Joi.object().keys({
    orderId: Joi.number().required(),
    cancelReason: Joi.string().default(''),
    userId: Joi.number().required()
  });
  // const validategetsuppliertype= Joi.object().keys({
  //   company_keyid: Joi.number().required()
  // });
  // const validatecreatetagrequest = Joi.object().keys({
  //   company_keyid:Joi.number().required(),
  //   orderid:Joi.number().required(),
  //   ordernumber:Joi.number().required(),
  //   quantityrequest:Joi.number().required(), 
  //   labelid:Joi.number().required(), 
  //   styleno:Joi.number().required(), 
  //   p_color:Joi.string().default(''), 
  //   p_remarks:Joi.string().default(''), 
  //   fibre_name:Joi.string().default(''),
  //   p_garment_type:Joi.string().default(''), 
  //   gst_no:Joi.number().required(),
  //   p_address:Joi.string().default(''),
  //   p_pincode:Joi.string().default(''),
  //   person_name:Joi.string().default(''), 
  //   csvemail:Joi.string().default(''), 
  //   person_no:Joi.number(), 
  //   user_id:Joi.number(),
  // });
  
  const getDashboardOrders = myJoi.object().keys({
    from_date: myJoi.date().format('YYYY-MM-DD').raw().allow("").default(""),
    to_date: myJoi.date().format('YYYY-MM-DD').raw().allow("").default("")
  });

  const placeOrder = Joi.object().keys({
    orderId: myJoi.number().required(),
    orderCompanyKeyId: myJoi.number().required(),
    userId: myJoi.number().required(),
  });

  const validateLinkingOrders = Joi.object().keys({
    companykey_id: myJoi.number().required(),
    from_date: myJoi.date().format('YYYY-MM-DD').raw().allow("").default(""),
    to_date: myJoi.date().format('YYYY-MM-DD').raw().allow("").default(""),
    search_text: Joi.string().allow(""),
    page_size: Joi.number().required(),
    page_number: Joi.number().required(),
  });

  const linkOrder = Joi.object().keys({
    "orderId" : Joi.number().required(),
    "orderCompanyKeyId" : Joi.number().required(),
    "linkedOrderId" : Joi.number().required(),
    "linkedCompanyKeyId" : Joi.number().required(),
    "userId" : Joi.number().required()
})

  
export default {validateIncomingOrder , viewOrder, getNewIncomingOrdersCount , getOrderProduct , updateOrderRead ,cancelOrder, placeOrder,
  createOrder, validateUnlinkOrder, validateOrderNoDuplicate,addOrderProduct, uploadOrder, getOrderEmailUsers, getOrderIdByOrderNumber,
  updateOrder, updateOrder, unlinkOrder, deleteOrder, deleteOrderProduct, OrderId, validateLinkingOrders, getOrders, downloadOrders ,
    validategettagrequest,getDashboardOrders, validateOrderNoDuplicate, linkOrder, updateOrderProduct,//getBuyerOrders
  }
// export {validateIncomingOrder , validateviewOrder , getNewOrder , validategetOrderProduct , validateupdateOrder , validategettagrequest,
// validategetsuppliercompanies,validatecancelorder, validategetsuppliertype, validatecreatetagrequest, validategetDashboardOrders, validategetincomingordersdownload, validategetoutgoingorders , validategetoutgoingordersdownload ,validateplaceorder,
// validateCreateOrder, validateUnlinkOrder, validateOrderNoDuplicate,validateAddOrderProduct, validateUploadOrder, getOrderEmailUsersValidator, getOrderIdByOrderNumberValidator, getOrderTraceValidator,
// updateOrderValidator, updateOrderProductValidator, unlinkOrderValidator, deleteOrderValidator, deleteOrderProductValidator, validateOrderid, validateLinkingOrders,linkOrderValidator}
//  validategetsuppliertype, validatefulfilledorder, validatedashboardgetorders, validategetincomingordersdownload, validategetoutgoingorders , validategetoutgoingordersdownload