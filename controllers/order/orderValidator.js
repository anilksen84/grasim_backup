import JoiBase from 'joi'
import JoiDate from '@joi/date'

const Joi = JoiBase.extend(JoiDate)
// to validate incoming orders
const validateOrderincoming = Joi.object().keys({
  companykey_id: Joi.number().required(),
  from_date: Joi.number(),
  to_date: Joi.number(),
  search_text: Joi.string().default(''),
  db_param_text: Joi.string().default(''),
  page_size: Joi.number().required(),
  page_number: Joi.number().required(),
  
});
// to validate view order
const validateViewOrder = Joi.object().keys({
  orderid: Joi.number().required()
});
// to validate if any new order
const validategetnewOrder = Joi.object().keys({
  company_keyid: Joi.number().required()
});

const getOrderEmailUsersValidator = Joi.object().keys({
  order_id: Joi.number().required(),
}).options({ abortEarly: false});;

const getOrderIdByOrderNumberValidator = Joi.object().keys({
orderCompanyKeyId: Joi.number().required(),
orderNumber: Joi.string().required(),
}).options({ abortEarly: false});;

const getOrderTraceValidator = Joi.object().keys({
  linked_orderid: Joi.number().required()
}).options({ abortEarly: false});;

// validator for updateOrderProduct controller
const updateOrderProductValidator = Joi.object().keys({
  order_productid: Joi.number().required(),
  companykey_id: Joi.number().required(),
  productname: Joi.string().required(), 
  productdescription: Joi.string().allow(""), 
  productid: Joi.number().required(),  
  productqty: Joi.number().required(),
  productuom: Joi.string().required(), 
  p_glm: Joi.number(),  
  p_mpg: Joi.number(),  
  blendpercentage: Joi.number().required(),
  user_id: Joi.number().required(),
  p_gpg: Joi.number()  
}).options({ abortEarly: false});;

// validator for updateOrder controller
const updateOrderValidator = Joi.object().keys({
  orderid: Joi.number().required(),
  ordernumber: Joi.string().required(),
  order_companykey_id: Joi.number().required(),
  supplier_companykey_id: Joi.number().required(),
  orderdate: Joi.date().format('YYYY-MM-DD').raw().allow("").default("").required(),
  orderexpecteddate: Joi.date().format('YYYY-MM-DD').raw().allow("").default("").required(),
  orderdescription: Joi.string().allow(""),
  user_id: Joi.number().required()
});

// validator for unlinkOrder controller
const unlinkOrderValidator = Joi.object().keys({
  orderid: Joi.number().required(),
  ordercompany_key_id: Joi.number().required(),
  user_id: Joi.number().required()
});

// Validator for deleteOrder Controller
const deleteOrderValidator = Joi.object().keys({
  orderid: Joi.number().required(),
  user_id: Joi.number().required()
});

// Validator for deleteOrderProduct Controller
const deleteOrderProductValidator = Joi.object().keys({
  orderproduct_id: Joi.number().required(),
  user_id: Joi.number().required()
});

//validation for the API - to check whether the shipment is started or not 
const validateOrderid = Joi.object({
  orderid: Joi.number().required(),
});

export {validateOrderincoming , validateViewOrder , validategetnewOrder, getOrderEmailUsersValidator, getOrderIdByOrderNumberValidator, getOrderTraceValidator, updateOrderValidator, updateOrderProductValidator, unlinkOrderValidator, deleteOrderValidator, deleteOrderProductValidator, validateOrderid}