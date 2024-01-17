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
const getOrdersValidator = Joi.object().keys({
  companyKeyId: myJoi.number().required(),
  fromDate: myJoi.date().format('YYYY-MM-DD').raw().allow("").default(""),
  toDate: myJoi.date().format('YYYY-MM-DD').raw().allow("").default(""),
 searchText: Joi.string().allow(""),
 dbParamText: myJoi.string().allow(""),
 pageSize: Joi.number().required(),
 pageNumber: Joi.number().required(),
});

//to validate incoming and outgoing orders download
const downloadOrdersValidator = Joi.object().keys({
  companyKeyId: myJoi.number().required(),
  fromDate: myJoi.date().format('YYYY-MM-DD').raw().allow("").default(""),
  toDate: myJoi.date().format('YYYY-MM-DD').raw().allow("").default(""),
  searchText: Joi.string().allow(""),
  dbParamText: myJoi.string().allow(""),
});

// to validate view order
const validateviewOrder = Joi.object().keys({
  id: Joi.number().required()
});
// to validate if any new order
const validategetnewOrder = Joi.object().keys({
  company_keyid: Joi.number().required()
});

const getOrderEmailUsersValidator = Joi.object().keys({
  orderId: Joi.number().required(),
}).options({ abortEarly: false});;

const getOrderIdByOrderNumberValidator = Joi.object().keys({
orderCompanyKeyId: Joi.number().required(),
orderNumber: Joi.string().required(),
}).options({ abortEarly: false});;

// validator for updateOrderProduct controller
const updateOrderProductValidator = Joi.object().keys({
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
const updateOrderValidator = Joi.object().keys({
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
const unlinkOrderValidator = Joi.object().keys({
  orderId: Joi.number().required(),
  orderCompanyKeyId: Joi.number().required(),
  userId: Joi.number().required()
});

// Validator for deleteOrder Controller
const deleteOrderValidator = Joi.object().keys({
  orderId: Joi.number().required(),
  userId: Joi.number().required()
});

// Validator for deleteOrderProduct Controller
const deleteOrderProductValidator = Joi.object().keys({
  orderProductId: Joi.number().required(),
  userId: Joi.number().required()
});

//validation for the API - to check whether the shipment is started or not 
const validateOrderid = Joi.object({
  orderid: Joi.number().required(),
});

const validateCreateOrder = Joi.object().keys({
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

const validateAddOrderProduct = Joi.object().keys({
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

const validateUploadOrder = Joi.object().keys({
  user_id: Joi.number().required(),
  companykey_id: Joi.number().required()   
  
});

const validategetOrderProduct = Joi.object().keys({
    orderID: Joi.number().required()
  });

  const validateupdateOrder = Joi.object().keys({
    orderid: Joi.number().required()
  });

  const validategettagrequest = Joi.object().keys({
    ID: Joi.number().required()
  });
  
  const validategetsuppliercompanies = Joi.object().keys({
    company_keyid: Joi.number().required()
  });
  const validateCancelOrder = Joi.object().keys({
    orderId: Joi.number().required(),
    cancelReason: Joi.string().default(''),
    userId: Joi.number().required()
  });
  const validategetsuppliertype= Joi.object().keys({
    company_keyid: Joi.number().required()
  });
  const validatecreatetagrequest = Joi.object().keys({
    company_keyid:Joi.number().required(),
    orderid:Joi.number().required(),
    ordernumber:Joi.number().required(),
    quantityrequest:Joi.number().required(), 
    labelid:Joi.number().required(), 
    styleno:Joi.number().required(), 
    p_color:Joi.string().default(''), 
    p_remarks:Joi.string().default(''), 
    fibre_name:Joi.string().default(''),
    p_garment_type:Joi.string().default(''), 
    gst_no:Joi.number().required(),
    p_address:Joi.string().default(''),
    p_pincode:Joi.string().default(''),
    person_name:Joi.string().default(''), 
    csvemail:Joi.string().default(''), 
    person_no:Joi.number(), 
    user_id:Joi.number(),
  });
  
  const validategetDashboardOrders = myJoi.object().keys({
    from_date: myJoi.date().format('YYYY-MM-DD').raw().allow("").default(""),
    to_date: myJoi.date().format('YYYY-MM-DD').raw().allow("").default("")
  });
  const validategetincomingordersdownload = Joi.object().keys({
    companykey_id: myJoi.number().required(),
    from_date: myJoi.date().format('YYYY-MM-DD').raw().allow("").default(""),
    to_date: myJoi.date().format('YYYY-MM-DD').raw().allow("").default(""),
   search_text: Joi.string().allow(""),
   db_param_text: myJoi.string().allow(""),
  });

  const validategetoutgoingorders = Joi.object().keys({
    companykey_id: myJoi.number().required(),
    from_date: myJoi.date().format('YYYY-MM-DD').raw().allow("").default(""),
    to_date: myJoi.date().format('YYYY-MM-DD').raw().allow("").default(""),
   search_text: Joi.string().allow(""),
   db_param_text: myJoi.string().allow(""),
   page_size: Joi.number().allow(""),
   page_number: Joi.number().allow(""),
  });

  const validategetoutgoingordersdownload = Joi.object().keys({
    companykey_id: myJoi.number().required(),
    from_date: myJoi.date().format('YYYY-MM-DD').raw().allow("").default(""),
    to_date: myJoi.date().format('YYYY-MM-DD').raw().allow("").default(""),
   search_text: Joi.string().allow(""),
   db_param_text: myJoi.string().allow(""),
  });

  const validatePlaceOrder = Joi.object().keys({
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

  const linkOrderValidator = Joi.object().keys({
    "orderId" : Joi.number().required(),
    "orderCompanyKeyId" : Joi.number().required(),
    "linkedOrderId" : Joi.number().required(),
    "linkedCompanyKeyId" : Joi.number().required(),
    "userId" : Joi.number().required()
})

  
export {validateIncomingOrder , validateViewOrder , validategetnewOrder , validategetOrderproduct , validateupdateOrder , validategettagrequest,
  validategetsuppliercompanies,validateCancelOrder, validategetsuppliertype, validatecreatetagrequest, validatefulfilledorder, validatedashboardgetorders, validategetincomingordersdownload, validategetoutgoingorders , validategetoutgoingordersdownload ,validatePlaceOrder,
  validateCreateOrder, validateUnlinkOrder, validateOrderNoDuplicate,validateAddOrderProduct, validateUploadOrder, getOrderEmailUsersValidator, getOrderIdByOrderNumberValidator,
  updateOrderValidator, updateOrderProductValidator, unlinkOrderValidator, deleteOrderValidator, deleteOrderProductValidator, validateOrderid, validateLinkingOrders,linkOrderValidator, getOrdersValidator, downloadOrdersValidator,validateIncomingOrder , validateviewOrder , validategetnewOrder , validategetOrderProduct , validateupdateOrder , validategettagrequest,
validategetsuppliercompanies, validategetsuppliertype, validatecreatetagrequest, validategetDashboardOrders, validategetincomingordersdownload, validategetoutgoingorders , validategetoutgoingordersdownload ,validateplaceorder,
validateCreateOrder, validateUnlinkOrder, validateOrderNoDuplicate,validateAddOrderProduct, validateUploadOrder, getOrderEmailUsersValidator, getOrderIdByOrderNumberValidator, getOrderTraceValidator,
updateOrderValidator, updateOrderProductValidator, unlinkOrderValidator, deleteOrderValidator, deleteOrderProductValidator, validateOrderid, validateLinkingOrders,linkOrderValidator}
