import Joi from 'joi'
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

const validateCreateOrder = Joi.object().keys({
  order_companykey_id: Joi.number().required(),
  supplier_companykey_id: Joi.number().required(),
  orderdate: Joi.string().required(),
  ordernumber: Joi.string().required(),
  orderstatus: Joi.string().required(),
  created_by: Joi.number().required(),
  orderdescription: Joi.string().default('').allow(''),
  orderexpecteddate: Joi.string().default('').allow(''),  
  
});

const validateUnlinkOrder = Joi.object().keys({
  orderid: Joi.number().required(),
  ordercompany_key_id: Joi.number().required(),  
  user_id: Joi.number().required()   
  
});

const validateOrderNoDuplicate = Joi.object().keys({
  orderid: Joi.number().required(),
  order_no: Joi.string().required(),  
  company_key_id: Joi.number().required()   
  
});

const validateAddOrderProduct = Joi.object().keys({
  p_order_id: Joi.number().required(),
  companykey_id: Joi.number().required(),
  productname: Joi.string().required(),
  productdescription: Joi.string().default('').allow(''),
  productid: Joi.number().required(),
  productqty: Joi.number().required(),
  productuom: Joi.string().required(),
  p_glm: Joi.string().default('').allow(''),
  p_mpg: Joi.string().default('').allow(''),  
  blendpercentage: Joi.number().required(),
  user_id: Joi.number().required(),
  p_gpg: Joi.string().default('').allow(''),
  
});

const validateUploadOrder = Joi.object().keys({
  user_id: Joi.number().required(),
  companykey_id: Joi.number().required()   
  
});


export {validateOrderincoming , validateViewOrder , validategetnewOrder, validateCreateOrder, validateUnlinkOrder, validateOrderNoDuplicate,validateAddOrderProduct, validateUploadOrder}